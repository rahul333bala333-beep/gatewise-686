const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  dayOfWeek: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true
  },
  openTime: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
  },
  closeTime: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
  },
  isOpen: {
    type: Boolean,
    default: true
  },
  specialNotes: {
    type: String,
    default: null
  }
});

const vendorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  businessName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },
  description: {
    type: String,
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['food', 'retail', 'services', 'entertainment', 'health', 'automotive', 'technology', 'other'],
    required: true
  },
  contact: {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    website: {
      type: String,
      trim: true,
      default: null
    }
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    zipCode: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true,
      default: 'USA'
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0],
      index: '2dsphere'
    }
  },
  schedule: [scheduleSchema],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    count: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  images: [{
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    linkedin: String
  },
  metadata: {
    totalViews: {
      type: Number,
      default: 0
    },
    lastViewedAt: Date,
    featured: {
      type: Boolean,
      default: false
    },
    featuredUntil: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
vendorSchema.index({ 'contact.email': 1 }, { unique: true });
vendorSchema.index({ category: 1 });
vendorSchema.index({ isActive: 1 });
vendorSchema.index({ 'rating.average': -1 });
vendorSchema.index({ tags: 1 });
vendorSchema.index({ name: 'text', businessName: 'text', description: 'text' });
vendorSchema.index({ 'address.city': 1, 'address.state': 1 });

// Virtual for full address
vendorSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}, ${this.address.country}`;
});

// Virtual to check if vendor is currently open
vendorSchema.virtual('isCurrentlyOpen').get(function() {
  const now = new Date();
  const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
  const currentTime = now.toTimeString().substring(0, 5); // HH:MM format
  
  const todaySchedule = this.schedule.find(s => s.dayOfWeek === currentDay && s.isOpen);
  
  if (!todaySchedule) return false;
  
  return currentTime >= todaySchedule.openTime && currentTime <= todaySchedule.closeTime;
});

// Virtual for today's schedule
vendorSchema.virtual('todaySchedule').get(function() {
  const now = new Date();
  const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
  
  return this.schedule.find(s => s.dayOfWeek === currentDay) || null;
});

// Static method to get vendors by category
vendorSchema.statics.getByCategory = function(category, options = {}) {
  const query = { category, isActive: true };
  return this.find(query)
    .sort(options.sort || { 'rating.average': -1 })
    .limit(options.limit || 10)
    .populate(options.populate || '');
};

// Static method to search vendors
vendorSchema.statics.searchVendors = function(searchTerm, filters = {}) {
  const query = {
    $or: [
      { name: new RegExp(searchTerm, 'i') },
      { businessName: new RegExp(searchTerm, 'i') },
      { description: new RegExp(searchTerm, 'i') },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } }
    ],
    isActive: true,
    ...filters
  };
  
  return this.find(query);
};

// Static method to get vendors near a location
vendorSchema.statics.getNearby = function(longitude, latitude, maxDistance = 10000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    },
    isActive: true
  });
};

// Instance method to update rating
vendorSchema.methods.updateRating = function(newRating) {
  const totalRating = (this.rating.average * this.rating.count) + newRating;
  this.rating.count += 1;
  this.rating.average = totalRating / this.rating.count;
  return this.save();
};

// Instance method to add view
vendorSchema.methods.addView = function() {
  this.metadata.totalViews += 1;
  this.metadata.lastViewedAt = new Date();
  return this.save();
};

// Pre-save middleware
vendorSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  
  // Ensure only one primary image
  const primaryImages = this.images.filter(img => img.isPrimary);
  if (primaryImages.length > 1) {
    this.images.forEach((img, index) => {
      img.isPrimary = index === 0;
    });
  }
  
  next();
});

// Pre-findOneAndUpdate middleware
vendorSchema.pre('findOneAndUpdate', function(next) {
  this.set({ lastUpdated: new Date() });
  next();
});

module.exports = mongoose.model('Vendor', vendorSchema);