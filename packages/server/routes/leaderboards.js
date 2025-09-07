const express = require('express');
const { LRUCache } = require('lru-cache');
const { protect, authorize } = require('../middleware/auth');
const { EcoPointTransaction } = require('../models/EcoPointTransaction');
const User = require('../models/User');
const School = require('../models/School');
const { TaskProgress } = require('../models/TaskProgress');
const { z } = require('zod');

const router = express.Router();

// Initialize LRU cache with 60s TTL
const cache = new LRUCache({
  max: 500, // Maximum 500 cached items
  ttl: 60 * 1000, // 60 seconds TTL
});

// Validation schemas
const leaderboardQuerySchema = z.object({
  scope: z.enum(['school', 'global']).optional().default('global'),
  window: z
    .enum(['weekly', 'monthly', 'all-time'])
    .optional()
    .default('weekly'),
  format: z.enum(['json', 'csv']).optional().default('json'),
});

const schoolLeaderboardQuerySchema = z.object({
  window: z
    .enum(['weekly', 'monthly', 'all-time'])
    .optional()
    .default('weekly'),
  format: z.enum(['json', 'csv']).optional().default('json'),
});

// Helper functions
const getDateRange = window => {
  const now = new Date();

  switch (window) {
    case 'weekly': {
      // Get current ISO week start (Monday)
      const dayOfWeek = now.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - daysToMonday);
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(now);
      weekEnd.setHours(23, 59, 59, 999);

      return { start: weekStart, end: weekEnd };
    }
    case 'monthly': {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      monthStart.setHours(0, 0, 0, 0);
      const monthEnd = new Date(now);
      monthEnd.setHours(23, 59, 59, 999);
      return { start: monthStart, end: monthEnd };
    }
    case 'all-time':
    default:
      return null;
  }
};

const getPreviousDateRange = window => {
  const now = new Date();
  const currentDate = new Date(now);

  switch (window) {
    case 'weekly': {
      const dayOfWeek = currentDate.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const thisWeekStart = new Date(currentDate);
      thisWeekStart.setDate(currentDate.getDate() - daysToMonday);

      const prevWeekStart = new Date(thisWeekStart);
      prevWeekStart.setDate(thisWeekStart.getDate() - 7);
      prevWeekStart.setHours(0, 0, 0, 0);

      const prevWeekEnd = new Date(prevWeekStart);
      prevWeekEnd.setDate(prevWeekStart.getDate() + 6);
      prevWeekEnd.setHours(23, 59, 59, 999);

      return { start: prevWeekStart, end: prevWeekEnd };
    }
    case 'monthly': {
      const prevMonthStart = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
      );
      const prevMonthEnd = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        0,
        23,
        59,
        59,
        999
      );
      return { start: prevMonthStart, end: prevMonthEnd };
    }
    case 'all-time':
    default:
      return null;
  }
};

const buildUserAggregationPipeline = (dateRange, schoolId = null) => {
  const pipeline = [];

  // Match stage - filter by date range and school if specified
  const matchStage = {};
  if (dateRange) {
    matchStage.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end,
    };
  }
  pipeline.push({ $match: matchStage });

  // Group by user and sum points
  pipeline.push({
    $group: {
      _id: '$userId',
      totalPoints: { $sum: '$points' },
      transactionCount: { $sum: 1 },
    },
  });

  // Lookup user details
  pipeline.push({
    $lookup: {
      from: 'users',
      localField: '_id',
      foreignField: '_id',
      as: 'user',
    },
  });

  // Unwind user array
  pipeline.push({ $unwind: '$user' });

  // Filter by school if specified
  if (schoolId) {
    pipeline.push({
      $match: {
        'user.schoolId': schoolId,
      },
    });
  }

  // Lookup school details
  pipeline.push({
    $lookup: {
      from: 'schools',
      localField: 'user.schoolId',
      foreignField: '_id',
      as: 'school',
    },
  });

  // Project final structure
  pipeline.push({
    $project: {
      _id: 0,
      userId: '$_id',
      name: '$user.name',
      email: '$user.email',
      role: '$user.role',
      schoolId: '$user.schoolId',
      schoolName: {
        $cond: {
          if: { $gt: [{ $size: '$school' }, 0] },
          then: { $arrayElemAt: ['$school.name', 0] },
          else: null,
        },
      },
      totalPoints: 1,
      transactionCount: 1,
    },
  });

  // Sort by points descending
  pipeline.push({ $sort: { totalPoints: -1 } });

  return pipeline;
};

