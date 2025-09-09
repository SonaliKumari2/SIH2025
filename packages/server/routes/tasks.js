const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect, authorizeRoles } = require('../middleware/auth');
const { proofUpload } = require('../middleware/upload');
const { Task } = require('../models/Task');
const { TaskProgress } = require('../models/TaskProgress');
const User = require('../models/User');
const { EcoPointTransaction } = require('../models/EcoPointTransaction');
const { awardXP, awardMultipleXP } = require('../services/awardXP');
const { XP_REWARDS } = require('../utils/xp');
const BadgeChecker = require('../services/badgeChecker');
const mongoose = require('mongoose');

const router = express.Router();

// Validation middleware for creating tasks
const validateTask = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('points')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Points must be a number between 1 and 1000'),
];

/**
 * @route POST /api/v1/tasks
 * @desc Create a new task (teachers only)
 * @access Private (Teacher/Admin)
 */
router.post(
  '/',
  protect,
  authorizeRoles('teacher', 'admin'),
  validateTask,
  async (req, res, next) => {
    try {
      console.log('Task creation request received');
      console.log(
        'User:',
        req.user ? { id: req.user._id, role: req.user.role } : 'No user'
      );
      console.log('Request body:', req.body);

      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { title, description, points } = req.body;

      // Create the task
      const task = await Task.create({
        title,
        description,
        points,
        assignedBy: req.user._id,
      });

      // Populate the assignedBy field for the response
      await task.populate('assignedBy', 'name email');

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks
 * @desc Get tasks (all users can view, filtered by role)
 * @access Private (All authenticated users)
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const { status = 'active', limit = 20, page = 1 } = req.query;
    const userRole = req.user.role;
    const userId = req.user._id;

    let query = {};

    // Filter by status if provided
    if (status && status !== 'all') {
      query.status = status;
    }

    // If user is a teacher, they can see all their tasks
    // If user is a student, they can only see active tasks
    if (userRole === 'teacher' || userRole === 'admin') {
      // Teachers can see their own tasks with any status
      if (req.query.myTasks === 'true') {
        query.assignedBy = userId;
      }
      // Otherwise, they see all active tasks (for overview)
      else if (!query.assignedBy) {
        query.status = 'active';
      }
    } else {
      // Students can only see active tasks
      query.status = 'active';
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tasks = await Task.find(query)
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Task.countDocuments(query);
    const totalPages = Math.ceil(total / parseInt(limit));

    // Add acceptance status and progress for current user (if student)
    const tasksWithStatus = await Promise.all(
      tasks.map(async task => {
        const taskObj = task.toObject();
        if (userRole === 'student') {
          taskObj.isAcceptedByMe = task.isAcceptedBy(userId);
          taskObj.isDeclinedByMe = task.isDeclinedBy(userId);

          // Add progress information
          const taskProgress = await TaskProgress.findOne({
            taskId: task._id,
            studentId: userId,
          });

          if (taskProgress) {
            taskObj.progressStatus = taskProgress.status;
            taskObj.progress = taskProgress.progress;
            taskObj.startedAt = taskProgress.startedAt;
            taskObj.completedAt = taskProgress.completedAt;
            taskObj.reflections = taskProgress.reflections;
            taskObj.teacherFeedback = taskProgress.teacherFeedback;
            taskObj.validatedAt = taskProgress.validatedAt;
            taskObj.submittedForReviewAt = taskProgress.submittedForReviewAt;
          } else {
            taskObj.progressStatus = null;
            taskObj.progress = 0;
          }
        }
        // Add acceptance counts for teachers
        if (userRole === 'teacher' || userRole === 'admin') {
          taskObj.acceptedCount = task.acceptedBy.length;
          taskObj.declinedCount = task.declinedBy.length;
        }
        return taskObj;
      })
    );

    res.json({
      success: true,
      data: {
        tasks: tasksWithStatus,
        pagination: {
          current: parseInt(page),
          total: totalPages,
          count: tasks.length,
          totalTasks: total,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/tasks/review-queue
 * @desc Get review queue for teachers
 * @access Private (Teacher/Admin)
 */
router.get(
  '/review-queue',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const teacherId = req.user.role === 'admin' ? null : req.user._id;
      const reviewQueue = await TaskProgress.getReviewQueue(teacherId);

      res.json({
        success: true,
        data: {
          reviewQueue,
          count: reviewQueue.length,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks/submissions
 * @desc Get task submissions by status for teachers
 * @access Private (Teacher/Admin)
 */
router.get(
  '/submissions',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const { status = 'ready-for-review', limit = 50, page = 1 } = req.query;
      const teacherId = req.user.role === 'admin' ? null : req.user._id;

      let query = { status };

      // If teacher (not admin), only show their own task submissions
      if (teacherId) {
        // Find tasks assigned by this teacher
        const teacherTasks = await Task.find({ assignedBy: teacherId }).select(
          '_id'
        );
        const teacherTaskIds = teacherTasks.map(task => task._id);
        query.taskId = { $in: teacherTaskIds };
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const submissions = await TaskProgress.find(query)
        .populate({
          path: 'taskId',
          select: 'title description points assignedBy createdAt',
          populate: {
            path: 'assignedBy',
            select: 'name email',
          },
        })
        .populate('studentId', 'name email')
        .populate('validatedBy', 'name email')
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip);

      const total = await TaskProgress.countDocuments(query);
      const totalPages = Math.ceil(total / parseInt(limit));

      res.json({
        success: true,
        data: {
          submissions,
          pagination: {
            current: parseInt(page),
            total: totalPages,
            count: submissions.length,
            totalSubmissions: total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks/progress
 * @desc Get current student's task progress records
 * @access Private (Student)
 */
router.get(
  '/progress',
  protect,
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const { status, limit = 20, page = 1 } = req.query;

      const progressRecords = await TaskProgress.findByStudent(
        req.user._id,
        status
      )
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));

      const total = await TaskProgress.countDocuments({
        studentId: req.user._id,
        ...(status && { status }),
      });

      const totalPages = Math.ceil(total / parseInt(limit));

      res.json({
        success: true,
        data: {
          progressRecords,
          pagination: {
            current: parseInt(page),
            total: totalPages,
            count: progressRecords.length,
            totalRecords: total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks/:id
 * @desc Get a single task by ID
 * @access Private (All authenticated users)
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      'assignedBy',
      'name email'
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Students can only view active tasks
    if (req.user.role === 'student' && task.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Task is not active.',
      });
    }

    // Add acceptance status for current user
    const taskObj = task.toObject();
    if (req.user.role === 'student') {
      taskObj.isAcceptedByMe = task.isAcceptedBy(req.user._id);
      taskObj.isDeclinedByMe = task.isDeclinedBy(req.user._id);
    }
    // Add acceptance counts for teachers
    if (req.user.role === 'teacher' || req.user.role === 'admin') {
      taskObj.acceptedCount = task.acceptedBy.length;
      taskObj.declinedCount = task.declinedBy.length;
    }

    res.json({
      success: true,
      data: taskObj,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PUT /api/v1/tasks/:id
 * @desc Update a task (only by the teacher who created it)
 * @access Private (Teacher/Admin)
 */
router.put(
  '/:id',
  protect,
  authorizeRoles('teacher', 'admin'),
  validateTask,
  async (req, res, next) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if the user is the one who created the task (or admin)
      if (
        task.assignedBy.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update tasks you created.',
        });
      }

      const { title, description, points } = req.body;

      task.title = title;
      task.description = description;
      task.points = points;

      await task.save();
      await task.populate('assignedBy', 'name email');

      res.json({
        success: true,
        message: 'Task updated successfully',
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route PATCH /api/v1/tasks/:id/status
 * @desc Toggle task status (only by the teacher who created it)
 * @access Private (Teacher/Admin)
 */
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if the user is the one who created the task (or admin)
      if (
        task.assignedBy.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only modify tasks you created.',
        });
      }

      await task.toggleStatus();
      await task.populate('assignedBy', 'name email');

      res.json({
        success: true,
        message: `Task ${task.status === 'active' ? 'activated' : 'deactivated'} successfully`,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route DELETE /api/v1/tasks/:id
 * @desc Delete a task (only by the teacher who created it)
 * @access Private (Teacher/Admin)
 */
router.delete(
  '/:id',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if the user is the one who created the task (or admin)
      if (
        task.assignedBy.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete tasks you created.',
        });
      }

      await Task.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/tasks/:id/accept
 * @desc Accept a task (students only)
 * @access Private (Student)
 */
router.post(
  '/:id/accept',
  protect,
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if task is active
      if (task.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Cannot accept an inactive task',
        });
      }

      // Check if already accepted
      if (task.isAcceptedBy(req.user._id)) {
        return res.status(400).json({
          success: false,
          message: 'You have already accepted this task',
        });
      }

      // Accept the task
      await task.acceptTask(req.user._id);
      await task.populate('assignedBy', 'name email');

      res.json({
        success: true,
        message: 'Task accepted successfully',
        data: {
          taskId: task._id,
          title: task.title,
          acceptedBy: task.acceptedBy.length,
          isAccepted: true,
          isDeclined: false,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/tasks/:id/decline
 * @desc Decline a task (students only)
 * @access Private (Student)
 */
router.post(
  '/:id/decline',
  protect,
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if task is active
      if (task.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Cannot decline an inactive task',
        });
      }

      // Check if already declined
      if (task.isDeclinedBy(req.user._id)) {
        return res.status(400).json({
          success: false,
          message: 'You have already declined this task',
        });
      }

      // Decline the task
      await task.declineTask(req.user._id);
      await task.populate('assignedBy', 'name email');

      res.json({
        success: true,
        message: 'Task declined successfully',
        data: {
          taskId: task._id,
          title: task.title,
          declinedBy: task.declinedBy.length,
          isAccepted: false,
          isDeclined: true,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/tasks/:id/start
 * @desc Start a task (students only)
 * @access Private (Student)
 */
router.post(
  '/:id/start',
  protect,
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if task is active
      if (task.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Cannot start an inactive task',
        });
      }

      // Check if student has accepted the task
      if (!task.isAcceptedBy(req.user._id)) {
        return res.status(400).json({
          success: false,
          message: 'You must accept the task before starting it',
        });
      }

      // Check if progress record already exists
      let taskProgress = await TaskProgress.findOne({
        taskId: req.params.id,
        studentId: req.user._id,
      });

      if (taskProgress) {
        if (taskProgress.status === 'in-progress') {
          return res.status(400).json({
            success: false,
            message: 'Task is already in progress',
          });
        } else if (taskProgress.status === 'completed') {
          return res.status(400).json({
            success: false,
            message: 'Task is already completed',
          });
        }
      } else {
        // Create new progress record
        taskProgress = new TaskProgress({
          taskId: req.params.id,
          studentId: req.user._id,
          status: 'accepted',
        });
        await taskProgress.save();
      }

      // Start the task
      await taskProgress.startTask();
      await taskProgress.populate('taskId', 'title description points');

      res.json({
        success: true,
        message: 'Task started successfully',
        data: {
          progressId: taskProgress._id,
          taskId: taskProgress.taskId._id,
          title: taskProgress.taskId.title,
          status: taskProgress.status,
          progress: taskProgress.progress,
          startedAt: taskProgress.startedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route PATCH /api/v1/tasks/:id/progress
 * @desc Update task progress (students only)
 * @access Private (Student)
 */
router.patch(
  '/:id/progress',
  protect,
  authorizeRoles('student'),
  [
    body('progress')
      .isInt({ min: 0, max: 100 })
      .withMessage('Progress must be a number between 0 and 100'),
    body('reflection')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Reflection cannot exceed 500 characters'),
  ],
  async (req, res, next) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { progress, reflection } = req.body;

      const taskProgress = await TaskProgress.findOne({
        taskId: req.params.id,
        studentId: req.user._id,
      }).populate('taskId', 'title description points');

      if (!taskProgress) {
        return res.status(404).json({
          success: false,
          message: 'Task progress not found. Please start the task first.',
        });
      }

      if (taskProgress.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update progress on completed task',
        });
      }

      if (taskProgress.status === 'accepted') {
        return res.status(400).json({
          success: false,
          message: 'Please start the task before updating progress',
        });
      }

      // Update progress
      await taskProgress.updateProgress(progress, reflection);

      res.json({
        success: true,
        message: 'Progress updated successfully',
        data: {
          progressId: taskProgress._id,
          taskId: taskProgress.taskId._id,
          title: taskProgress.taskId.title,
          status: taskProgress.status,
          progress: taskProgress.progress,
          reflections: taskProgress.reflections,
          startedAt: taskProgress.startedAt,
        },
      });
    } catch (error) {
      if (error.message.includes('Progress cannot go backwards')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/tasks/:id/proof
 * @desc Submit proof files for task completion (students only)
 * @access Private (Student)
 */
router.post(
  '/:id/proof',
  protect,
  authorizeRoles('student'),
  proofUpload.array('proofs', 5), // Max 5 files
  [
    body('reflection')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Final reflection cannot exceed 500 characters'),
  ],
  async (req, res, next) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one proof file is required',
        });
      }

      const { reflection } = req.body;

      const taskProgress = await TaskProgress.findOne({
        taskId: req.params.id,
        studentId: req.user._id,
      }).populate('taskId', 'title description points');

      if (!taskProgress) {
        return res.status(404).json({
          success: false,
          message: 'Task progress not found. Please start the task first.',
        });
      }

      if (taskProgress.status === 'approved') {
        return res.status(400).json({
          success: false,
          message: 'Task is already approved',
        });
      }

      if (taskProgress.status === 'accepted') {
        return res.status(400).json({
          success: false,
          message: 'Please start the task before submitting proof',
        });
      }

      // Add final reflection if provided
      if (reflection) {
        taskProgress.reflections.push({
          content: reflection,
          progress: 100,
        });
      }

      // Submit for review (either new submission or resubmission)
      if (taskProgress.status === 'rejected') {
        await taskProgress.resubmitForReview(req.files);
      } else {
        await taskProgress.submitForReview(req.files);
      }

      res.json({
        success: true,
        message: 'Proof submitted successfully! Your task is now under review.',
        data: {
          progressId: taskProgress._id,
          taskId: taskProgress.taskId._id,
          title: taskProgress.taskId.title,
          status: taskProgress.status,
          progress: taskProgress.progress,
          proofUploads: taskProgress.proofUploads,
          submittedForReviewAt: taskProgress.submittedForReviewAt,
          reflections: taskProgress.reflections,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route PATCH /api/v1/tasks/:id/review
 * @desc Review and approve/reject a task submission (teachers only)
 * @access Private (Teacher/Admin)
 */
router.patch(
  '/:id/review',
  protect,
  authorizeRoles('teacher', 'admin'),
  [
    body('action')
      .isIn(['approve', 'reject'])
      .withMessage('Action must be either approve or reject'),
    body('feedback')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Feedback cannot exceed 1000 characters'),
    body('isOutstanding')
      .optional()
      .isBoolean()
      .withMessage('isOutstanding must be a boolean'),
  ],
  async (req, res, next) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { action, feedback, isOutstanding } = req.body;

      const taskProgress = await TaskProgress.findOne({
        taskId: req.params.id,
        studentId: req.body.studentId, // Student ID should be provided in request body
      })
        .populate('taskId', 'title description points assignedBy')
        .populate('studentId', 'name email');

      if (!taskProgress) {
        return res.status(404).json({
          success: false,
          message: 'Task submission not found',
        });
      }

      if (taskProgress.status !== 'ready-for-review') {
        return res.status(400).json({
          success: false,
          message: 'Task is not ready for review',
        });
      }

      // Check if teacher owns this task (or is admin)
      if (
        taskProgress.taskId.assignedBy.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'You can only review submissions for tasks you created',
        });
      }

      if (action === 'approve') {
        // Use transaction to ensure atomicity
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
          const basePoints = taskProgress.taskId.points;

          // Approve the task first
          await taskProgress.approveTask(
            req.user._id,
            feedback || '',
            isOutstanding || false,
            basePoints,
            XP_REWARDS.TASK_APPROVAL // Base XP for approval
          );

          // Prepare XP awards
          const xpAwards = [
            {
              xp: XP_REWARDS.TASK_APPROVAL,
              source: 'task_approval',
              meta: {
                actionId: `task_approval_${taskProgress._id}`,
                description: `Task approved: ${taskProgress.taskId.title}`,
                taskId: taskProgress.taskId._id,
                progressId: taskProgress._id,
                reviewedBy: req.user._id,
              },
            },
          ];

          // Add outstanding bonus if applicable
          if (isOutstanding) {
            xpAwards.push({
              xp: XP_REWARDS.OUTSTANDING_BONUS,
              source: 'outstanding_bonus',
              meta: {
                actionId: `outstanding_bonus_${taskProgress._id}`,
                description: `Outstanding work bonus for: ${taskProgress.taskId.title}`,
                taskId: taskProgress.taskId._id,
                progressId: taskProgress._id,
                reviewedBy: req.user._id,
              },
            });
          }

          // Award XP using the new service
          const xpResult = await awardMultipleXP(
            taskProgress.studentId._id,
            xpAwards
          );

          // Check for task completion badges
          const taskBadgeContext = {
            type: 'task_completion',
            taskId: taskProgress.taskId._id,
            isOutstanding: isOutstanding || false,
            completionTimeHours: taskProgress.completionTimeHours,
          };

          const taskBadges = await BadgeChecker.checkAndAwardBadges(
            taskProgress.studentId._id,
            taskBadgeContext,
            session
          );

          // Combine all new badges
          const allNewBadges = [...(xpResult.newBadges || []), ...taskBadges];

          // Update user's streak
          const user = await User.findById(taskProgress.studentId._id).session(
            session
          );
          const streakResult = user.updateStreak();
          await user.save({ session });

          // Create EcoPoint transaction for points (separate from XP)
          await EcoPointTransaction.create(
            [
              {
                userId: taskProgress.studentId._id,
                points: taskProgress.pointsAwarded,
                source: 'task_approval',
                meta: {
                  description: `Points awarded for task: ${taskProgress.taskId.title}${taskProgress.isOutstanding ? ' (Outstanding!)' : ''}`,
                  taskId: taskProgress.taskId._id,
                  progressId: taskProgress._id,
                  bonusPoints: taskProgress.bonusPoints,
                  completionTimeHours: taskProgress.completionTimeHours,
                  isOutstanding: taskProgress.isOutstanding,
                  reviewedBy: req.user._id,
                },
              },
            ],
            { session }
          );

          await session.commitTransaction();

          res.json({
            success: true,
            message: `Task approved successfully!${isOutstanding ? ' Marked as outstanding.' : ''}${xpResult.levelChanged ? ` Level up! Now Level ${xpResult.user.level}.` : ''}${xpResult.rankChanged ? ` Rank up! Now ${xpResult.user.rankCode}.` : ''}`,
            data: {
              progressId: taskProgress._id,
              taskId: taskProgress.taskId._id,
              studentName: taskProgress.studentId.name,
              title: taskProgress.taskId.title,
              status: taskProgress.status,
              pointsAwarded: taskProgress.pointsAwarded,
              xpAwarded: xpResult.totalXP,
              bonusPoints: taskProgress.bonusPoints,
              isOutstanding: taskProgress.isOutstanding,
              levelResult: {
                leveledUp: xpResult.levelChanged,
                oldLevel: xpResult.levelChanged
                  ? xpResult.user.level - 1
                  : xpResult.user.level,
                newLevel: xpResult.user.level,
              },
              rankResult: {
                rankChanged: xpResult.rankChanged,
                newRank: xpResult.user.rankCode,
              },
              streakResult,
              newBadges: allNewBadges,
            },
          });
        } catch (error) {
          await session.abortTransaction();
          throw error;
        } finally {
          session.endSession();
        }
      } else {
        // Reject - validate feedback is provided
        if (!feedback || feedback.trim().length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Feedback is required when rejecting a task submission',
          });
        }

        await taskProgress.rejectTask(req.user._id, feedback.trim());

        res.json({
          success: true,
          message: 'Task rejected. Student can resubmit with improvements.',
          data: {
            progressId: taskProgress._id,
            taskId: taskProgress.taskId._id,
            studentName: taskProgress.studentId.name,
            title: taskProgress.taskId.title,
            status: taskProgress.status,
            teacherFeedback: taskProgress.teacherFeedback,
          },
        });
      }
    } catch (error) {
      // Handle specific validation errors from TaskProgress model
      if (error.message === 'Feedback is required when rejecting a task') {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === 'Task must be ready for review to reject' ||
        error.message === 'Task must be ready for review to approve'
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks/:id/progress
 * @desc Get progress records for a specific task (teachers only)
 * @access Private (Teacher/Admin)
 */
router.get(
  '/:id/progress',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // Check if the user is the one who created the task (or admin)
      if (
        task.assignedBy.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message:
            'Access denied. You can only view progress for tasks you created.',
        });
      }

      const { status } = req.query;
      const progressRecords = await TaskProgress.findByTask(
        req.params.id,
        status
      );

      // Group by status for easy overview
      const progressSummary = {
        accepted: progressRecords.filter(p => p.status === 'accepted').length,
        inProgress: progressRecords.filter(p => p.status === 'in-progress')
          .length,
        completed: progressRecords.filter(p => p.status === 'completed').length,
        total: progressRecords.length,
      };

      res.json({
        success: true,
        data: {
          task: {
            _id: task._id,
            title: task.title,
            description: task.description,
            points: task.points,
          },
          progressRecords,
          summary: progressSummary,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/tasks/proof/:filename
 * @desc Serve proof file (teachers can view proofs for their tasks, students their own)
 * @access Private (Teacher/Admin/Student)
 */
router.get('/proof/:filename', protect, async (req, res, next) => {
  try {
    const { filename } = req.params;
    const { PROOF_UPLOAD_DIR } = require('../middleware/upload');
    const path = require('path');
    const fs = require('fs');

    const filePath = path.join(PROOF_UPLOAD_DIR, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    // Find the task progress that contains this file
    const taskProgress = await TaskProgress.findOne({
      'proofUploads.filename': filename,
    })
      .populate('taskId', 'assignedBy')
      .populate('studentId', '_id');

    if (!taskProgress) {
      return res.status(404).json({
        success: false,
        message: 'File not found in any submission',
      });
    }

    // Check permissions
    const isStudent = req.user.role === 'student';
    const isTeacher = req.user.role === 'teacher' || req.user.role === 'admin';
    const isOwner =
      taskProgress.studentId._id.toString() === req.user._id.toString();
    const isTaskCreator =
      taskProgress.taskId.assignedBy.toString() === req.user._id.toString();

    if (
      !(
        (isStudent && isOwner) ||
        (isTeacher && (isTaskCreator || req.user.role === 'admin'))
      )
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Serve the file
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
