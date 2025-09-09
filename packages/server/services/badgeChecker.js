const mongoose = require('mongoose');
const Badge = require('../models/Badge');
const StudentBadge = require('../models/StudentBadge');
const User = require('../models/User');
const TaskProgress = require('../models/TaskProgress');

/**
 * Badge checking and awarding service
 */
class BadgeChecker {
  /**
   * Check and award badges for a specific student
   * @param {string} studentId - Student's user ID
   * @param {Object} context - Context about the action that triggered the check
   * @param {Object} sessionOpt - Optional Mongoose session for transactions
   * @returns {Promise<Array>} Array of newly awarded badges
   */
  static async checkAndAwardBadges(studentId, context = {}, sessionOpt = null) {
    try {
      if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
        throw new Error('Valid studentId is required');
      }

      let session = sessionOpt;
      let shouldCommit = false;

      // Create session if not provided
      if (!session) {
        session = await mongoose.startSession();
        session.startTransaction();
        shouldCommit = true;
      }

      const newlyAwardedBadges = [];

      try {
        // Get student data
        const student = await User.findById(studentId).session(session);
        if (!student) {
          throw new Error('Student not found');
        }

        // Get all active badges
        const allBadges = await Badge.getActiveBadgesOrdered().session(session);

        // Get student's existing badges
        const existingBadgeIds = await StudentBadge.find({ studentId })
          .select('badgeId')
          .session(session)
          .then(badges => badges.map(b => b.badgeId.toString()));

        // Check each badge criteria
        for (const badge of allBadges) {
          // Skip if student already has this badge
          if (existingBadgeIds.includes(badge._id.toString())) {
            continue;
          }

          const qualifies = await this.checkBadgeCriteria(
            badge,
            student,
            context,
            session
          );

          if (qualifies) {
            // Award the badge
            const studentBadge = await StudentBadge.create(
              [
                {
                  studentId,
                  badgeId: badge._id,
                  context: {
                    trigger: context.type || 'automatic',
                    ...context,
                    awardedAt: new Date(),
                  },
                },
              ],
              { session }
            );

            newlyAwardedBadges.push({
              badge,
              studentBadge: studentBadge[0],
            });

            console.log(
              `🏅 Awarded badge "${badge.title}" to student ${studentId}`
            );
          }
        }

        // Commit transaction if we created it
        if (shouldCommit) {
          await session.commitTransaction();
        }

        return newlyAwardedBadges;
      } catch (error) {
        // Rollback transaction if we created it
        if (shouldCommit && session) {
          await session.abortTransaction();
        }
        throw error;
      } finally {
        // End session if we created it
        if (shouldCommit && session) {
          session.endSession();
        }
      }
    } catch (error) {
      console.error('Error checking badges:', error);
      throw error;
    }
  }

  /**
   * Check if a student qualifies for a specific badge
   * @param {Object} badge - Badge object
   * @param {Object} student - Student/User object
   * @param {Object} context - Context about the triggering action
   * @param {Object} session - Mongoose session
   * @returns {Promise<boolean>} Whether the student qualifies
   */
  static async checkBadgeCriteria(badge, student, context, session) {
    try {
      switch (badge.criteriaType) {
        case 'xp_threshold':
          return student.xp >= badge.criteriaValue;

        case 'task_completion':
          const completedTasks = await TaskProgress.countDocuments({
            studentId: student._id,
            status: 'approved',
          }).session(session);
          return completedTasks >= badge.criteriaValue;

        case 'streak_days':
          // Check current streak
          return (student.currentStreak || 0) >= badge.criteriaValue;

        case 'rank_achievement':
          return student.rankCode === badge.criteriaValue;

        case 'outstanding_count':
          const outstandingCount = await TaskProgress.countDocuments({
            studentId: student._id,
            status: 'approved',
            isOutstanding: true,
          }).session(session);
          return outstandingCount >= badge.criteriaValue;

        case 'submission_count':
          const submissionCount = await TaskProgress.countDocuments({
            studentId: student._id,
            status: { $in: ['approved', 'ready-for-review', 'submitted'] },
          }).session(session);
          return submissionCount >= badge.criteriaValue;

        case 'manual':
          // Manual badges are awarded by specific logic in the calling context
          return this.checkManualBadgeCriteria(
            badge,
            student,
            context,
            session
          );

        default:
          console.warn(`Unknown badge criteria type: ${badge.criteriaType}`);
          return false;
      }
    } catch (error) {
      console.error(`Error checking criteria for badge ${badge.title}:`, error);
      return false;
    }
  }

  /**
   * Check manual badge criteria
   * @param {Object} badge - Badge object
   * @param {Object} student - Student object
   * @param {Object} context - Context object
   * @param {Object} session - Mongoose session
   * @returns {Promise<boolean>} Whether the student qualifies
   */
  static async checkManualBadgeCriteria(badge, student, context, session) {
    if (!badge.criteriaValue || typeof badge.criteriaValue !== 'object') {
      return false;
    }

    const criteria = badge.criteriaValue;

    switch (criteria.type) {
      case 'fast_completion':
        // Check if the current context indicates fast completion
        if (context.type === 'task_completion' && context.completionTimeHours) {
          return context.completionTimeHours <= criteria.hours;
        }
        return false;

      case 'early_adopter':
        // This would need to be checked when a task is completed
        // by looking at the order of completion
        if (context.type === 'task_completion' && context.completionOrder) {
          return context.completionOrder <= criteria.position;
        }
        return false;

      case 'collaboration':
        // Check for collaborative task participation
        const collaborativeTasks = await TaskProgress.countDocuments({
          studentId: student._id,
          status: 'approved',
          'meta.isCollaborative': true, // This would need to be added to tasks
        }).session(session);
        return collaborativeTasks >= criteria.count;

      default:
        return false;
    }
  }

  /**
   * Get all badges with unlock status for a student
   * @param {string} studentId - Student's user ID
   * @returns {Promise<Array>} Array of badges with isUnlocked property
   */
  static async getBadgesWithUnlockStatus(studentId) {
    try {
      // Get all active badges
      const allBadges = await Badge.getActiveBadgesOrdered();

      // Get student's unlocked badges
      const studentBadges = await StudentBadge.find({ studentId })
        .populate('badgeId')
        .sort({ unlockedAt: -1 });

      const unlockedBadgeIds = new Set(
        studentBadges.map(sb => sb.badgeId._id.toString())
      );

      // Create badge objects with unlock status
      const badgesWithStatus = allBadges.map(badge => {
        const isUnlocked = unlockedBadgeIds.has(badge._id.toString());
        const studentBadge = studentBadges.find(
          sb => sb.badgeId._id.toString() === badge._id.toString()
        );

        return {
          ...badge.toObject(),
          isUnlocked,
          unlockedAt: isUnlocked ? studentBadge.unlockedAt : null,
          context: isUnlocked ? studentBadge.context : null,
        };
      });

      return badgesWithStatus;
    } catch (error) {
      console.error('Error getting badges with unlock status:', error);
      throw error;
    }
  }

  /**
   * Get student's unlocked badges only
   * @param {string} studentId - Student's user ID
   * @returns {Promise<Array>} Array of unlocked badges
   */
  static async getStudentUnlockedBadges(studentId) {
    try {
      const studentBadges = await StudentBadge.find({ studentId })
        .populate('badgeId')
        .sort({ unlockedAt: -1 });

      return studentBadges.map(sb => ({
        ...sb.badgeId.toObject(),
        unlockedAt: sb.unlockedAt,
        context: sb.context,
      }));
    } catch (error) {
      console.error('Error getting student unlocked badges:', error);
      throw error;
    }
  }

  /**
   * Get badge statistics
   * @returns {Promise<Object>} Badge statistics
   */
  static async getBadgeStatistics() {
    try {
      const [totalBadges, totalUnlocks, badgeStats] = await Promise.all([
        Badge.countDocuments({ isActive: true }),
        StudentBadge.countDocuments(),
        StudentBadge.getBadgeStats(),
      ]);

      return {
        totalBadges,
        totalUnlocks,
        badgeStats,
        averageUnlocksPerBadge:
          totalBadges > 0 ? totalUnlocks / totalBadges : 0,
      };
    } catch (error) {
      console.error('Error getting badge statistics:', error);
      throw error;
    }
  }

  /**
   * Force check all badges for a student (useful for migration or debugging)
   * @param {string} studentId - Student's user ID
   * @returns {Promise<Array>} Array of newly awarded badges
   */
  static async forceCheckAllBadges(studentId) {
    try {
      // Get comprehensive context about the student
      const student = await User.findById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      const context = {
        type: 'force_check',
        xp: student.xp,
        level: student.level,
        rank: student.rankCode,
        currentStreak: student.currentStreak,
      };

      return await this.checkAndAwardBadges(studentId, context);
    } catch (error) {
      console.error('Error in force check all badges:', error);
      throw error;
    }
  }
}

module.exports = BadgeChecker;