const buildSchoolAggregationPipeline = dateRange => {
  const pipeline = [];

  // Match stage - filter by date range
  const matchStage = {};
  if (dateRange) {
    matchStage.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end,
    };
  }
  pipeline.push({ $match: matchStage });

  // Lookup user details to get schoolId
  pipeline.push({
    $lookup: {
      from: 'users',
      localField: 'userId',
      foreignField: '_id',
      as: 'user',
    },
  });

  // Unwind user array
  pipeline.push({ $unwind: '$user' });

  // Filter out users without schools
  pipeline.push({
    $match: {
      'user.schoolId': { $ne: null },
    },
  });

  // Group by school and sum points
  pipeline.push({
    $group: {
      _id: '$user.schoolId',
      totalPoints: { $sum: '$points' },
      studentCount: { $addToSet: '$userId' },
      transactionCount: { $sum: 1 },
    },
  });

  // Convert studentCount to actual count
  pipeline.push({
    $addFields: {
      activeStudentCount: { $size: '$studentCount' },
    },
  });

  // Lookup school details
  pipeline.push({
    $lookup: {
      from: 'schools',
      localField: '_id',
      foreignField: '_id',
      as: 'school',
    },
  });

  // Unwind school array
  pipeline.push({ $unwind: '$school' });

  // Project final structure
  pipeline.push({
    $project: {
      _id: 0,
      schoolId: '$_id',
      schoolName: '$school.name',
      city: '$school.city',
      state: '$school.state',
      totalPoints: 1,
      activeStudentCount: 1,
      transactionCount: 1,
      averagePointsPerStudent: {
        $divide: ['$totalPoints', '$activeStudentCount'],
      },
    },
  });

  // Sort by total points descending
  pipeline.push({ $sort: { totalPoints: -1 } });

  return pipeline;
};

const addRanksToResults = results => {
  let currentRank = 1;
  let previousPoints = null;

  return results.map((item, index) => {
    // Handle ties - users with same points get same rank
    if (previousPoints !== null && item.totalPoints < previousPoints) {
      currentRank = index + 1;
    }

    previousPoints = item.totalPoints;

    return {
      ...item,
      rank: currentRank,
    };
  });
};

const getUserRankDiff = async (userId, window, schoolId = null) => {
  const currentRange = getDateRange(window);
  const previousRange = getPreviousDateRange(window);

  if (!previousRange) return null; // No previous period for all-time

  try {
    // Get current period rank
    const currentPipeline = buildUserAggregationPipeline(
      currentRange,
      schoolId
    );
    const currentResults = await EcoPointTransaction.aggregate(currentPipeline);
    const currentRankedResults = addRanksToResults(currentResults);
    const currentUserRank = currentRankedResults.find(
      u => u.userId.toString() === userId.toString()
    );

    // Get previous period rank
    const previousPipeline = buildUserAggregationPipeline(
      previousRange,
      schoolId
    );
    const previousResults =
      await EcoPointTransaction.aggregate(previousPipeline);
    const previousRankedResults = addRanksToResults(previousResults);
    const previousUserRank = previousRankedResults.find(
      u => u.userId.toString() === userId.toString()
    );

    if (!currentUserRank) return null;

    return {
      currentRank: currentUserRank.rank,
      previousRank: previousUserRank ? previousUserRank.rank : null,
      rankDiff: previousUserRank
        ? previousUserRank.rank - currentUserRank.rank
        : null,
    };
  } catch (error) {
    console.error('Error calculating rank diff:', error);
    return null;
  }
};

