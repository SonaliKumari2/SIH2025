const express = require('express');
const { protect, authorizeRoles } = require('../middleware/auth');
const Badge = require('../models/Badge');
const StudentBadge = require('../models/StudentBadge');
const BadgeChecker = require('../services/badgeChecker');

const router = express.Router();

/**
 * @route GET /api/v1/badges
 * @desc Get all badges with student's unlock status
 * @access Private
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const badges = await BadgeChecker.getBadgesWithUnlockStatus(req.user._id);

    res.json({
      success: true,
      data: {
        badges,
        count: badges.length,
        unlockedCount: badges.filter(b => b.isUnlocked).length,
        lockedCount: badges.filter(b => !b.isUnlocked).length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/badges/unlocked
 * @desc Get only student's unlocked badges
 * @access Private
 */
router.get('/unlocked', protect, async (req, res, next) => {
  try {
    const unlockedBadges = await BadgeChecker.getStudentUnlockedBadges(
      req.user._id
    );

    res.json({
      success: true,
      data: {
        badges: unlockedBadges,
        count: unlockedBadges.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/v1/badges/check/:studentId
 * @desc Check if student qualifies for new badges and update
 * @access Private (Teacher/Admin or self)
 */
router.post('/check/:studentId', protect, async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { context = {} } = req.body;

    // Check if user can check badges for this student
    if (
      req.user._id.toString() !== studentId &&
      !['teacher', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message:
          'You can only check badges for yourself or if you are a teacher/admin',
      });
    }

    const newlyAwardedBadges = await BadgeChecker.checkAndAwardBadges(
      studentId,
      context
    );

    res.json({
      success: true,
      message: `Badge check completed. ${newlyAwardedBadges.length} new badges awarded.`,
      data: {
        newlyAwardedBadges: newlyAwardedBadges.map(
          ({ badge, studentBadge }) => ({
            badge: {
              id: badge._id,
              title: badge.title,
              description: badge.description,
              icon: badge.icon,
              rarity: badge.rarity,
              category: badge.category,
            },
            unlockedAt: studentBadge.unlockedAt,
            context: studentBadge.context,
          })
        ),
        count: newlyAwardedBadges.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/v1/badges/force-check/:studentId
 * @desc Force check all badges for a student (admin only)
 * @access Private (Admin only)
 */
router.post(
  '/force-check/:studentId',
  protect,
  authorizeRoles('admin'),
  async (req, res, next) => {
    try {
      const { studentId } = req.params;

      const newlyAwardedBadges =
        await BadgeChecker.forceCheckAllBadges(studentId);

      res.json({
        success: true,
        message: `Force badge check completed. ${newlyAwardedBadges.length} new badges awarded.`,
        data: {
          newlyAwardedBadges: newlyAwardedBadges.map(
            ({ badge, studentBadge }) => ({
              badge: {
                id: badge._id,
                title: badge.title,
                description: badge.description,
                icon: badge.icon,
                rarity: badge.rarity,
                category: badge.category,
              },
              unlockedAt: studentBadge.unlockedAt,
              context: studentBadge.context,
            })
          ),
          count: newlyAwardedBadges.length,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/badges/:id
 * @desc Get specific badge details
 * @access Public
 */
router.get('/:id', async (req, res, next) => {
  try {
    const badge = await Badge.findById(req.params.id);

    if (!badge) {
      return res.status(404).json({
        success: false,
        message: 'Badge not found',
      });
    }

    // If user is authenticated, include their unlock status
    let isUnlocked = false;
    let unlockedAt = null;

    if (req.user) {
      const studentBadge = await StudentBadge.findOne({
        studentId: req.user._id,
        badgeId: badge._id,
      });

      if (studentBadge) {
        isUnlocked = true;
        unlockedAt = studentBadge.unlockedAt;
      }
    }

    res.json({
      success: true,
      data: {
        ...badge.toObject(),
        isUnlocked,
        unlockedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/badges/stats/overview
 * @desc Get badge system statistics
 * @access Private (Teacher/Admin)
 */
router.get(
  '/stats/overview',
  protect,
  authorizeRoles('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const stats = await BadgeChecker.getBadgeStatistics();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route GET /api/v1/badges/leaderboard/recent
 * @desc Get recent badge unlocks across all students
 * @access Public
 */
router.get('/leaderboard/recent', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const recentUnlocks = await StudentBadge.getRecentUnlocks(limit);

    const leaderboard = recentUnlocks.map((unlock, index) => ({
      position: index + 1,
      student: {
        id: unlock.studentId._id,
        name: unlock.studentId.name,
      },
      badge: {
        id: unlock.badgeId._id,
        title: unlock.badgeId.title,
        icon: unlock.badgeId.icon,
      },
      unlockedAt: unlock.unlockedAt,
    }));

    res.json({
      success: true,
      data: {
        leaderboard,
        totalCount: recentUnlocks.length,
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/badges/categories/:category
 * @desc Get badges by category
 * @access Public
 */
router.get('/categories/:category', async (req, res, next) => {
  try {
    const { category } = req.params;

    const badges = await Badge.find({
      category,
      isActive: true,
    }).sort({ order: 1, createdAt: 1 });

    res.json({
      success: true,
      data: {
        badges,
        category,
        count: badges.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
