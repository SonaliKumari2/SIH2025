const mongoose = require('mongoose');

const ALLOWED_SOURCES = ['submission', 'bonus', 'admin', 'task_approval'];

const ecoPointTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    source: { type: String, enum: ALLOWED_SOURCES, required: true },
    points: { type: Number, required: true },
    meta: { type: Object, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ecoPointTransactionSchema.index({ userId: 1, createdAt: -1 });

const EcoPointTransaction = mongoose.model(
  'EcoPointTransaction',
  ecoPointTransactionSchema
);

module.exports = { EcoPointTransaction, ALLOWED_SOURCES };
