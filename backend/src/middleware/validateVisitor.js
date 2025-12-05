const validateVisitorData = (req, res, next) => {
  const { ipAddress, userAgent, page } = req.body;
  const errors = [];

  // Validate required fields
  if (!ipAddress) {
    errors.push('IP address is required');
  } else if (!/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ipAddress) && 
             !/^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(ipAddress)) {
    errors.push('Invalid IP address format');
  }

  if (!userAgent) {
    errors.push('User agent is required');
  } else if (typeof userAgent !== 'string' || userAgent.trim().length === 0) {
    errors.push('User agent must be a non-empty string');
  }

  if (!page) {
    errors.push('Page is required');
  } else if (typeof page !== 'string' || page.trim().length === 0) {
    errors.push('Page must be a non-empty string');
  }

  // Validate optional fields
  const { device, duration, country, city, referrer, sessionId, exitPage } = req.body;

  if (device && typeof device === 'object') {
    if (device.type && !['desktop', 'mobile', 'tablet', 'unknown'].includes(device.type)) {
      errors.push('Invalid device type. Must be one of: desktop, mobile, tablet, unknown');
    }
  }

  if (duration && (typeof duration !== 'number' || duration < 0)) {
    errors.push('Duration must be a non-negative number');
  }

  if (country && (typeof country !== 'string' || country.trim().length === 0)) {
    errors.push('Country must be a non-empty string');
  }

  if (city && (typeof city !== 'string' || city.trim().length === 0)) {
    errors.push('City must be a non-empty string');
  }

  if (referrer && (typeof referrer !== 'string' || referrer.trim().length === 0)) {
    errors.push('Referrer must be a non-empty string');
  }

  if (sessionId && (typeof sessionId !== 'string' || sessionId.trim().length === 0)) {
    errors.push('Session ID must be a non-empty string');
  }

  if (exitPage && (typeof exitPage !== 'string' || exitPage.trim().length === 0)) {
    errors.push('Exit page must be a non-empty string');
  }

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
  validateVisitorData
};