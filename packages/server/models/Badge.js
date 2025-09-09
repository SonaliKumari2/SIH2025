const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxLength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxLength: 500,
    },
    icon: {
      type: String,
      required: true,
      default: '🏆',
    },
    unlockCriteria: {
      type: String,
      required: true,
      trim: true,
      maxLength: 200,
    },
    // Criteria for automatic badge checking
    criteriaType: {
      type: String,
      required: true,
      enum: [
        'xp_threshold',
        'task_completion',
        'streak_days',
        'rank_achievement',
        'submission_count',
        'outstanding_count',
        'manual', // For special badges awarded manually
      ],
    },
    criteriaValue: {
      type: mongoose.Schema.Types.Mixed, // Can be number, string, or object
      required: true,
    },
    // Badge rarity/category
    category: {
      type: String,
      default: 'achievement',
      enum: ['achievement', 'milestone', 'special', 'seasonal'],
    },
    // Display order in UI
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Badge rarity for UI styling
    rarity: {
      type: String,
      default: 'common',
      enum: ['common', 'rare', 'epic', 'legendary'],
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

// Indexes for efficient querying
badgeSchema.index({ isActive: 1, order: 1 });
badgeSchema.index({ criteriaType: 1 });
badgeSchema.index({ category: 1 });

// Static method to get all active badges ordered
badgeSchema.statics.getActiveBadgesOrdered = function () {
  return this.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
};

// Static method to get badges by criteria type
badgeSchema.statics.getBadgesByCriteriaType = function (criteriaType) {
  return this.find({ isActive: true, criteriaType }).sort({ order: 1 });
};

module.exports = mongoose.model('Badge', badgeSchema);
