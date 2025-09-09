const Rank = require('../models/Rank');

/**
 * Calculate level from XP using the formula: level = floor(sqrt(XP / 100)) + 1
 * @param {number} xp - The XP amount
 * @returns {number} The calculated level
 */
function calculateLevel(xp) {
  if (typeof xp !== 'number' || xp < 0) {
    return 1;
  }

  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

/**
 * Calculate XP needed for a specific level
 * @param {number} level - The target level
 * @returns {number} The XP needed for that level
 */
function calculateXPForLevel(level) {
  if (typeof level !== 'number' || level < 1) {
    return 0;
  }

  return Math.pow(level - 1, 2) * 100;
}

/**
 * Calculate XP needed to reach the next level
 * @param {number} currentXP - Current XP amount
 * @returns {object} Object containing nextLevel and xpNeeded
 */
function getXPToNextLevel(currentXP) {
  const currentLevel = calculateLevel(currentXP);
  const nextLevel = currentLevel + 1;
  const xpForNextLevel = calculateXPForLevel(nextLevel);
  const xpNeeded = xpForNextLevel - currentXP;

  return {
    currentLevel,
    nextLevel,
    xpNeeded,
    xpForNextLevel,
    progressPercentage:
      ((currentXP - calculateXPForLevel(currentLevel)) /
        (xpForNextLevel - calculateXPForLevel(currentLevel))) *
      100,
  };
}

/**
 * Find the appropriate rank for a given XP amount
 * @param {Array} ranks - Array of rank objects sorted by minXP ascending
 * @param {number} xp - The XP amount
 * @returns {object|null} The matching rank object or null
 */
function getRankForXP(ranks, xp) {
  if (!Array.isArray(ranks) || ranks.length === 0) {
    return null;
  }

  if (typeof xp !== 'number' || xp < 0) {
    return ranks[0] || null;
  }

  // Find the last rank where minXP <= xp
  let matchingRank = null;

  for (const rank of ranks) {
    if (rank.minXP <= xp) {
      // Check if this rank has a maxXP and if xp exceeds it
      if (rank.maxXP === null || rank.maxXP === undefined || xp <= rank.maxXP) {
        matchingRank = rank;
      }
    } else {
      // Since ranks are sorted by minXP, we can break here
      break;
    }
  }

  return matchingRank || ranks[0] || null;
}

/**
 * Get rank information for a user's XP including progress to next rank
 * @param {number} userXP - User's current XP
 * @param {Array} ranks - Array of all ranks sorted by minXP
 * @returns {object} Rank information including current rank, next rank, and progress
 */
async function getUserRankInfo(userXP, ranks = null) {
  try {
    // If ranks not provided, fetch them
    if (!ranks) {
      ranks = await Rank.getActiveRanksOrdered();
    }

    const currentRank = getRankForXP(ranks, userXP);

    // Find next rank
    let nextRank = null;
    let xpToNextRank = 0;
    let progressPercentage = 0;

    if (currentRank) {
      // Find the next rank in the sequence
      const currentRankIndex = ranks.findIndex(
        r => r.code === currentRank.code
      );
      if (currentRankIndex >= 0 && currentRankIndex < ranks.length - 1) {
        nextRank = ranks[currentRankIndex + 1];
        xpToNextRank = nextRank.minXP - userXP;

        // Calculate progress within current rank
        const currentRankXPRange =
          (currentRank.maxXP || nextRank.minXP) - currentRank.minXP;
        const currentRankProgress = userXP - currentRank.minXP;
        progressPercentage =
          currentRankXPRange > 0
            ? (currentRankProgress / currentRankXPRange) * 100
            : 100;
      } else if (currentRankIndex === ranks.length - 1) {
        // User is at the highest rank
        progressPercentage = 100;
      }
    }

    return {
      currentRank,
      nextRank,
      xpToNextRank: Math.max(0, xpToNextRank),
      progressPercentage: Math.min(100, Math.max(0, progressPercentage)),
    };
  } catch (error) {
    console.error('Error getting user rank info:', error);
    return {
      currentRank: null,
      nextRank: null,
      xpToNextRank: 0,
      progressPercentage: 0,
    };
  }
}

/**
 * Calculate ranks with unlock status for a user
 * @param {number} userXP - User's current XP
 * @param {Array} ranks - Array of all ranks
 * @returns {Array} Ranks with isUnlocked property
 */
function getRanksWithUnlockStatus(userXP, ranks) {
  return ranks.map(rank => ({
    ...(rank.toObject ? rank.toObject() : rank),
    isUnlocked: userXP >= rank.minXP,
    xpToUnlock: userXP >= rank.minXP ? 0 : rank.minXP - userXP,
  }));
}

/**
 * XP reward amounts for different actions
 */
const XP_REWARDS = {
  TASK_START: 10,
  TASK_SUBMIT: 20,
  TASK_APPROVAL: 50,
  OUTSTANDING_BONUS: 30,
  PEER_VALIDATION: 5,
  PEER_VALIDATION_WEEKLY_CAP: 25,
  CHALLENGE_COMPLETION: 25,
  BADGE_UNLOCK: 15,
  STREAK_BONUS: 10, // Per day in streak
  FIRST_TIME_BONUS: 20, // First time completing certain actions
};

module.exports = {
  calculateLevel,
  calculateXPForLevel,
  getXPToNextLevel,
  getRankForXP,
  getUserRankInfo,
  getRanksWithUnlockStatus,
  XP_REWARDS,
};
