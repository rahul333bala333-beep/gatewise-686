const validateVendorData = (req, res, next) => {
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

  const errors = [];

  // Validate required fields
  if (!name) {
    errors.push('Name is required');
  } else if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    errors.push('Name must be a string between 2 and 100 characters');
  }

  if (!businessName) {
    errors.push('Business name is required');
  } else if (typeof businessName !== 'string' || businessName.trim().length === 0 || businessName.trim().length > 150) {
    errors.push('Business name must be a non-empty string with maximum 150 characters');
  }

  if (!category) {
    errors.push('Category is required');
  } else {
    const validCategories = ['food', 'retail', 'services', 'entertainment', 'health', 'automotive', 'technology', 'other'];
    if (!validCategories.includes(category)) {
      errors.push(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }
  }

  // Validate description
  if (description && (typeof description !== 'string' || description.length > 500)) {
    errors.push('Description must be a string with maximum 500 characters');
  }

  // Validate contact
  if (!contact) {
    errors.push('Contact information is required');
  } else {
    if (!contact.email) {
      errors.push('Contact email is required');
    } else if (typeof contact.email !== 'string' || !/^\S+@\S+\.\S+$/.test(contact.email)) {
      errors.push('Invalid email format');
    }

    if (!contact.phone) {
      errors.push('Contact phone is required');
    } else if (typeof contact.phone !== 'string' || contact.phone.trim().length === 0) {
      errors.push('Contact phone must be a non-empty string');
    }

    if (contact.website && (typeof contact.website !== 'string' || contact.website.trim().length === 0)) {
      errors.push('Contact website must be a non-empty string if provided');
    }
  }

  // Validate address
  if (!address) {
    errors.push('Address is required');
  } else {
    if (!address.street || typeof address.street !== 'string' || address.street.trim().length === 0) {
      errors.push('Address street is required and must be a non-empty string');
    }

    if (!address.city || typeof address.city !== 'string' || address.city.trim().length === 0) {
      errors.push('Address city is required and must be a non-empty string');
    }

    if (!address.state || typeof address.state !== 'string' || address.state.trim().length === 0) {
      errors.push('Address state is required and must be a non-empty string');
    }

    if (!address.zipCode || typeof address.zipCode !== 'string' || address.zipCode.trim().length === 0) {
      errors.push('Address zip code is required and must be a non-empty string');
    }

    if (address.country && (typeof address.country !== 'string' || address.country.trim().length === 0)) {
      errors.push('Address country must be a non-empty string if provided');
    }
  }

  // Validate location coordinates
  if (location) {
    if (typeof location !== 'object' || location === null) {
      errors.push('Location must be an object');
    } else {
      if (location.coordinates) {
        if (!Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
          errors.push('Location coordinates must be an array of [longitude, latitude]');
        } else {
          const [lng, lat] = location.coordinates;
          if (typeof lng !== 'number' || typeof lat !== 'number') {
            errors.push('Location coordinates must be numbers');
          } else if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
            errors.push('Invalid location coordinates (longitude: -180 to 180, latitude: -90 to 90)');
          }
        }
      }
    }
  }

  // Validate schedule
  if (schedule) {
    if (!Array.isArray(schedule)) {
      errors.push('Schedule must be an array');
    } else {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      const usedDays = new Set();

      schedule.forEach((item, index) => {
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
        }

        if (item.specialNotes && typeof item.specialNotes !== 'string') {
          errors.push(`Schedule item ${index + 1}: Special notes must be a string`);
        }
      });
    }
  }

  // Validate tags
  if (tags) {
    if (!Array.isArray(tags)) {
      errors.push('Tags must be an array');
    } else {
      tags.forEach((tag, index) => {
        if (typeof tag !== 'string' || tag.trim().length === 0) {
          errors.push(`Tag ${index + 1}: Must be a non-empty string`);
        }
      });
    }
  }

  // Validate images
  if (images) {
    if (!Array.isArray(images)) {
      errors.push('Images must be an array');
    } else {
      let primaryCount = 0;
      images.forEach((image, index) => {
        if (!image.url || typeof image.url !== 'string' || image.url.trim().length === 0) {
          errors.push(`Image ${index + 1}: URL is required and must be a non-empty string`);
        }

        if (image.caption && typeof image.caption !== 'string') {
          errors.push(`Image ${index + 1}: Caption must be a string if provided`);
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

  // Validate social media
  if (socialMedia) {
    if (typeof socialMedia !== 'object' || socialMedia === null) {
      errors.push('Social media must be an object');
    } else {
      const validPlatforms = ['facebook', 'instagram', 'twitter', 'linkedin'];
      Object.keys(socialMedia).forEach(platform => {
        if (!validPlatforms.includes(platform)) {
          errors.push(`Invalid social media platform: ${platform}. Valid platforms: ${validPlatforms.join(', ')}`);
        } else if (typeof socialMedia[platform] !== 'string' || socialMedia[platform].trim().length === 0) {
          errors.push(`Social media ${platform} must be a non-empty string`);
        }
      });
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
  validateVendorData
};