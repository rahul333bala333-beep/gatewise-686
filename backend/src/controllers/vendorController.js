const Vendor = require('../models/Vendor');
const mongoose = require('mongoose');

// Get all vendors with their schedules
const getAllVendors = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'name',
      sortOrder = 'asc',
      category,
      city,
      state,
      isActive = 'true',
      isVerified,
      featured,
      search,
      tags,
      minRating,
      openNow,
      latitude,
      longitude,
      radius = 10000
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Basic filters
    if (isActive !== 'all') {
      filter.isActive = isActive === 'true';
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (city) {
      filter['address.city'] = new RegExp(city, 'i');
    }
    
    if (state) {
      filter['address.state'] = new RegExp(state, 'i');
    }
    
    if (isVerified !== undefined) {
      filter.isVerified = isVerified === 'true';
    }
    
    if (featured !== undefined) {
      filter['metadata.featured'] = featured === 'true';
    }
    
    if (minRating) {
      filter['rating.average'] = { $gte: parseFloat(minRating) };
    }
    
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase());
      filter.tags = { $in: tagArray };
    }

    // Text search
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { businessName: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build sort object
    const sort = {};
    
    // Special sorting for location-based queries
    if (latitude && longitude && !sortBy.includes('distance')) {
      // For geo queries, we'll handle sorting differently
    } else {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    let vendorsQuery;
    
    // Handle location-based search
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      const maxDistance = parseInt(radius);
      
      vendorsQuery = Vendor.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [lng, lat]
            },
            distanceField: 'distance',
            maxDistance: maxDistance,
            spherical: true,
            query: filter
          }
        },
        {
          $addFields: {
            distanceKm: { $round: [{ $divide: ['$distance', 1000] }, 2] }
          }
        },
        { $skip: skip },
        { $limit: limitNum }
      ]);
    } else {
      // Regular query without geo search
      vendorsQuery = Vendor.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean();
    }

    // Execute query
    const vendors = await vendorsQuery;

    // Get total count for pagination (separate query for geo aggregation)
    let totalVendors;
    if (latitude && longitude) {
      const countResult = await Vendor.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [parseFloat(longitude), parseFloat(latitude)]
            },
            distanceField: 'distance',
            maxDistance: parseInt(radius),
            spherical: true,
            query: filter
          }
        },
        { $count: 'total' }
      ]);
      totalVendors = countResult.length > 0 ? countResult[0].total : 0;
    } else {
      totalVendors = await Vendor.countDocuments(filter);
    }

    const totalPages = Math.ceil(totalVendors / limitNum);

    // Filter vendors that are currently open if requested
    let processedVendors = vendors;
    if (openNow === 'true') {
      const now = new Date();
      const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
      const currentTime = now.toTimeString().substring(0, 5);
      
      processedVendors = vendors.filter(vendor => {
        const todaySchedule = vendor.schedule.find(s => s.dayOfWeek === currentDay && s.isOpen);
        if (!todaySchedule) return false;
        return currentTime >= todaySchedule.openTime && currentTime <= todaySchedule.closeTime;
      });
    }

    // Add computed fields to each vendor
    const enrichedVendors = processedVendors.map(vendor => {
      const now = new Date();
      const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
      const currentTime = now.toTimeString().substring(0, 5);
      
      const todaySchedule = vendor.schedule.find(s => s.dayOfWeek === currentDay) || null;
      const isCurrentlyOpen = todaySchedule && todaySchedule.isOpen && 
                             currentTime >= todaySchedule.openTime && 
                             currentTime <= todaySchedule.closeTime;
      
      return {
        ...vendor,
        fullAddress: `${vendor.address.street}, ${vendor.address.city}, ${vendor.address.state} ${vendor.address.zipCode}, ${vendor.address.country}`,
        isCurrentlyOpen,
        todaySchedule,
        primaryImage: vendor.images ? vendor.images.find(img => img.isPrimary) || vendor.images[0] : null
      };
    });

    // Get statistics
    const stats = await Vendor.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalVendors: { $sum: 1 },
          categories: { $addToSet: '$category' },
          avgRating: { $avg: '$rating.average' },
          verifiedCount: {
            $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
          },
          featuredCount: {
            $sum: { $cond: [{ $eq: ['$metadata.featured', true] }, 1, 0] }
          }
        }
      }
    ]);

    const statistics = stats[0] || {
      totalVendors: 0,
      categories: [],
      avgRating: 0,
      verifiedCount: 0,
      featuredCount: 0
    };

    res.status(200).json({
      success: true,
      message: 'Vendors retrieved successfully',
      data: {
        vendors: enrichedVendors,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalItems: totalVendors,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        },
        statistics,
        filters: {
          category,
          city,
          state,
          isActive,
          isVerified,
          featured,
          search,
          tags,
          minRating,
          openNow,
          location: latitude && longitude ? { latitude, longitude, radius } : null
        }
      }
    });

  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create a new vendor