const formatAsCSV = (data, type) => {
  if (!data || data.length === 0) return '';

  if (type === 'users') {
    const headers = [
      'Rank',
      'Name',
      'Email',
      'School',
      'Total Points',
      'Transactions',
    ];
    const rows = data.map(user => [
      user.rank,
      user.name,
      user.email,
      user.schoolName || 'No School',
      user.totalPoints,
      user.transactionCount,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  } else if (type === 'schools') {
    const headers = [
      'Rank',
      'School Name',
      'City',
      'State',
      'Total Points',
      'Active Students',
      'Avg Points/Student',
      'Transactions',
    ];
    const rows = data.map(school => [
      school.rank,
      school.schoolName,
      school.city,
      school.state,
      school.totalPoints,
      school.activeStudentCount,
      Math.round(school.averagePointsPerStudent * 100) / 100,
      school.transactionCount,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  return '';
};

// GET /api/v1/leaderboards/users
router.get('/users', protect, async (req, res, next) => {
  try {
    const query = leaderboardQuerySchema.parse(req.query);
    const { scope, window, format } = query;

    // Determine school filter
    const schoolId = scope === 'school' ? req.user.schoolId : null;

    // Generate cache key
    const cacheKey = `leaderboard:users:${scope}:${window}:${schoolId || 'global'}`;

    // Check cache first
    let results = cache.get(cacheKey);

    if (!results) {
      // Build aggregation pipeline
      const dateRange = getDateRange(window);
      const pipeline = buildUserAggregationPipeline(dateRange, schoolId);

      // Execute aggregation
      const aggregationResults = await EcoPointTransaction.aggregate(pipeline);

      // Add ranks
      results = addRanksToResults(aggregationResults);

      // Cache results
      cache.set(cacheKey, results);
    }

    // Get user's rank difference if authenticated
    let userRankInfo = null;
    if (req.user && window !== 'all-time') {
      userRankInfo = await getUserRankDiff(req.user._id, window, schoolId);
    }

    // Handle CSV export
    if (format === 'csv') {
      // Check if user is teacher for CSV export
      if (!['teacher', 'admin'].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'CSV export is only available for teachers and admins',
        });
      }

      const csv = formatAsCSV(results, 'users');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="user-leaderboard-${scope}-${window}.csv"`
      );
      return res.send(csv);
    }

    // Return JSON response
    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          scope,
          window,
          total: results.length,
          generatedAt: new Date().toISOString(),
          userRankInfo,
        },
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: error.errors,
      });
    }
    next(error);
  }
});

// GET /api/v1/leaderboards/schools
router.get('/schools', protect, async (req, res, next) => {
  try {
    const query = schoolLeaderboardQuerySchema.parse(req.query);
    const { window, format } = query;

    // Generate cache key
    const cacheKey = `leaderboard:schools:${window}`;

    // Check cache first
    let results = cache.get(cacheKey);

    if (!results) {
      // Build aggregation pipeline
      const dateRange = getDateRange(window);
      const pipeline = buildSchoolAggregationPipeline(dateRange);

      // Execute aggregation
      const aggregationResults = await EcoPointTransaction.aggregate(pipeline);

      // Add ranks
      results = addRanksToResults(aggregationResults);

      // Cache results
      cache.set(cacheKey, results);
    }

    // Find user's school rank
    let userSchoolRank = null;
    if (req.user && req.user.schoolId) {
      const userSchoolIndex = results.findIndex(
        school => school.schoolId.toString() === req.user.schoolId.toString()
      );
      if (userSchoolIndex !== -1) {
        userSchoolRank = results[userSchoolIndex];
      }
    }

    // Handle CSV export
    if (format === 'csv') {
      // Check if user is teacher for CSV export
      if (!['teacher', 'admin'].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'CSV export is only available for teachers and admins',
        });
      }

      const csv = formatAsCSV(results, 'schools');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="school-leaderboard-${window}.csv"`
      );
      return res.send(csv);
    }

    // Return JSON response
    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          window,
          total: results.length,
          generatedAt: new Date().toISOString(),
          userSchoolRank,
        },
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: error.errors,
      });
    }
    next(error);
  }
});

