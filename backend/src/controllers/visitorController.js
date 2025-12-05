const Visitor = require('../models/Visitor');
const mongoose = require('mongoose');

// Get all visitors
const getAllVisitors = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      country,
      deviceType,
      startDate,
      endDate
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (country) {
      filter.country = new RegExp(country, 'i');
    }
    
    if (deviceType) {
      filter['device.type'] = deviceType;
    }
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const visitors = await Visitor.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Get total count for pagination
    const totalVisitors = await Visitor.countDocuments(filter);
    const totalPages = Math.ceil(totalVisitors / limitNum);

    // Get basic statistics
    const stats = await Visitor.getStats();
    const visitorStats = stats.length > 0 ? stats[0] : {
      totalVisitors: 0,
      uniqueVisitors: 0,
      newVisitors: 0,
      returningVisitors: 0
    };

    res.status(200).json({
      success: true,
      message: 'Visitors retrieved successfully',
      data: {
        visitors,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalItems: totalVisitors,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        },
        statistics: visitorStats,
        filters: {
          country,
          deviceType,
          startDate,
          endDate,
          sortBy,
          sortOrder
        }
      }
    });

  } catch (error) {
    console.error('Get visitors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create a new visitor entry
const createVisitor = async (req, res) => {
  try {
    const {
      ipAddress,
      userAgent,
      referrer,
      country,
      city,
      device,
      page,
      sessionId,
      duration,
      exitPage
    } = req.body;

    // Validation
    if (!ipAddress || !userAgent || !page) {
      return res.status(400).json({
        success: false,
        message: 'IP address, user agent, and page are required fields'
      });
    }

    // Check if this is a returning visitor (same IP visited before)
    const existingVisitor = await Visitor.findOne({ ipAddress });
    const isNewVisitor = !existingVisitor;

    // Extract device information from user agent if not provided
    let deviceInfo = device || { type: 'unknown', browser: null, os: null };
    
    if (!device && userAgent) {
      // Simple user agent parsing (in production, consider using a library like 'ua-parser-js')
      if (/Mobile|Android|iPhone|iPad/.test(userAgent)) {
        deviceInfo.type = /iPad/.test(userAgent) ? 'tablet' : 'mobile';
      } else {
        deviceInfo.type = 'desktop';
      }
      
      // Extract browser info
      if (/Chrome/.test(userAgent)) deviceInfo.browser = 'Chrome';
      else if (/Firefox/.test(userAgent)) deviceInfo.browser = 'Firefox';
      else if (/Safari/.test(userAgent)) deviceInfo.browser = 'Safari';
      else if (/Edge/.test(userAgent)) deviceInfo.browser = 'Edge';
      
      // Extract OS info
      if (/Windows/.test(userAgent)) deviceInfo.os = 'Windows';
      else if (/Mac OS/.test(userAgent)) deviceInfo.os = 'macOS';
      else if (/Linux/.test(userAgent)) deviceInfo.os = 'Linux';
      else if (/Android/.test(userAgent)) deviceInfo.os = 'Android';
      else if (/iOS/.test(userAgent)) deviceInfo.os = 'iOS';
    }

    // Create new visitor entry
    const newVisitor = new Visitor({
      ipAddress: ipAddress.trim(),
      userAgent,
      referrer: referrer || null,
      country: country || null,
      city: city || null,
      device: deviceInfo,
      page: page.trim(),
      sessionId: sessionId || null,
      duration: duration || 0,
      isNewVisitor,
      exitPage: exitPage || null
    });

    // Save visitor to database
    const savedVisitor = await newVisitor.save();

    res.status(201).json({
      success: true,
      message: 'Visitor entry created successfully',
      data: {
        visitor: savedVisitor,
        isNewVisitor
      }
    });

  } catch (error) {
    console.error('Create visitor error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate entry detected'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update visitor log
const updateVisitor = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid visitor ID format'
      });
    }

    // Check if visitor exists
    const existingVisitor = await Visitor.findById(id);
    if (!existingVisitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    // Prepare update object - only allow certain fields to be updated
    const allowedUpdates = [
      'duration',
      'exitPage',
      'country',
      'city',
      'device.browser',
      'device.os',
      'sessionId'
    ];

    const updateObject = {};
    
    // Filter and validate update data
    Object.keys(updateData).forEach(key => {
      if (allowedUpdates.includes(key) || key.startsWith('device.')) {
        if (key === 'duration') {
          // Validate duration
          if (typeof updateData[key] === 'number' && updateData[key] >= 0) {
            updateObject[key] = updateData[key];
          }
        } else if (key === 'exitPage') {
          // Record exit page and calculate session end time
          if (typeof updateData[key] === 'string' && updateData[key].trim()) {
            updateObject[key] = updateData[key].trim();
            updateObject.sessionEndTime = new Date();
            
            // Calculate duration if not provided
            if (!updateData.duration && existingVisitor.createdAt) {
              const durationMs = new Date() - existingVisitor.createdAt;
              updateObject.duration = Math.floor(durationMs / 1000); // Convert to seconds
            }
          }
        } else if (key === 'country' || key === 'city' || key === 'sessionId') {
          if (typeof updateData[key] === 'string' && updateData[key].trim()) {
            updateObject[key] = updateData[key].trim();
          }
        } else if (key.startsWith('device.')) {
          // Handle nested device updates
          const deviceField = key.split('.')[1];
          if (['browser', 'os'].includes(deviceField)) {
            if (!updateObject.device) {
              updateObject.device = { ...existingVisitor.device.toObject() };
            }
            updateObject.device[deviceField] = updateData[key];
          }
        }
      }
    });

    // Check if there are any valid updates
    if (Object.keys(updateObject).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update. Allowed fields: duration, exitPage, country, city, device.browser, device.os, sessionId'
      });
    }

    // Add update timestamp
    updateObject.updatedAt = new Date();

    // Perform the update
    const updatedVisitor = await Visitor.findByIdAndUpdate(
      id,
      { $set: updateObject },
      {
        new: true, // Return updated document
        runValidators: true // Run schema validations
      }
    );

    // Calculate some additional metrics if this is an exit update
    let sessionMetrics = {};
    if (updateObject.exitPage) {
      const sessionDuration = updatedVisitor.duration;
      sessionMetrics = {
        sessionDuration: sessionDuration,
        sessionDurationFormatted: `${Math.floor(sessionDuration / 60)}m ${sessionDuration % 60}s`,
        pagesVisited: updatedVisitor.exitPage !== updatedVisitor.page ? 2 : 1,
        sessionCompleted: true
      };
    }

    res.status(200).json({
      success: true,
      message: 'Visitor log updated successfully',
      data: {
        visitor: updatedVisitor,
        updatedFields: Object.keys(updateObject),
        sessionMetrics: Object.keys(sessionMetrics).length > 0 ? sessionMetrics : undefined
      }
    });

  } catch (error) {
    console.error('Update visitor error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    // Handle cast errors (invalid ObjectId, etc.)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get visitor statistics
const getVisitorStats = async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case '24h':
        dateFilter = {
          createdAt: { $gte: new Date(now - 24 * 60 * 60 * 1000) }
        };
        break;
      case '7d':
        dateFilter = {
          createdAt: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) }
        };
        break;
      case '30d':
        dateFilter = {
          createdAt: { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) }
        };
        break;
      default:
        dateFilter = {};
    }

    // Get detailed statistics
    const [stats, deviceStats, countryStats, dailyVisits] = await Promise.all([
      Visitor.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            totalVisitors: { $sum: 1 },
            uniqueIPs: { $addToSet: '$ipAddress' },
            avgDuration: { $avg: '$duration' },
            newVisitors: {
              $sum: { $cond: [{ $eq: ['$isNewVisitor', true] }, 1, 0] }
            }
          }
        }
      ]),
      
      // Device type breakdown
      Visitor.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$device.type',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),
      
      // Top countries
      Visitor.aggregate([
        { $match: dateFilter },
        { $match: { country: { $ne: null } } },
        {
          $group: {
            _id: '$country',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      
      // Daily visits trend
      Visitor.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            visits: { $sum: 1 },
            uniqueVisitors: { $addToSet: '$ipAddress' }
          }
        },
        {
          $project: {
            date: '$_id',
            visits: 1,
            uniqueVisitors: { $size: '$uniqueVisitors' },
            _id: 0
          }
        },
        { $sort: { date: 1 } }
      ])
    ]);

    const mainStats = stats[0] || {
      totalVisitors: 0,
      uniqueIPs: [],
      avgDuration: 0,
      newVisitors: 0
    };

    res.status(200).json({
      success: true,
      message: 'Visitor statistics retrieved successfully',
      data: {
        period,
        overview: {
          totalVisitors: mainStats.totalVisitors,
          uniqueVisitors: mainStats.uniqueIPs.length,
          newVisitors: mainStats.newVisitors,
          returningVisitors: mainStats.totalVisitors - mainStats.newVisitors,
          averageDuration: Math.round(mainStats.avgDuration || 0)
        },
        deviceBreakdown: deviceStats,
        topCountries: countryStats,
        dailyTrend: dailyVisits
      }
    });

  } catch (error) {
    console.error('Get visitor stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getAllVisitors,
  createVisitor,
  updateVisitor,
  getVisitorStats
};