const mongoose = require('mongoose');

const ALLOWED_STATUS = ['pending', 'approved', 'rejected'];

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChallengeInstance',
      required: true,
    },
    proofUrl: { type: String, default: null },
    status: { type: String, enum: ALLOWED_STATUS, default: 'pending' },
    teacherNote: { type: String, default: null, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

submissionSchema.index({ userId: 1, challengeId: 1 });
submissionSchema.index({ status: 1, createdAt: -1 });

const Submission = mongoose.model('Submission', submissionSchema);

module.exports = { Submission, ALLOWED_STATUS };