const createVendor = async (req, res) => {
  try {
    const {
      name,
      businessName,
      description,
      category,
      contact,
      address,
      location,
      schedule,
      tags,
      images,
      socialMedia
    } = req.body;

    // Validation for required fields
    if (!name || !businessName || !category || !contact || !address) {
      return res.status(400).json({
        success: false,
        message: 'Name, business name, category, contact, and address are required fields'
      });
    }

    // Validate contact fields
    if (!contact.email || !contact.phone) {
      return res.status(400).json({
        success: false,
        message: 'Contact email and phone are required'
      });
    }

    // Validate address fields
    if (!address.street || !address.city || !address.state || !address.zipCode) {
      return res.status(400).json({
        success: false,
        message: 'Complete address (street, city, state, zipCode) is required'
      });
    }

    // Check if vendor with this email already exists
    const existingVendor = await Vendor.findOne({ 'contact.email': contact.email.toLowerCase() });
    if (existingVendor) {
      return res.status(409).json({
        success: false,
        message: 'A vendor with this email address already exists'
      });
    }

    // Process and validate schedule if provided
    let processedSchedule = [];
    if (schedule && Array.isArray(schedule)) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      
      for (const scheduleItem of schedule) {
        if (!scheduleItem.dayOfWeek || !validDays.includes(scheduleItem.dayOfWeek)) {
          return res.status(400).json({
            success: false,
            message: `Invalid day of week: ${scheduleItem.dayOfWeek}. Must be one of: ${validDays.join(', ')}`
          });
        }
        
        if (scheduleItem.isOpen !== false) {
          if (!scheduleItem.openTime || !scheduleItem.closeTime) {
            return res.status(400).json({
              success: false,
              message: `Open and close times are required for ${scheduleItem.dayOfWeek}`
            });
          }
          
          if (!timeRegex.test(scheduleItem.openTime) || !timeRegex.test(scheduleItem.closeTime)) {
            return res.status(400).json({
              success: false,
              message: 'Time format must be HH:MM (24-hour format)'
            });
          }
        }
        
        processedSchedule.push({
          dayOfWeek: scheduleItem.dayOfWeek,
          openTime: scheduleItem.openTime || null,
          closeTime: scheduleItem.closeTime || null,
          isOpen: scheduleItem.isOpen !== false,
          specialNotes: scheduleItem.specialNotes || null
        });
      }
    }

    // Process tags
    let processedTags = [];
    if (tags && Array.isArray(tags)) {
      processedTags = tags.map(tag => 
        typeof tag === 'string' ? tag.trim().toLowerCase() : ''
      ).filter(tag => tag.length > 0);
    }

    // Process images
    let processedImages = [];
    if (images && Array.isArray(images)) {
      let hasPrimary = false;
      processedImages = images.map((img, index) => {
        const isPrimary = img.isPrimary || (!hasPrimary && index === 0);
        if (isPrimary) hasPrimary = true;
        
        return {
          url: img.url,
          caption: img.caption || null,
          isPrimary
        };
      });
    }

    // Set default location coordinates if not provided
    let processedLocation = {
      type: 'Point',
      coordinates: [0, 0] // Default coordinates
    };
    
    if (location && location.coordinates && Array.isArray(location.coordinates) && location.coordinates.length === 2) {
      const [lng, lat] = location.coordinates;
      if (typeof lng === 'number' && typeof lat === 'number' && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90) {
        processedLocation.coordinates = [lng, lat];
      }
    }

    // Create new vendor
    const newVendor = new Vendor({
      name: name.trim(),
      businessName: businessName.trim(),
      description: description ? description.trim() : null,
      category,
      contact: {
        email: contact.email.toLowerCase().trim(),
        phone: contact.phone.trim(),
        website: contact.website ? contact.website.trim() : null
      },
      address: {
        street: address.street.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        zipCode: address.zipCode.trim(),
        country: address.country ? address.country.trim() : 'USA'
      },
      location: processedLocation,
      schedule: processedSchedule,
      tags: processedTags,
      images: processedImages,
      socialMedia: socialMedia || {},
      rating: {
        average: 0,
        count: 0
      },
      isActive: true,
      isVerified: false,
      metadata: {
        totalViews: 0,
        featured: false
      }
    });

    // Save vendor to database
    const savedVendor = await newVendor.save();

    // Prepare response data
    const responseVendor = savedVendor.toObject();
    responseVendor.fullAddress = `${responseVendor.address.street}, ${responseVendor.address.city}, ${responseVendor.address.state} ${responseVendor.address.zipCode}, ${responseVendor.address.country}`;
    responseVendor.primaryImage = responseVendor.images.find(img => img.isPrimary) || responseVendor.images[0] || null;
    
    res.status(201).json({
      success: true,
      message: 'Vendor created successfully',
      data: {
        vendor: responseVendor,
        next_steps: [
          'Vendor account created and pending verification',
          'Please check your email for verification instructions',
          'Update your schedule and business information',
          'Upload high-quality images of your business'
        ]
      }
    });

  } catch (error) {
    console.error('Create vendor error:', error);
    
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
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `A vendor with this ${field.replace('contact.', '')} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update vendor service schedule
const updateVendorSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vendor ID format'
      });
    }

    // Check if vendor exists
    const existingVendor = await Vendor.findById(id);
    if (!existingVendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found'
      });
    }

    // Check if vendor is active
    if (!existingVendor.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Cannot update schedule for inactive vendor'
      });
    }

    // Prepare update object
    const updateObject = {};
    
    // Define allowed fields for update
    const allowedUpdates = [
      'schedule',
      'name',
      'businessName', 
      'description',
      'category',
      'contact',
      'address',
      'location',
      'tags',
      'images',
      'socialMedia',
      'isActive'
    ];

    // Filter update data to only include allowed fields
    Object.keys(updateData).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateObject[key] = updateData[key];
      }
    });

    // Special handling for schedule updates
    if (updateData.schedule) {
      if (!Array.isArray(updateData.schedule)) {
        return res.status(400).json({
          success: false,
          message: 'Schedule must be an array'
        });
      }

      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      const processedSchedule = [];
      const usedDays = new Set();

      // Validate and process each schedule item
      for (const [index, scheduleItem] of updateData.schedule.entries()) {
        // Validate day of week
        if (!scheduleItem.dayOfWeek || !validDays.includes(scheduleItem.dayOfWeek)) {
          return res.status(400).json({
            success: false,
            message: `Invalid day of week at index ${index}: ${scheduleItem.dayOfWeek}. Must be one of: ${validDays.join(', ')}`
          });
        }

        // Check for duplicate days
        if (usedDays.has(scheduleItem.dayOfWeek)) {
          return res.status(400).json({
            success: false,
            message: `Duplicate day of week: ${scheduleItem.dayOfWeek}`
          });
        }
        usedDays.add(scheduleItem.dayOfWeek);

        // Validate times if venue is open
        if (scheduleItem.isOpen !== false) {
          if (!scheduleItem.openTime || !scheduleItem.closeTime) {
            return res.status(400).json({
              success: false,
              message: `Open and close times are required for ${scheduleItem.dayOfWeek} when isOpen is true`
            });
          }

          if (!timeRegex.test(scheduleItem.openTime) || !timeRegex.test(scheduleItem.closeTime)) {
            return res.status(400).json({
              success: false,
              message: `Invalid time format for ${scheduleItem.dayOfWeek}. Use HH:MM (24-hour format)`
            });
          }

          // Validate that open time is before close time
          const [openHour, openMin] = scheduleItem.openTime.split(':').map(Number);
          const [closeHour, closeMin] = scheduleItem.closeTime.split(':').map(Number);
          const openMinutes = openHour * 60 + openMin;
          const closeMinutes = closeHour * 60 + closeMin;

          if (openMinutes >= closeMinutes) {
            return res.status(400).json({
              success: false,
              message: `Open time must be before close time for ${scheduleItem.dayOfWeek}`
            });
          }
        }

        processedSchedule.push({
          dayOfWeek: scheduleItem.dayOfWeek,
          openTime: scheduleItem.isOpen !== false ? scheduleItem.openTime : null,
          closeTime: scheduleItem.isOpen !== false ? scheduleItem.closeTime : null,
          isOpen: scheduleItem.isOpen !== false,
          specialNotes: scheduleItem.specialNotes || null
        });
      }

      updateObject.schedule = processedSchedule;
    }

    // Special validation for other fields if they're being updated
    if (updateData.contact && updateData.contact.email) {
      // Check if email is being changed and if it conflicts with another vendor
      if (updateData.contact.email.toLowerCase() !== existingVendor.contact.email.toLowerCase()) {
        const emailExists = await Vendor.findOne({ 
          'contact.email': updateData.contact.email.toLowerCase(),
          _id: { $ne: id }
        });
        
        if (emailExists) {
          return res.status(409).json({
            success: false,
            message: 'A vendor with this email address already exists'
          });
        }
      }
    }

    // Process tags if provided
    if (updateData.tags && Array.isArray(updateData.tags)) {
      updateObject.tags = updateData.tags.map(tag => 
        typeof tag === 'string' ? tag.trim().toLowerCase() : ''
      ).filter(tag => tag.length > 0);
    }

    // Process images if provided
    if (updateData.images && Array.isArray(updateData.images)) {
      let hasPrimary = false;
      updateObject.images = updateData.images.map((img, index) => {
        const isPrimary = img.isPrimary || (!hasPrimary && index === 0);
        if (isPrimary) hasPrimary = true;
        
        return {
          url: img.url,
          caption: img.caption || null,
          isPrimary
        };
      });
    }

    // Check if there are any valid updates
    if (Object.keys(updateObject).length === 0) {
      return res.status(400).json({
        success: false,
        message: `No valid fields to update. Allowed fields: ${allowedUpdates.join(', ')}`
      });
    }

    // Add update timestamp
    updateObject.lastUpdated = new Date();

    // Perform the update
    const updatedVendor = await Vendor.findByIdAndUpdate(
      id,
      { $set: updateObject },
      {
        new: true, // Return updated document
        runValidators: true // Run schema validations
      }
    );

    // Prepare response data
    const responseVendor = updatedVendor.toObject();
    responseVendor.fullAddress = `${responseVendor.address.street}, ${responseVendor.address.city}, ${responseVendor.address.state} ${responseVendor.address.zipCode}, ${responseVendor.address.country}`;
    responseVendor.primaryImage = responseVendor.images.find(img => img.isPrimary) || responseVendor.images[0] || null;
    
    // Add current status
    const now = new Date();
    const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
    const currentTime = now.toTimeString().substring(0, 5);
    const todaySchedule = responseVendor.schedule.find(s => s.dayOfWeek === currentDay) || null;
    const isCurrentlyOpen = todaySchedule && todaySchedule.isOpen && 
                           currentTime >= todaySchedule.openTime && 
                           currentTime <= todaySchedule.closeTime;
    
    responseVendor.isCurrentlyOpen = isCurrentlyOpen;
    responseVendor.todaySchedule = todaySchedule;

    // Generate summary of changes
    const changedFields = Object.keys(updateObject).filter(key => key !== 'lastUpdated');
    let changesSummary = [];
    
    if (changedFields.includes('schedule')) {
      changesSummary.push('Business hours updated');
    }
    if (changedFields.includes('contact')) {
      changesSummary.push('Contact information updated');
    }
    if (changedFields.includes('address')) {
      changesSummary.push('Address updated');
    }
    if (changedFields.includes('images')) {
      changesSummary.push('Images updated');
    }
    if (changedFields.some(field => ['name', 'businessName', 'description'].includes(field))) {
      changesSummary.push('Basic information updated');
    }

    res.status(200).json({
      success: true,
      message: 'Vendor updated successfully',
      data: {
        vendor: responseVendor,
        updatedFields: changedFields,
        changesSummary,
        lastUpdated: updateObject.lastUpdated
      }
    });

  } catch (error) {
    console.error('Update vendor schedule error:', error);
    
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

    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `A vendor with this ${field.replace('contact.', '')} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get vendor statistics and analytics
const getVendorStats = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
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

    // Get comprehensive statistics
    const [overallStats, categoryStats, locationStats, ratingStats, recentVendors] = await Promise.all([
      // Overall statistics
      Vendor.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            totalVendors: { $sum: 1 },
            activeVendors: {
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
            },
            verifiedVendors: {
              $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
            },
            featuredVendors: {
              $sum: { $cond: [{ $eq: ['$metadata.featured', true] }, 1, 0] }
            },
            avgRating: { $avg: '$rating.average' },
            totalViews: { $sum: '$metadata.totalViews' }
          }
        }
      ]),
      
      // Category breakdown
      Vendor.aggregate([
        { $match: { ...dateFilter, isActive: true } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            avgRating: { $avg: '$rating.average' },
            totalViews: { $sum: '$metadata.totalViews' }
          }
        },
        { $sort: { count: -1 } }
      ]),
      
      // Location breakdown (by state)
      Vendor.aggregate([
        { $match: { ...dateFilter, isActive: true } },
        {
          $group: {
            _id: '$address.state',
            count: { $sum: 1 },
            avgRating: { $avg: '$rating.average' }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      
      // Rating distribution
      Vendor.aggregate([
        { $match: { ...dateFilter, isActive: true } },
        {
          $bucket: {
            groupBy: '$rating.average',
            boundaries: [0, 1, 2, 3, 4, 5],
            default: 'unrated',
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ]),
      
      // Recent vendors
      Vendor.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(10)
        .select('name businessName category createdAt isVerified rating')
        .lean()
    ]);

    const mainStats = overallStats[0] || {
      totalVendors: 0,
      activeVendors: 0,
      verifiedVendors: 0,
      featuredVendors: 0,
      avgRating: 0,
      totalViews: 0
    };

    res.status(200).json({
      success: true,
      message: 'Vendor statistics retrieved successfully',
      data: {
        period,
        overview: {
          totalVendors: mainStats.totalVendors,
          activeVendors: mainStats.activeVendors,
          inactiveVendors: mainStats.totalVendors - mainStats.activeVendors,
          verifiedVendors: mainStats.verifiedVendors,
          featuredVendors: mainStats.featuredVendors,
          averageRating: Math.round(mainStats.avgRating * 100) / 100,
          totalViews: mainStats.totalViews
        },
        categoryBreakdown: categoryStats,
        locationBreakdown: locationStats,
        ratingDistribution: ratingStats,
        recentVendors
      }
    });

  } catch (error) {
    console.error('Get vendor stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getAllVendors,
  createVendor,
  updateVendorSchedule,
  getVendorStats
};