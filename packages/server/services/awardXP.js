const mongoose = require('mongoose');
const User = require('../models/User');
const Rank = require('../models/Rank');
const EcoPointTransaction = require('../models/EcoPointTransaction');
const { calculateLevel, getUserRankInfo } = require('../utils/xp');
const BadgeChecker = require('./badgeChecker');

/**
 * Award XP to a user atomically using transactions
 * @param {Object} options - Award XP options
 * @param {string} options.userId - User ID to award XP to
 * @param {number} options.xp - Amount of XP to award
 * @param {string} options.source - Source of XP (e.g., 'task_approval', 'submission', 'outstanding_bonus')
 * @param {Object} options.meta - Additional metadata for the transaction
 * @param {Object} options.sessionOpt - Optional Mongoose session for transaction
 * @returns {Promise<Object>} Updated user object and transaction details
 */
async function awardXP({ userId, xp, source, meta = {}, sessionOpt = null }) {
  // Validate inputs
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error('Valid userId is required');
  }

  if (typeof xp !== 'number' || xp <= 0) {
    throw new Error('XP must be a positive number');
  }

  if (!source || typeof source !== 'string') {
    throw new Error('Source is required and must be a string');
  }

  // Check for idempotency if actionId is provided
  if (meta.actionId) {
    const existingTransaction = await EcoPointTransaction.findOne({
      userId,
      'meta.actionId': meta.actionId,
    }).session(sessionOpt);

    if (existingTransaction) {
      console.log(
        `XP already awarded for action ${meta.actionId}, skipping duplicate award`
      );
      const user = await User.findById(userId).session(sessionOpt);
      return {
        user,
        transaction: existingTransaction,
        wasAlreadyAwarded: true,
        rankChanged: false,
        levelChanged: false,
        newBadges: [],
      };
    }
  }

  let session = sessionOpt;
  let shouldCommit = false;

  try {
    // Create session if not provided
    if (!session) {
      session = await mongoose.startSession();
      session.startTransaction();
      shouldCommit = true;
    }

    // Get user and ranks
    const [user, ranks] = await Promise.all([
      User.findById(userId).session(session),
      Rank.getActiveRanksOrdered().session(session),
    ]);

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate old values
    const oldXP = user.xp || 0;
    const oldLevel = user.level || 1;
    const oldRankCode = user.rankCode || 'seedling';

    // Calculate new values
    const newXP = oldXP + xp;
    const newLevel = calculateLevel(newXP);

    // Get new rank info
    const rankInfo = await getUserRankInfo(newXP, ranks);
    const newRankCode = rankInfo.currentRank?.code || 'seedling';

    // Check if rank or level changed
    const rankChanged = oldRankCode !== newRankCode;
    const levelChanged = oldLevel !== newLevel;

    // Update user
    user.xp = newXP;
    user.level = newLevel;
    user.rankCode = newRankCode;

    // Save user
    await user.save({ session });

    // Create XP transaction record
    const transactionData = {
      userId,
      source,
      points: xp, // Using points field for XP (reusing existing model)
      meta: {
        ...meta,
        oldXP,
        newXP,
        oldLevel,
        newLevel,
        oldRankCode,
        newRankCode,
        rankChanged,
        levelChanged,
        timestamp: new Date(),
      },
    };

    const transaction = await EcoPointTransaction.create([transactionData], {
      session,
    });

    // Award badges if applicable (check for XP, rank, and level badges)
    let newBadges = [];
    try {
      const badgeContext = {
        type: 'xp_award',
        source,
        xp: newXP,
        level: newLevel,
        rank: newRankCode,
        oldXP,
        oldLevel,
        oldRank: oldRankCode,
        rankChanged,
        levelChanged,
        ...meta,
      };

      newBadges = await BadgeChecker.checkAndAwardBadges(
        userId,
        badgeContext,
        session
      );
    } catch (badgeError) {
      console.error('Error awarding badges:', badgeError);
      // Don't fail the XP award if badge awarding fails
    }

    // Commit transaction if we created it
    if (shouldCommit) {
      await session.commitTransaction();
    }

    console.log(
      `✅ Awarded ${xp} XP to user ${userId}. ${oldXP} → ${newXP} XP, Level ${oldLevel} → ${newLevel}${rankChanged ? `, Rank ${oldRankCode} → ${newRankCode}` : ''}`
    );

    return {
      user: await User.findById(userId), // Return fresh user data
      transaction: transaction[0],
      wasAlreadyAwarded: false,
      rankChanged,
      levelChanged,
      newBadges,
      oldValues: { xp: oldXP, level: oldLevel, rankCode: oldRankCode },
      newValues: { xp: newXP, level: newLevel, rankCode: newRankCode },
    };
  } catch (error) {
    // Rollback transaction if we created it
    if (shouldCommit && session) {
      await session.abortTransaction();
    }

    console.error('Error awarding XP:', error);
    throw error;
  } finally {
    // End session if we created it
    if (shouldCommit && session) {
      session.endSession();
    }
  }
}

/**
 * Award XP for multiple actions in a single transaction
 * @param {string} userId - User ID to award XP to
 * @param {Array} awards - Array of award objects with { xp, source, meta }
 * @returns {Promise<Object>} Combined result of all awards
 */
async function awardMultipleXP(userId, awards) {
  if (!Array.isArray(awards) || awards.length === 0) {
    throw new Error('Awards must be a non-empty array');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let totalXP = 0;
    const transactions = [];
    const allNewBadges = [];
    let finalUser = null;
    let anyRankChanged = false;
    let anyLevelChanged = false;

    for (const award of awards) {
      const result = await awardXP({
        userId,
        xp: award.xp,
        source: award.source,
        meta: award.meta || {},
        sessionOpt: session,
      });

      totalXP += award.xp;
      transactions.push(result.transaction);
      allNewBadges.push(...result.newBadges);
      finalUser = result.user;
      anyRankChanged = anyRankChanged || result.rankChanged;
      anyLevelChanged = anyLevelChanged || result.levelChanged;
    }

    await session.commitTransaction();

    return {
      user: finalUser,
      transactions,
      totalXP,
      newBadges: allNewBadges,
      rankChanged: anyRankChanged,
      levelChanged: anyLevelChanged,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Get XP breakdown for different actions (for UI display)
 * @returns {Object} XP amounts for different actions
 */
function getXPBreakdown() {
  return {
    taskStart: 10,
    taskSubmit: 20,
    taskApproval: 50,
    outstandingBonus: 30,
    peerValidation: 5,
    peerValidationWeeklyCap: 25,
    challengeCompletion: 25,
    badgeUnlock: 15,
    streakBonus: 10,
    firstTimeBonus: 20,
  };
}

module.exports = {
  awardXP,
  awardMultipleXP,
  getXPBreakdown,
};
