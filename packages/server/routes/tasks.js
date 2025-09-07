const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect, authorizeRoles } = require('../middleware/auth');
const { Task } = require('../models/Task');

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
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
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

    res.json({
      success: true,
      data: {
        tasks,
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

    res.json({
      success: true,
      data: task,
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

module.exports = router;


