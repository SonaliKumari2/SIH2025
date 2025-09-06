const mongoose = require('mongoose');

const ALLOWED_VISIBILITY = ['class', 'school'];

const challengeInstanceSchema = new mongoose.Schema(
  {
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChallengeTemplate',
      required: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    visibility: { type: String, enum: ALLOWED_VISIBILITY, default: 'school' },
    maxSubmissionsPerUser: { type: Number, default: 1, min: 1 },
  },
  { timestamps: true }
);

challengeInstanceSchema.index({ schoolId: 1, startAt: 1, endAt: 1 });
challengeInstanceSchema.index({ templateId: 1 });

const ChallengeInstance = mongoose.model(
  'ChallengeInstance',
  challengeInstanceSchema
);

module.exports = { ChallengeInstance, ALLOWED_VISIBILITY };