// GET /api/v1/leaderboards/xp - XP/Level leaderboard
router.get('/xp', protect, async (req, res, next) => {
  try {
    const { scope = 'global', limit = 50 } = req.query;
    const schoolId = scope === 'school' ? req.user.schoolId : null;

    const cacheKey = `leaderboard:xp:${scope}:${schoolId || 'global'}:${limit}`;
    let results = cache.get(cacheKey);

    if (!results) {
      results = await User.getXPLeaderboard(parseInt(limit));

      // Filter by school if needed
      if (schoolId) {
        results = results.filter(
          user =>
            user.schoolId && user.schoolId.toString() === schoolId.toString()
        );
      }

      // Add ranks
      results = addRanksToResults(
        results.map(user => ({
          ...user.toObject(),
          totalPoints: user.xp, // Use XP as "points" for ranking
        }))
      );

      cache.set(cacheKey, results);
    }

    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          type: 'xp',
          scope,
          total: results.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/leaderboards/streaks - Streak leaderboard
router.get('/streaks', protect, async (req, res, next) => {
  try {
    const { scope = 'global', limit = 50 } = req.query;
    const schoolId = scope === 'school' ? req.user.schoolId : null;

    const cacheKey = `leaderboard:streaks:${scope}:${schoolId || 'global'}:${limit}`;
    let results = cache.get(cacheKey);

    if (!results) {
      results = await User.getStreakLeaderboard(parseInt(limit));

      // Filter by school if needed
      if (schoolId) {
        results = results.filter(
          user =>
            user.schoolId && user.schoolId.toString() === schoolId.toString()
        );
      }

      // Add ranks based on current streak
      results = addRanksToResults(
        results.map(user => ({
          ...user.toObject(),
          totalPoints: user.currentStreak, // Use streak as "points" for ranking
        }))
      );

      cache.set(cacheKey, results);
    }

    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          type: 'streaks',
          scope,
          total: results.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/leaderboards/activity - Weekly activity leaderboard
router.get('/activity', protect, async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;

    const cacheKey = `leaderboard:activity:weekly:${limit}`;
    let results = cache.get(cacheKey);

    if (!results) {
      results = await TaskProgress.getWeeklyActivity();

      // Limit results
      results = results.slice(0, parseInt(limit));

      // Add ranks based on activity score
      results = addRanksToResults(
        results.map(activity => ({
          ...activity,
          totalPoints: activity.activityScore,
        }))
      );

      cache.set(cacheKey, results);
    }

    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          type: 'activity',
          window: 'weekly',
          total: results.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/leaderboards/approved - Approved submissions leaderboard
router.get('/approved', protect, async (req, res, next) => {
  try {
    const { timeframe = 'all-time', limit = 50 } = req.query;

    const cacheKey = `leaderboard:approved:${timeframe}:${limit}`;
    let results = cache.get(cacheKey);

    if (!results) {
      results = await TaskProgress.getApprovedSubmissionsLeaderboard(
        parseInt(limit),
        timeframe
      );

      // Add ranks based on approved count
      results = addRanksToResults(
        results.map(activity => ({
          ...activity,
          totalPoints: activity.approvedCount,
        }))
      );

      cache.set(cacheKey, results);
    }

    res.json({
      success: true,
      data: {
        leaderboard: results,
        metadata: {
          type: 'approved-submissions',
          timeframe,
          total: results.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/leaderboards/cache/clear - Admin only endpoint to clear cache
router.delete('/cache/clear', protect, authorize('admin'), async (req, res) => {
  try {
    cache.clear();
    res.json({
      success: true,
      message: 'Leaderboard cache cleared successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to clear cache',
      error: error.message,
    });
  }
});

module.exports = router;
