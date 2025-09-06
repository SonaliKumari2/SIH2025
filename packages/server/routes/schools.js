const express = require('express');
const School = require('../models/School');
const User = require('../models/User');
const {
  authenticateToken,
  requireAdmin,
  requireSchool,
} = require('../middleware/auth');
const { generalLimiter } = require('../middleware/rateLimiter');
const {
  createSchoolSchema,
  joinSchoolSchema,
  validateBody,
} = require('../validation/authValidation');

const router = express.Router();

/**
 * @route POST /api/v1/schools
 * @desc Create a new school (admin only)
 * @access Private (Admin)
 */
router.post(
  '/',
  generalLimiter,
  authenticateToken,
  requireAdmin,
  validateBody(createSchoolSchema),
  async (req, res, next) => {
    try {
      const { name, city, state } = req.body;

      // Check if school already exists
      const existingSchool = await School.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        city: { $regex: new RegExp(`^${city}$`, 'i') },
        state: { $regex: new RegExp(`^${state}$`, 'i') },
        isActive: true,
      });

      if (existingSchool) {
        return res.status(409).json({
          success: false,
          message: 'School with this name and location already exists',
        });
      }

      // Create new school
      const school = new School({
        name,
        city,
        state,
      });

      await school.save();

      res.status(201).json({
        success: true,
        message: 'School created successfully',
        school: {
          id: school._id,
          name: school.name,
          city: school.city,
          state: school.state,
          inviteCode: school.inviteCode,
          studentCount: school.studentCount,
          teacherCount: school.teacherCount,
          createdAt: school.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/schools/:id
 * @desc Get school information
 * @access Private
 */
router.get(
  '/:id',
  generalLimiter,
  authenticateToken,
  async (req, res, next) => {
    try {
      const school = await School.findById(req.params.id).select(
        'name city state studentCount teacherCount createdAt'
      );

      if (!school || !school.isActive) {
        return res.status(404).json({
          success: false,
          message: 'School not found',
        });
      }

      res.json({
        success: true,
        school: {
          id: school._id,
          name: school.name,
          city: school.city,
          state: school.state,
          studentCount: school.studentCount,
          teacherCount: school.teacherCount,
          createdAt: school.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/schools/join
 * @desc Join a school using invite code
 * @access Private
 */
router.post(
  '/join',
  generalLimiter,
  authenticateToken,
  validateBody(joinSchoolSchema),
  async (req, res, next) => {
    try {
      const { inviteCode } = req.body;
      const userId = req.user._id;

      // Check if user is already in a school
      if (req.user.schoolId) {
        return res.status(400).json({
          success: false,
          message: 'You are already a member of a school',
        });
      }

      // Find school by invite code
      const school = await School.findByInviteCode(inviteCode);
      if (!school) {
        return res.status(400).json({
          success: false,
          message: 'Invalid school invite code',
        });
      }

      // Update user's school
      const user = await User.findByIdAndUpdate(
        userId,
        { schoolId: school._id },
        { new: true }
      ).select('-passwordHash');

      // Update school counts
      await school.updateCounts();

      res.json({
        success: true,
        message: 'Successfully joined school',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          schoolId: user.schoolId,
        },
        school: {
          id: school._id,
          name: school.name,
          city: school.city,
          state: school.state,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/schools
 * @desc Get list of schools (admin only)
 * @access Private (Admin)
 */
router.get(
  '/',
  generalLimiter,
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const schools = await School.find({ isActive: true })
        .select('name city state studentCount teacherCount createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await School.countDocuments({ isActive: true });

      res.json({
        success: true,
        schools: schools.map(school => ({
          id: school._id,
          name: school.name,
          city: school.city,
          state: school.state,
          studentCount: school.studentCount,
          teacherCount: school.teacherCount,
          createdAt: school.createdAt,
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/schools/my-school/info
 * @desc Get current user's school information
 * @access Private
 */
router.get(
  '/my-school/info',
  generalLimiter,
  authenticateToken,
  requireSchool,
  async (req, res, next) => {
    try {
      const school = await School.findById(req.user.schoolId).select(
        'name city state studentCount teacherCount createdAt'
      );

      if (!school) {
        return res.status(404).json({
          success: false,
          message: 'School not found',
        });
      }

      res.json({
        success: true,
        school: {
          id: school._id,
          name: school.name,
          city: school.city,
          state: school.state,
          studentCount: school.studentCount,
          teacherCount: school.teacherCount,
          createdAt: school.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
