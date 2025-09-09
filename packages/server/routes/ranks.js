const express = require('express');
const { protect } = require('../middleware/auth');
const Rank = require('../models/Rank');
const User = require('../models/User');
const {
  getUserRankInfo,
  getRanksWithUnlockStatus,
  getXPToNextLevel,
} = require('../utils/xp');
const { BadgeEngine } = require('../utils/badgeEngine');

const router = express.Router();

/**
 * @route GET /api/v1/ranks
 * @desc Get all active ranks in order
 * @access Public
 */
router.get('/', async (req, res, next) => {
  try {
    const ranks = await Rank.getActiveRanksOrdered();

    res.json({
      success: true,
      data: {
        ranks,
        count: ranks.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/users/me/ranks
 * @desc Get user's rank status, progress, and badges
 * @access Private
 */
router.get('/users/me/ranks', protect, async (req, res, next) => {
  try {
    const user = req.user;
    const userXP = user.xp || 0;
    const userLevel = user.level || 1;

    // Get all ranks
    const allRanks = await Rank.getActiveRanksOrdered();

    // Get user's rank info
    const rankInfo = await getUserRankInfo(userXP, allRanks);

    // Get XP to next level info
    const levelInfo = getXPToNextLevel(userXP);

    // Get ranks with unlock status
    const ranksWithStatus = getRanksWithUnlockStatus(userXP, allRanks);

    // Get user's badges
    let badges = [];
    try {
      badges = await BadgeEngine.getUserBadges(user._id);
    } catch (badgeError) {
      console.error('Error fetching user badges:', badgeError);
      // Continue without badges if there's an error
    }

    res.json({
      success: true,
      data: {
        currentXP: userXP,
        currentLevel: userLevel,
        currentRank: rankInfo.currentRank,
        nextRank: rankInfo.nextRank,
        xpToNextRank: rankInfo.xpToNextRank,
        rankProgress: {
          percentage: rankInfo.progressPercentage,
          currentRankXP: userXP - (rankInfo.currentRank?.minXP || 0),
          totalRankXP: rankInfo.nextRank
            ? rankInfo.nextRank.minXP - (rankInfo.currentRank?.minXP || 0)
            : 0,
        },
        levelProgress: {
          currentLevel: levelInfo.currentLevel,
          nextLevel: levelInfo.nextLevel,
          xpToNextLevel: levelInfo.xpNeeded,
          progressPercentage: levelInfo.progressPercentage,
        },
        ranks: ranksWithStatus,
        badges,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/v1/users/me/preview-xp
 * @desc Preview what level/rank user would be at with additional XP
 * @access Private
 */
router.post('/users/me/preview-xp', protect, async (req, res, next) => {
  try {
    const { upcomingXP } = req.body;

    if (typeof upcomingXP !== 'number' || upcomingXP < 0) {
      return res.status(400).json({
        success: false,
        message: 'upcomingXP must be a non-negative number',
      });
    }

    const currentXP = req.user.xp || 0;
    const previewXP = currentXP + upcomingXP;

    // Get all ranks
    const allRanks = await Rank.getActiveRanksOrdered();

    // Get preview rank info
    const previewRankInfo = await getUserRankInfo(previewXP, allRanks);
    const previewLevelInfo = getXPToNextLevel(previewXP);

    // Get current rank info for comparison
    const currentRankInfo = await getUserRankInfo(currentXP, allRanks);
    const currentLevelInfo = getXPToNextLevel(currentXP);

    res.json({
      success: true,
      data: {
        current: {
          xp: currentXP,
          level: currentLevelInfo.currentLevel,
          rank: currentRankInfo.currentRank,
        },
        preview: {
          xp: previewXP,
          level: previewLevelInfo.currentLevel,
          rank: previewRankInfo.currentRank,
          levelChanged:
            previewLevelInfo.currentLevel !== currentLevelInfo.currentLevel,
          rankChanged:
            previewRankInfo.currentRank?.code !==
            currentRankInfo.currentRank?.code,
        },
        upcomingXP,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/ranks/:code
 * @desc Get specific rank details
 * @access Public
 */
router.get('/:code', async (req, res, next) => {
  try {
    const rank = await Rank.findOne({
      code: req.params.code.toLowerCase(),
      isActive: true,
    });

    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    res.json({
      success: true,
      data: rank,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/v1/ranks/leaderboard/top
 * @desc Get top users by rank and XP
 * @access Public
 */
router.get('/leaderboard/top', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const schoolId = req.query.schoolId;

    // Build query
    const query = {
      role: 'student',
      isActive: true,
      xp: { $gt: 0 }, // Only show users with some XP
    };

    if (schoolId) {
      query.schoolId = schoolId;
    }

    // Get top users by XP
    const topUsers = await User.find(query)
      .select('name email xp level rankCode schoolId')
      .populate('schoolId', 'name city state')
      .sort({ xp: -1, level: -1, createdAt: 1 })
      .limit(limit);

    // Get rank details for each user
    const allRanks = await Rank.getActiveRanksOrdered();
    const ranksMap = new Map(allRanks.map(rank => [rank.code, rank]));

    const leaderboard = topUsers.map((user, index) => ({
      position: index + 1,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        xp: user.xp,
        level: user.level,
        rankCode: user.rankCode,
        rank: ranksMap.get(user.rankCode) || null,
        school: user.schoolId
          ? {
              id: user.schoolId._id,
              name: user.schoolId.name,
              location: `${user.schoolId.city}, ${user.schoolId.state}`,
            }
          : null,
      },
    }));

    res.json({
      success: true,
      data: {
        leaderboard,
        totalCount: topUsers.length,
        limit,
        schoolFiltered: !!schoolId,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
