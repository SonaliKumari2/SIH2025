const mongoose = require('mongoose');

const reflectionSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Reflection content is required'],
      trim: true,
      maxlength: [500, 'Reflection cannot exceed 500 characters'],
    },
    progress: {
      type: Number,
      required: [true, 'Progress at time of reflection is required'],
      min: [0, 'Progress cannot be negative'],
      max: [100, 'Progress cannot exceed 100%'],
    },
  },
  {
    timestamps: true,
  }
);

const taskProgressSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: [true, 'Task ID is required'],
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
    },
    status: {
      type: String,
      enum: {
        values: [
          'accepted',
          'in-progress',
          'ready-for-review',
          'approved',
          'rejected',
        ],
        message:
          'Status must be one of: accepted, in-progress, ready-for-review, approved, rejected',
      },
      default: 'accepted',
    },
    progress: {
      type: Number,
      default: 0,
      min: [0, 'Progress cannot be negative'],
      max: [100, 'Progress cannot exceed 100%'],
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    reflections: [reflectionSchema],
    pointsAwarded: {
      type: Number,
      default: 0,
    },
    xpAwarded: {
      type: Number,
      default: 0,
    },
    bonusPoints: {
      type: Number,
      default: 0,
    },
    completionTimeHours: {
      type: Number,
      default: null,
    },
    proofUploads: [
      {
        filename: {
          type: String,
          required: true,
        },
        originalName: {
          type: String,
          required: true,
        },
        mimeType: {
          type: String,
          required: true,
        },
        size: {
          type: Number,
          required: true,
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    teacherFeedback: {
      type: String,
      maxlength: [1000, 'Teacher feedback cannot exceed 1000 characters'],
      default: null,
    },
    validatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    validatedAt: {
      type: Date,
      default: null,
    },
    isOutstanding: {
      type: Boolean,
      default: false,
    },
    submittedForReviewAt: {
      type: Date,
      default: null,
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

// Compound index to ensure one progress record per student per task
taskProgressSchema.index({ taskId: 1, studentId: 1 }, { unique: true });

// Indexes for better query performance
taskProgressSchema.index({ studentId: 1, status: 1 });
taskProgressSchema.index({ taskId: 1, status: 1 });
taskProgressSchema.index({ studentId: 1, createdAt: -1 });
taskProgressSchema.index({ completedAt: -1 });
taskProgressSchema.index({ status: 1, submittedForReviewAt: -1 });
taskProgressSchema.index({ validatedBy: 1, validatedAt: -1 });
taskProgressSchema.index({ isOutstanding: 1, status: 1 });

// Static method to find progress by student
taskProgressSchema.statics.findByStudent = function (studentId, status = null) {
  const query = { studentId };
  if (status) query.status = status;

  return this.find(query)
    .populate('taskId', 'title description points status')
    .sort({ createdAt: -1 });
};

// Static method to find progress by task
taskProgressSchema.statics.findByTask = function (taskId, status = null) {
  const query = { taskId };
  if (status) query.status = status;

  return this.find(query)
    .populate('studentId', 'name email')
    .sort({ createdAt: -1 });
};

// Instance method to start task
taskProgressSchema.methods.startTask = function () {
  if (this.status !== 'accepted') {
    throw new Error('Task must be accepted before starting');
  }

  this.status = 'in-progress';
  this.startedAt = new Date();
  return this.save();
};

// Instance method to update progress
taskProgressSchema.methods.updateProgress = function (
  newProgress,
  reflectionContent = null
) {
  if (this.status === 'completed') {
    throw new Error('Cannot update progress on completed task');
  }

  if (newProgress < this.progress) {
    throw new Error('Progress cannot go backwards');
  }

  this.progress = newProgress;

  if (reflectionContent) {
    this.reflections.push({
      content: reflectionContent,
      progress: newProgress,
    });
  }

  return this.save();
};

// Instance method to submit proof for review
taskProgressSchema.methods.submitForReview = function (proofFiles) {
  if (this.status !== 'in-progress') {
    throw new Error('Task must be in-progress to submit for review');
  }

  if (!proofFiles || proofFiles.length === 0) {
    throw new Error('At least one proof file is required');
  }

  this.status = 'ready-for-review';
  this.progress = 100;
  this.proofUploads = proofFiles.map(file => ({
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  }));
  this.submittedForReviewAt = new Date();

  return this.save();
};

// Instance method to approve task (teacher only)
taskProgressSchema.methods.approveTask = function (
  teacherId,
  feedback = '',
  isOutstanding = false,
  basePoints,
  baseXP
) {
  if (this.status !== 'ready-for-review') {
    throw new Error('Task must be ready for review to approve');
  }

  this.status = 'approved';
  this.validatedBy = teacherId;
  this.validatedAt = new Date();
  this.teacherFeedback = feedback;
  this.isOutstanding = isOutstanding;
  this.completedAt = new Date();

  // Calculate completion time from start to submission
  if (this.startedAt && this.submittedForReviewAt) {
    this.completionTimeHours =
      (this.submittedForReviewAt - this.startedAt) / (1000 * 60 * 60);
  }

  // Calculate bonus points for quick completion and outstanding work
  let bonusMultiplier = 1;

  // Time-based bonus
  if (this.completionTimeHours && this.completionTimeHours <= 24) {
    bonusMultiplier = 1.5; // 50% bonus for quick completion
  } else if (this.completionTimeHours && this.completionTimeHours <= 72) {
    bonusMultiplier = 1.2; // 20% bonus for completion within 3 days
  }

  // Outstanding work bonus (additional 20%)
  if (isOutstanding) {
    bonusMultiplier *= 1.2;
  }

  this.pointsAwarded = Math.floor(basePoints * bonusMultiplier);
  this.xpAwarded = Math.floor(baseXP * bonusMultiplier);
  this.bonusPoints = this.pointsAwarded - basePoints;

  return this.save();
};

// Instance method to reject task (teacher only)
taskProgressSchema.methods.rejectTask = function (teacherId, feedback) {
  if (this.status !== 'ready-for-review') {
    throw new Error('Task must be ready for review to reject');
  }

  if (!feedback || feedback.trim().length === 0) {
    throw new Error('Feedback is required when rejecting a task');
  }

  this.status = 'rejected';
  this.validatedBy = teacherId;
  this.validatedAt = new Date();
  this.teacherFeedback = feedback;
  this.progress = 90; // Reset progress slightly to allow resubmission

  return this.save();
};

// Instance method to resubmit after rejection
taskProgressSchema.methods.resubmitForReview = function (proofFiles) {
  if (this.status !== 'rejected') {
    throw new Error('Can only resubmit rejected tasks');
  }

  if (!proofFiles || proofFiles.length === 0) {
    throw new Error('At least one proof file is required for resubmission');
  }

  this.status = 'ready-for-review';
  this.progress = 100;
  this.proofUploads = proofFiles.map(file => ({
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  }));
  this.submittedForReviewAt = new Date();
  this.teacherFeedback = null; // Clear previous feedback
  this.validatedBy = null;
  this.validatedAt = null;

  return this.save();
};

// Instance method to check if task was completed quickly
taskProgressSchema.methods.isQuickCompletion = function () {
  return this.completionTimeHours && this.completionTimeHours <= 24;
};

// Static method to get student's recent completions for streak calculation
taskProgressSchema.statics.getRecentCompletions = function (
  studentId,
  days = 7
) {
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);

  return this.find({
    studentId,
    status: 'completed',
    completedAt: { $gte: dateThreshold },
  }).sort({ completedAt: 1 });
};

// Static method to get review queue for teachers
taskProgressSchema.statics.getReviewQueue = function (teacherId = null) {
  const baseQuery = { status: 'ready-for-review' };

  return this.find(baseQuery)
    .populate('taskId', 'title description points assignedBy')
    .populate('studentId', 'name email')
    .populate('validatedBy', 'name email')
    .sort({ submittedForReviewAt: 1 }) // Oldest first
    .then(results => {
      // Filter by teacher if specified (only their tasks)
      if (teacherId) {
        return results.filter(
          progress =>
            progress.taskId.assignedBy.toString() === teacherId.toString()
        );
      }
      return results;
    });
};

// Static method to get weekly activity stats
taskProgressSchema.statics.getWeeklyActivity = function () {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  return this.aggregate([
    {
      $match: {
        $or: [
          { startedAt: { $gte: oneWeekAgo } },
          { validatedAt: { $gte: oneWeekAgo }, status: 'approved' },
        ],
      },
    },
    {
      $group: {
        _id: '$studentId',
        tasksStarted: {
          $sum: {
            $cond: [{ $gte: ['$startedAt', oneWeekAgo] }, 1, 0],
          },
        },
        tasksCompleted: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gte: ['$validatedAt', oneWeekAgo] },
                  { $eq: ['$status', 'approved'] },
                ],
              },
              1,
              0,
            ],
          },
        },
        totalXP: { $sum: '$xpAwarded' },
        totalPoints: { $sum: '$pointsAwarded' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'student',
      },
    },
    {
      $unwind: '$student',
    },
    {
      $project: {
        studentId: '$_id',
        studentName: '$student.name',
        studentEmail: '$student.email',
        tasksStarted: 1,
        tasksCompleted: 1,
        totalXP: 1,
        totalPoints: 1,
        activityScore: {
          $add: ['$tasksStarted', { $multiply: ['$tasksCompleted', 2] }],
        },
      },
    },
    {
      $sort: { activityScore: -1 },
    },
  ]);
};

