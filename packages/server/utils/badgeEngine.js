const { Badge } = require('../models/Badge');
const { EcoPointTransaction } = require('../models/EcoPointTransaction');
const { Submission } = require('../models/Submission');

/**
 * Badge Rules Engine
 * Checks and awards badges based on user achievements
 */
class BadgeEngine {
  /**
   * Check and award badges for a user after a submission is approved
   * @param {string} userId - The user ID
   * @param {Object} submission - The approved submission
   * @returns {Array} Array of newly awarded badges
   */
  static async checkAndAwardBadges(userId, submission) {
    const newlyAwarded = [];

    try {
      // Get all available badges
      const badges = await Badge.find({});

      // Get user's current stats
      const userStats = await this.getUserStats(userId);

      // Check each badge criteria
      for (const badge of badges) {
        const isEligible = await this.checkBadgeEligibility(
          badge,
          userStats,
          userId
        );

        if (isEligible) {
          // Check if user already has this badge
          const existingAward = await this.hasUserBadge(userId, badge.code);

          if (!existingAward) {
            // Award the badge
            await this.awardBadge(userId, badge);
            newlyAwarded.push(badge);
          }
        }
      }

      return newlyAwarded;
    } catch (error) {
      console.error('Error in badge engine:', error);
      return [];
    }
  }

  /**
   * Get user's current statistics for badge checking
   * @param {string} userId - The user ID
   * @returns {Object} User statistics
   */
  static async getUserStats(userId) {
    // Get total points
    const pointTransactions = await EcoPointTransaction.find({ userId });
    const totalPoints = pointTransactions.reduce(
      (sum, txn) => sum + txn.points,
      0
    );

    // Get approved submissions by category
    const approvedSubmissions = await Submission.find({
      userId,
      status: 'approved',
    }).populate({
      path: 'challengeId',
      populate: {
        path: 'templateId',
        model: 'ChallengeTemplate',
      },
    });

    // Group submissions by category and date
    const categoryStats = {};
    const submissionsByDate = {};

    for (const submission of approvedSubmissions) {
      const template = submission.challengeId?.templateId;
      if (template) {
        const category = template.category;
        const date = submission.createdAt.toDateString();

        // Category counts
        if (!categoryStats[category]) {
          categoryStats[category] = 0;
        }
        categoryStats[category]++;

        // Submissions by date for streak calculation
        if (!submissionsByDate[date]) {
          submissionsByDate[date] = {};
        }
        if (!submissionsByDate[date][category]) {
          submissionsByDate[date][category] = 0;
        }
        submissionsByDate[date][category]++;
      }
    }

    return {
      totalPoints,
      categoryStats,
      submissionsByDate,
      approvedSubmissions: approvedSubmissions.length,
    };
  }

  /**
   * Check if user meets badge criteria
   * @param {Object} badge - The badge to check
   * @param {Object} userStats - User's current statistics
   * @param {string} userId - The user ID
   * @returns {boolean} Whether user is eligible for the badge
   */
  static async checkBadgeEligibility(badge, userStats, userId) {
    const { criteria } = badge;

    // Check threshold points criteria
    if (criteria.thresholdPoints) {
      if (userStats.totalPoints < criteria.thresholdPoints) {
        return false;
      }
    }

    // Check category streak criteria
    if (
      criteria.categoryStreak &&
      criteria.categoryStreak.category &&
      criteria.categoryStreak.days
    ) {
      const streak = await this.calculateCategoryStreak(
        userId,
        criteria.categoryStreak.category,
        criteria.categoryStreak.days
      );
      if (streak < criteria.categoryStreak.days) {
        return false;
      }
    }

    return true;
  }

  /**
   * Calculate consecutive days streak for a category
   * @param {string} userId - The user ID
   * @param {string} category - The category to check
   * @param {number} requiredDays - Required consecutive days
   * @returns {number} Current streak length
   */
  static async calculateCategoryStreak(userId, category, requiredDays) {
    const submissions = await Submission.find({
      userId,
      status: 'approved',
      createdAt: {
        $gte: new Date(Date.now() - (requiredDays + 5) * 24 * 60 * 60 * 1000), // Look back a bit more than required
      },
    })
      .populate({
        path: 'challengeId',
        populate: {
          path: 'templateId',
          model: 'ChallengeTemplate',
        },
      })
      .sort({ createdAt: -1 });

    // Group by date and check for consecutive days
    const dateMap = new Map();

    for (const submission of submissions) {
      const template = submission.challengeId?.templateId;
      if (template && template.category === category) {
        const dateKey = submission.createdAt.toDateString();
        if (!dateMap.has(dateKey)) {
          dateMap.set(dateKey, true);
        }
      }
    }

    // Calculate consecutive streak from today backwards
    let streak = 0;
    const today = new Date();

    for (let i = 0; i < requiredDays; i++) {
      const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = checkDate.toDateString();

      if (dateMap.has(dateKey)) {
        streak++;
      } else {
        break; // Streak broken
      }
    }

    return streak;
  }

