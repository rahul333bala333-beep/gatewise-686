const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  ipAddress: {
    type: String,
    required: true,
    trim: true
  },
  userAgent: {
    type: String,
    required: true
  },
  referrer: {
    type: String,
    default: null
  },
  country: {
    type: String,
    default: null
  },
  city: {
    type: String,
    default: null
  },
  device: {
    type: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet', 'unknown'],
      default: 'unknown'
    },
    browser: {
      type: String,
      default: null
    },
    os: {
      type: String,
      default: null
    }
  },
  page: {
    type: String,
    required: true
  },
  sessionId: {
    type: String,
    default: null
  },
  duration: {
    type: Number,
    default: 0,
    min: 0,
    comment: 'Duration in seconds'
  },
  isNewVisitor: {
    type: Boolean,
    default: true
  },
  exitPage: {
    type: String,
    default: null
  },
  sessionEndTime: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index for better query performance
visitorSchema.index({ ipAddress: 1 });
visitorSchema.index({ createdAt: -1 });
visitorSchema.index({ country: 1 });
visitorSchema.index({ 'device.type': 1 });
visitorSchema.index({ sessionId: 1 });
visitorSchema.index({ duration: -1 });

// Virtual for formatted visit date
visitorSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toISOString().split('T')[0];
});

// Virtual for session status
visitorSchema.virtual('sessionStatus').get(function() {
  if (this.exitPage && this.sessionEndTime) {
    return 'completed';
  } else if (this.duration > 0) {
    return 'active';
  }
  return 'new';
});

// Virtual for formatted duration
visitorSchema.virtual('formattedDuration').get(function() {
  if (this.duration === 0) return '0s';
  const minutes = Math.floor(this.duration / 60);
  const seconds = this.duration % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
});

// Static method to get visitor stats
visitorSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalVisitors: { $sum: 1 },
        uniqueIPs: { $addToSet: '$ipAddress' },
        newVisitors: {
          $sum: {
            $cond: [{ $eq: ['$isNewVisitor', true] }, 1, 0]
          }
        },
        completedSessions: {
          $sum: {
            $cond: [{ $ne: ['$exitPage', null] }, 1, 0]
          }
        },
        totalDuration: { $sum: '$duration' },
        avgDuration: { $avg: '$duration' }
      }
    },
    {
      $project: {
        _id: 0,
        totalVisitors: 1,
        uniqueVisitors: { $size: '$uniqueIPs' },
        newVisitors: 1,
        returningVisitors: {
          $subtract: ['$totalVisitors', '$newVisitors']
        },
        completedSessions: 1,
        activeSessions: {
          $subtract: ['$totalVisitors', '$completedSessions']
        },
        totalDuration: 1,
        avgDuration: { $round: ['$avgDuration', 0] }
      }
    }
  ]);
};

// Instance method to calculate session metrics
visitorSchema.methods.getSessionMetrics = function() {
  const metrics = {
    sessionId: this.sessionId,
    startTime: this.createdAt,
    endTime: this.sessionEndTime,
    duration: this.duration,
    formattedDuration: this.formattedDuration,
    status: this.sessionStatus,
    entryPage: this.page,
    exitPage: this.exitPage,
    isCompleted: !!this.exitPage
  };

  if (this.exitPage && this.page !== this.exitPage) {
    metrics.pagesVisited = 2; // Simplified - could be enhanced to track all pages
    metrics.bounceRate = false;
  } else {
    metrics.pagesVisited = 1;
    metrics.bounceRate = true;
  }

  return metrics;
};

// Pre-save middleware to validate duration
visitorSchema.pre('save', function(next) {
  if (this.duration < 0) {
    this.duration = 0;
  }
  next();
});

// Pre-findOneAndUpdate middleware to validate duration
visitorSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.$set && update.$set.duration && update.$set.duration < 0) {
    update.$set.duration = 0;
  }
  next();
});

module.exports = mongoose.model('Visitor', visitorSchema);