// Static method to get approved submissions leaderboard
taskProgressSchema.statics.getApprovedSubmissionsLeaderboard = function (
  limit = 50,
  timeframe = 'all-time'
) {
  const dateFilter = {};

  if (timeframe === 'weekly') {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    dateFilter.validatedAt = { $gte: oneWeekAgo };
  } else if (timeframe === 'monthly') {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    dateFilter.validatedAt = { $gte: oneMonthAgo };
  }

  return this.aggregate([
    {
      $match: {
        status: 'approved',
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: '$studentId',
        approvedCount: { $sum: 1 },
        outstandingCount: { $sum: { $cond: ['$isOutstanding', 1, 0] } },
        totalPoints: { $sum: '$pointsAwarded' },
        totalXP: { $sum: '$xpAwarded' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'student',
      },
    },
    {
      $unwind: '$student',
    },
    {
      $project: {
        studentId: '$_id',
        studentName: '$student.name',
        studentEmail: '$student.email',
        approvedCount: 1,
        outstandingCount: 1,
        totalPoints: 1,
        totalXP: 1,
        outstandingRate: {
          $multiply: [
            { $divide: ['$outstandingCount', '$approvedCount'] },
            100,
          ],
        },
      },
    },
    {
      $sort: { approvedCount: -1, outstandingCount: -1 },
    },
    {
      $limit: limit,
    },
  ]);
};

const TaskProgress = mongoose.model('TaskProgress', taskProgressSchema);

module.exports = { TaskProgress };