  /**
   * Check if user already has a badge
   * @param {string} userId - The user ID
   * @param {string} badgeCode - The badge code
   * @returns {boolean} Whether user has the badge
   */
  static async hasUserBadge(userId, badgeCode) {
    const transaction = await EcoPointTransaction.findOne({
      userId,
      source: 'bonus',
      'meta.badgeCode': badgeCode,
    });
    return !!transaction;
  }

  /**
   * Award a badge to a user
   * @param {string} userId - The user ID
   * @param {Object} badge - The badge to award
   */
  static async awardBadge(userId, badge) {
    // Create a bonus point transaction to record the badge award
    await EcoPointTransaction.create({
      userId,
      source: 'bonus',
      points: 0, // Badges don't give points, just recognition
      meta: {
        type: 'badge_awarded',
        badgeCode: badge.code,
        badgeName: badge.name,
        awardedAt: new Date(),
      },
    });

    console.log(`Badge "${badge.name}" awarded to user ${userId}`);
  }

  /**
   * Get all badges earned by a user
   * @param {string} userId - The user ID
   * @returns {Array} Array of earned badges
   */
  static async getUserBadges(userId) {
    const badgeTransactions = await EcoPointTransaction.find({
      userId,
      source: 'bonus',
      'meta.type': 'badge_awarded',
    }).sort({ createdAt: -1 });

    const badgeCodes = badgeTransactions.map(txn => txn.meta.badgeCode);
    const badges = await Badge.find({ code: { $in: badgeCodes } });

    // Add earned date to each badge
    return badges.map(badge => {
      const transaction = badgeTransactions.find(
        txn => txn.meta.badgeCode === badge.code
      );
      return {
        ...badge.toObject(),
        earnedAt: transaction.createdAt,
      };
    });
  }

  /**
   * Initialize default badges in the database
   */
  static async initializeDefaultBadges() {
    const defaultBadges = [
      {
        code: 'ECO_WARRIOR_100',
        name: 'Eco Warrior',
        description: 'Earned 100 eco points through environmental actions',
        criteria: { thresholdPoints: 100 },
        icon: '🌟',
      },
      {
        code: 'ECO_CHAMPION_500',
        name: 'Eco Champion',
        description: 'Earned 500 eco points - a true environmental champion!',
        criteria: { thresholdPoints: 500 },
        icon: '🏆',
      },
      {
        code: 'WASTE_WARRIOR_7',
        name: 'Waste Warrior',
        description:
          'Completed waste management challenges for 7 consecutive days',
        criteria: {
          categoryStreak: {
            category: 'waste',
            days: 7,
          },
        },
        icon: '♻️',
      },
      {
        code: 'WATER_GUARDIAN_7',
        name: 'Water Guardian',
        description:
          'Completed water conservation challenges for 7 consecutive days',
        criteria: {
          categoryStreak: {
            category: 'water',
            days: 7,
          },
        },
        icon: '💧',
      },
      {
        code: 'ENERGY_SAVER_7',
        name: 'Energy Saver',
        description:
          'Completed energy conservation challenges for 7 consecutive days',
        criteria: {
          categoryStreak: {
            category: 'energy',
            days: 7,
          },
        },
        icon: '⚡',
      },
      {
        code: 'BIO_PROTECTOR_7',
        name: 'Biodiversity Protector',
        description: 'Completed biodiversity challenges for 7 consecutive days',
        criteria: {
          categoryStreak: {
            category: 'biodiversity',
            days: 7,
          },
        },
        icon: '🌿',
      },
    ];

    for (const badgeData of defaultBadges) {
      try {
        await Badge.findOneAndUpdate({ code: badgeData.code }, badgeData, {
          upsert: true,
          new: true,
        });
      } catch (error) {
        console.error(`Error creating badge ${badgeData.code}:`, error);
      }
    }

    console.log('Default badges initialized');
  }
}

module.exports = { BadgeEngine };


