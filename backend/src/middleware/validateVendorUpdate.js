const mongoose = require('mongoose');

const validateVendorUpdate = (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;
  const errors = [];

  // Validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    errors.push('Invalid vendor ID format');
  }

  // Define allowed fields for update
  const allowedFields = [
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

  const providedFields = Object.keys(updateData);
  const invalidFields = providedFields.filter(field => !allowedFields.includes(field));

  if (invalidFields.length > 0) {
    errors.push(`Invalid fields: ${invalidFields.join(', ')}. Allowed fields: ${allowedFields.join(', ')}`);
  }

  // Validate specific fields if they are being updated
  if (updateData.name !== undefined) {
    if (typeof updateData.name !== 'string' || updateData.name.trim().length < 2 || updateData.name.trim().length > 100) {
      errors.push('Name must be a string between 2 and 100 characters');
    }
  }

  if (updateData.businessName !== undefined) {
    if (typeof updateData.businessName !== 'string' || updateData.businessName.trim().length === 0 || updateData.businessName.trim().length > 150) {
      errors.push('Business name must be a non-empty string with maximum 150 characters');
    }
  }

  if (updateData.description !== undefined) {
    if (updateData.description !== null && (typeof updateData.description !== 'string' || updateData.description.length > 500)) {
      errors.push('Description must be a string with maximum 500 characters or null');
    }
  }

  if (updateData.category !== undefined) {
    const validCategories = ['food', 'retail', 'services', 'entertainment', 'health', 'automotive', 'technology', 'other'];
    if (!validCategories.includes(updateData.category)) {
      errors.push(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }
  }

  // Validate contact if provided
  if (updateData.contact !== undefined) {
    if (typeof updateData.contact !== 'object' || updateData.contact === null) {
      errors.push('Contact must be an object');
    } else {
      if (updateData.contact.email !== undefined) {
        if (typeof updateData.contact.email !== 'string' || !/^\S+@\S+\.\S+$/.test(updateData.contact.email)) {
          errors.push('Invalid email format');
        }
      }

      if (updateData.contact.phone !== undefined) {
        if (typeof updateData.contact.phone !== 'string' || updateData.contact.phone.trim().length === 0) {
          errors.push('Phone must be a non-empty string');
        }
      }

      if (updateData.contact.website !== undefined) {
        if (updateData.contact.website !== null && (typeof updateData.contact.website !== 'string' || updateData.contact.website.trim().length === 0)) {
          errors.push('Website must be a non-empty string or null');
        }
      }
    }
  }

  // Validate address if provided
  if (updateData.address !== undefined) {
    if (typeof updateData.address !== 'object' || updateData.address === null) {
      errors.push('Address must be an object');
    } else {
      if (updateData.address.street !== undefined) {
        if (typeof updateData.address.street !== 'string' || updateData.address.street.trim().length === 0) {
          errors.push('Address street must be a non-empty string');
        }
      }

      if (updateData.address.city !== undefined) {
        if (typeof updateData.address.city !== 'string' || updateData.address.city.trim().length === 0) {
          errors.push('Address city must be a non-empty string');
        }
      }

      if (updateData.address.state !== undefined) {
        if (typeof updateData.address.state !== 'string' || updateData.address.state.trim().length === 0) {
          errors.push('Address state must be a non-empty string');
        }
      }

      if (updateData.address.zipCode !== undefined) {
        if (typeof updateData.address.zipCode !== 'string' || updateData.address.zipCode.trim().length === 0) {
          errors.push('Address zip code must be a non-empty string');
        }
      }

      if (updateData.address.country !== undefined) {
        if (typeof updateData.address.country !== 'string' || updateData.address.country.trim().length === 0) {
          errors.push('Address country must be a non-empty string');
        }
      }
    }
  }

  // Validate location if provided
  if (updateData.location !== undefined) {
    if (typeof updateData.location !== 'object' || updateData.location === null) {
      errors.push('Location must be an object');
    } else if (updateData.location.coordinates !== undefined) {
      if (!Array.isArray(updateData.location.coordinates) || updateData.location.coordinates.length !== 2) {
        errors.push('Location coordinates must be an array of [longitude, latitude]');
      } else {
        const [lng, lat] = updateData.location.coordinates;
        if (typeof lng !== 'number' || typeof lat !== 'number') {
          errors.push('Location coordinates must be numbers');
        } else if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
          errors.push('Invalid location coordinates (longitude: -180 to 180, latitude: -90 to 90)');
        }
      }
    }
  }

  // Validate schedule if provided
  if (updateData.schedule !== undefined) {
    if (!Array.isArray(updateData.schedule)) {
      errors.push('Schedule must be an array');
    } else {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      const usedDays = new Set();

      updateData.schedule.forEach((item, index) => {
        if (!item.dayOfWeek) {
          errors.push(`Schedule item ${index + 1}: Day of week is required`);
        } else if (!validDays.includes(item.dayOfWeek)) {
          errors.push(`Schedule item ${index + 1}: Invalid day of week. Must be one of: ${validDays.join(', ')}`);
        } else if (usedDays.has(item.dayOfWeek)) {
          errors.push(`Schedule item ${index + 1}: Duplicate day of week: ${item.dayOfWeek}`);
        } else {
          usedDays.add(item.dayOfWeek);
        }

        if (item.isOpen !== false) {
          if (!item.openTime) {
            errors.push(`Schedule item ${index + 1}: Open time is required when venue is open`);
          } else if (!timeRegex.test(item.openTime)) {
            errors.push(`Schedule item ${index + 1}: Invalid open time format. Use HH:MM (24-hour format)`);
          }

          if (!item.closeTime) {
            errors.push(`Schedule item ${index + 1}: Close time is required when venue is open`);
          } else if (!timeRegex.test(item.closeTime)) {
            errors.push(`Schedule item ${index + 1}: Invalid close time format. Use HH:MM (24-hour format)`);
          }

          // Validate time logic
          if (item.openTime && item.closeTime && timeRegex.test(item.openTime) && timeRegex.test(item.closeTime)) {
            const [openHour, openMin] = item.openTime.split(':').map(Number);
            const [closeHour, closeMin] = item.closeTime.split(':').map(Number);
            const openMinutes = openHour * 60 + openMin;
            const closeMinutes = closeHour * 60 + closeMin;

            if (openMinutes >= closeMinutes) {
              errors.push(`Schedule item ${index + 1}: Open time must be before close time`);
            }
          }
        }

        if (item.specialNotes !== undefined && item.specialNotes !== null && typeof item.specialNotes !== 'string') {
          errors.push(`Schedule item ${index + 1}: Special notes must be a string or null`);
        }
      });
    }
  }

  // Validate tags if provided
  if (updateData.tags !== undefined) {
    if (!Array.isArray(updateData.tags)) {
      errors.push('Tags must be an array');
    } else {
      updateData.tags.forEach((tag, index) => {
        if (typeof tag !== 'string' || tag.trim().length === 0) {
          errors.push(`Tag ${index + 1}: Must be a non-empty string`);
        }
      });
    }
  }

  // Validate images if provided
  if (updateData.images !== undefined) {
    if (!Array.isArray(updateData.images)) {
      errors.push('Images must be an array');
    } else {
      let primaryCount = 0;
      updateData.images.forEach((image, index) => {
        if (!image.url || typeof image.url !== 'string' || image.url.trim().length === 0) {
          errors.push(`Image ${index + 1}: URL is required and must be a non-empty string`);
        }

        if (image.caption !== undefined && image.caption !== null && typeof image.caption !== 'string') {
          errors.push(`Image ${index + 1}: Caption must be a string or null`);
        }

        if (image.isPrimary === true) {
          primaryCount++;
        }
      });

      if (primaryCount > 1) {
        errors.push('Only one image can be marked as primary');
      }
    }
  }

  // Validate social media if provided
  if (updateData.socialMedia !== undefined) {
    if (typeof updateData.socialMedia !== 'object' || updateData.socialMedia === null) {
      errors.push('Social media must be an object');
    } else {
      const validPlatforms = ['facebook', 'instagram', 'twitter', 'linkedin'];
      Object.keys(updateData.socialMedia).forEach(platform => {
        if (!validPlatforms.includes(platform)) {
          errors.push(`Invalid social media platform: ${platform}. Valid platforms: ${validPlatforms.join(', ')}`);
        } else if (updateData.socialMedia[platform] !== null && (typeof updateData.socialMedia[platform] !== 'string' || updateData.socialMedia[platform].trim().length === 0)) {
          errors.push(`Social media ${platform} must be a non-empty string or null`);
        }
      });
    }
  }

  // Validate isActive if provided
  if (updateData.isActive !== undefined) {
    if (typeof updateData.isActive !== 'boolean') {
      errors.push('isActive must be a boolean value');
    }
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
  validateVendorUpdate
};