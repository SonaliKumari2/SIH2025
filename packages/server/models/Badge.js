const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    criteria: {
      thresholdPoints: { type: Number, default: null },
      categoryStreak: {
        category: {
          type: String,
          enum: ['waste', 'water', 'energy', 'biodiversity'],
          default: null,
        },
        days: { type: Number, default: null },
      },
    },
    icon: { type: String, default: null },
  },
  { timestamps: true }
);

badgeSchema.index({ code: 1 });

const Badge = mongoose.model('Badge', badgeSchema);

module.exports = { Badge };
