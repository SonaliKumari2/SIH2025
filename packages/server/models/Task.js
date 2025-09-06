const mongoose = require('mongoose');

const ALLOWED_STATUS = ['active', 'inactive', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    points: {
      type: Number,
      required: [true, 'Points are required'],
      min: [1, 'Points must be at least 1'],
      max: [1000, 'Points cannot exceed 1000'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'AssignedBy is required'],
    },
    status: {
      type: String,
      enum: {
        values: ALLOWED_STATUS,
        message: 'Status must be one of: active, inactive, completed',
      },
      default: 'active',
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

// Indexes for better query performance
taskSchema.index({ assignedBy: 1, createdAt: -1 });
taskSchema.index({ status: 1, createdAt: -1 });
taskSchema.index({ assignedBy: 1, status: 1 });

// Static method to find active tasks
taskSchema.statics.findActiveTasks = function () {
  return this.find({ status: 'active' })
    .populate('assignedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Static method to find tasks by teacher
taskSchema.statics.findByTeacher = function (teacherId) {
  return this.find({ assignedBy: teacherId })
    .populate('assignedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Instance method to mark task as completed
taskSchema.methods.markCompleted = function () {
  this.status = 'completed';
  return this.save();
};

// Instance method to toggle task status
taskSchema.methods.toggleStatus = function () {
  this.status = this.status === 'active' ? 'inactive' : 'active';
  return this.save();
};

const Task = mongoose.model('Task', taskSchema);

module.exports = { Task, ALLOWED_STATUS };

