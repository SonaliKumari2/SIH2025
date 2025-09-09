const mongoose = require('mongoose');

const rankSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    minXP: {
      type: Number,
      required: true,
      min: 0,
    },
    maxXP: {
      type: Number,
      required: false,
      min: 0,
      validate: {
        validator: function (value) {
          // maxXP should be greater than minXP if provided
          return value === null || value === undefined || value > this.minXP;
        },
        message: 'maxXP must be greater than minXP',
      },
    },
    icon: {
      type: String,
      default: '🌱',
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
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

// Index for efficient querying
rankSchema.index({ order: 1, isActive: 1 });
rankSchema.index({ minXP: 1, maxXP: 1 });
rankSchema.index({ code: 1 });

// Static method to find rank for given XP
rankSchema.statics.findRankForXP = function (xp) {
  return this.findOne({
    isActive: true,
    minXP: { $lte: xp },
    $or: [
      { maxXP: { $gte: xp } },
      { maxXP: null },
      { maxXP: { $exists: false } },
    ],
  }).sort({ minXP: -1 });
};

// Static method to get all active ranks ordered
rankSchema.statics.getActiveRanksOrdered = function () {
  return this.find({ isActive: true }).sort({ order: 1, minXP: 1 });
};

module.exports = mongoose.model('Rank', rankSchema);
