const mongoose = require('mongoose');

const studentBadgeSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    badgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge',
      required: true,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
    // Optional: context about how the badge was earned
    context: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    // For tracking notification status
    notificationSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index to prevent duplicate badges for same student
studentBadgeSchema.index({ studentId: 1, badgeId: 1 }, { unique: true });

// Index for efficient queries
studentBadgeSchema.index({ studentId: 1, unlockedAt: -1 });
studentBadgeSchema.index({ badgeId: 1 });
studentBadgeSchema.index({ unlockedAt: -1 });

// Static method to get student's badges
studentBadgeSchema.statics.getStudentBadges = function (studentId) {
  return this.find({ studentId }).populate('badgeId').sort({ unlockedAt: -1 });
};

// Static method to check if student has specific badge
studentBadgeSchema.statics.hasStudentBadge = function (studentId, badgeId) {
  return this.findOne({ studentId, badgeId });
};

// Static method to get recent badge unlocks
studentBadgeSchema.statics.getRecentUnlocks = function (limit = 10) {
  return this.find({})
    .populate('studentId', 'name email')
    .populate('badgeId', 'title icon')
    .sort({ unlockedAt: -1 })
    .limit(limit);
};

// Static method to get badge statistics
studentBadgeSchema.statics.getBadgeStats = function () {
  return this.aggregate([
    {
      $group: {
        _id: '$badgeId',
        count: { $sum: 1 },
        firstUnlocked: { $min: '$unlockedAt' },
        lastUnlocked: { $max: '$unlockedAt' },
      },
    },
    {
      $lookup: {
        from: 'badges',
        localField: '_id',
        foreignField: '_id',
        as: 'badge',
      },
    },
    {
      $unwind: '$badge',
    },
    {
      $project: {
        badgeTitle: '$badge.title',
        badgeIcon: '$badge.icon',
        unlockCount: '$count',
        firstUnlocked: 1,
        lastUnlocked: 1,
      },
    },
    {
      $sort: { unlockCount: -1 },
    },
  ]);
};

// Instance method to mark notification as sent
studentBadgeSchema.methods.markNotificationSent = function () {
  this.notificationSent = true;
  return this.save();
};

module.exports = mongoose.model('StudentBadge', studentBadgeSchema);
