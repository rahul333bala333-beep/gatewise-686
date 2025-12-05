const mongoose = require('mongoose');

const validateVisitorUpdate = (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;
  const errors = [];

  // Validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    errors.push('Invalid visitor ID format');
  }

  // Validate update fields
  const allowedFields = [
    'duration',
    'exitPage',
    'country',
    'city',
    'sessionId',
    'device'
  ];

  const providedFields = Object.keys(updateData);
  const invalidFields = providedFields.filter(field => {
    if (field.startsWith('device.')) {
      const deviceField = field.split('.')[1];
      return !['browser', 'os', 'type'].includes(deviceField);
    }
    return !allowedFields.includes(field);
  });

  if (invalidFields.length > 0) {
    errors.push(`Invalid fields: ${invalidFields.join(', ')}. Allowed fields: ${allowedFields.join(', ')}, device.browser, device.os, device.type`);
  }

  // Validate specific field types and values
  if (updateData.duration !== undefined) {
    if (typeof updateData.duration !== 'number' || updateData.duration < 0) {
      errors.push('Duration must be a non-negative number');
    }
  }

  if (updateData.exitPage !== undefined) {
    if (typeof updateData.exitPage !== 'string' || updateData.exitPage.trim().length === 0) {
      errors.push('Exit page must be a non-empty string');
    }
  }

  if (updateData.country !== undefined) {
    if (typeof updateData.country !== 'string' || updateData.country.trim().length === 0) {
      errors.push('Country must be a non-empty string');
    }
  }

  if (updateData.city !== undefined) {
    if (typeof updateData.city !== 'string' || updateData.city.trim().length === 0) {
      errors.push('City must be a non-empty string');
    }
  }

  if (updateData.sessionId !== undefined) {
    if (typeof updateData.sessionId !== 'string' || updateData.sessionId.trim().length === 0) {
      errors.push('Session ID must be a non-empty string');
    }
  }

  if (updateData.device !== undefined) {
    if (typeof updateData.device !== 'object' || updateData.device === null) {
      errors.push('Device must be an object');
    } else {
      if (updateData.device.type && !['desktop', 'mobile', 'tablet', 'unknown'].includes(updateData.device.type)) {
        errors.push('Invalid device type. Must be one of: desktop, mobile, tablet, unknown');
      }
      if (updateData.device.browser && (typeof updateData.device.browser !== 'string' || updateData.device.browser.trim().length === 0)) {
        errors.push('Device browser must be a non-empty string');
      }
      if (updateData.device.os && (typeof updateData.device.os !== 'string' || updateData.device.os.trim().length === 0)) {
        errors.push('Device OS must be a non-empty string');
      }
    }
  }

  // Validate nested device fields (device.browser, device.os, etc.)
  Object.keys(updateData).forEach(key => {
    if (key.startsWith('device.')) {
      const deviceField = key.split('.')[1];
      const value = updateData[key];
      
      if (deviceField === 'type' && !['desktop', 'mobile', 'tablet', 'unknown'].includes(value)) {
        errors.push('Invalid device type. Must be one of: desktop, mobile, tablet, unknown');
      }
      
      if ((deviceField === 'browser' || deviceField === 'os') && 
          (typeof value !== 'string' || value.trim().length === 0)) {
        errors.push(`Device ${deviceField} must be a non-empty string`);
      }
    }
  });

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateVisitorUpdate
};