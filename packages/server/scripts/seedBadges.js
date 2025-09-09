const mongoose = require('mongoose');
const Badge = require('../models/Badge');

const defaultBadges = [
  // XP Milestone Badges
  {
    title: 'First Steps',
    description:
      "Welcome to your environmental journey! You've taken your first steps towards making a difference.",
    icon: '👶',
    unlockCriteria: 'Complete your first task',
    criteriaType: 'task_completion',
    criteriaValue: 1,
    category: 'milestone',
    order: 1,
    rarity: 'common',
  },
  {
    title: 'Eco Starter',
    description:
      "You're building momentum! Keep up the great work on your environmental actions.",
    icon: '🌱',
    unlockCriteria: 'Earn 100 XP',
    criteriaType: 'xp_threshold',
    criteriaValue: 100,
    category: 'milestone',
    order: 2,
    rarity: 'common',
  },
  {
    title: 'Halfway Hero',
    description:
      "You're making significant progress! Your dedication to the environment is showing.",
    icon: '⭐',
    unlockCriteria: 'Earn 500 XP',
    criteriaType: 'xp_threshold',
    criteriaValue: 500,
    category: 'milestone',
    order: 3,
    rarity: 'rare',
  },
  {
    title: 'Legendary Learner',
    description:
      "Incredible achievement! You've become a true environmental champion.",
    icon: '🏆',
    unlockCriteria: 'Earn 1000 XP',
    criteriaType: 'xp_threshold',
    criteriaValue: 1000,
    category: 'milestone',
    order: 4,
    rarity: 'epic',
  },
  {
    title: 'Planet Guardian',
    description:
      "Ultimate dedication! You're leading the way to a sustainable future.",
    icon: '🌍',
    unlockCriteria: 'Earn 2500 XP',
    criteriaType: 'xp_threshold',
    criteriaValue: 2500,
    category: 'milestone',
    order: 5,
    rarity: 'legendary',
  },

  // Streak and Consistency Badges
  {
    title: 'Consistency Champ',
    description:
      "Amazing dedication! You've maintained your environmental efforts for 5 consecutive days.",
    icon: '🔥',
    unlockCriteria: 'Maintain a 5-day activity streak',
    criteriaType: 'streak_days',
    criteriaValue: 5,
    category: 'achievement',
    order: 6,
    rarity: 'rare',
  },
  {
    title: 'Streak Master',
    description:
      "Incredible consistency! A whole week of environmental action - you're unstoppable!",
    icon: '⚡',
    unlockCriteria: 'Maintain a 7-day activity streak',
    criteriaType: 'streak_days',
    criteriaValue: 7,
    category: 'achievement',
    order: 7,
    rarity: 'epic',
  },
  {
    title: 'Marathon Eco-Warrior',
    description:
      'Legendary persistence! 30 days of continuous environmental action.',
    icon: '🏃‍♂️',
    unlockCriteria: 'Maintain a 30-day activity streak',
    criteriaType: 'streak_days',
    criteriaValue: 30,
    category: 'achievement',
    order: 8,
    rarity: 'legendary',
  },

  // Task and Submission Badges
  {
    title: 'Task Tackler',
    description:
      "You're getting things done! Five completed tasks show your commitment to action.",
    icon: '✅',
    unlockCriteria: 'Complete 5 tasks',
    criteriaType: 'task_completion',
    criteriaValue: 5,
    category: 'achievement',
    order: 9,
    rarity: 'common',
  },
  {
    title: 'Submission Superstar',
    description:
      'Quality work recognized! Your excellent submissions are making a real impact.',
    icon: '🌟',
    unlockCriteria: 'Have 3 submissions marked as outstanding',
    criteriaType: 'outstanding_count',
    criteriaValue: 3,
    category: 'achievement',
    order: 10,
    rarity: 'rare',
  },
  {
    title: 'Perfectionist',
    description:
      'Excellence in action! Five outstanding submissions demonstrate your commitment to quality.',
    icon: '💎',
    unlockCriteria: 'Have 5 submissions marked as outstanding',
    criteriaType: 'outstanding_count',
    criteriaValue: 5,
    category: 'achievement',
    order: 11,
    rarity: 'epic',
  },

  // Rank Achievement Badges
  {
    title: 'Growing Strong',
    description:
      "You've grown from a seedling into a sapling! Your environmental knowledge is flourishing.",
    icon: '🌿',
    unlockCriteria: 'Reach Sapling rank',
    criteriaType: 'rank_achievement',
    criteriaValue: 'sapling',
    category: 'milestone',
    order: 12,
    rarity: 'common',
  },
  {
    title: 'Standing Tall',
    description:
      'Like a mighty tree, you stand tall with your environmental achievements!',
    icon: '🌳',
    unlockCriteria: 'Reach Tree rank',
    criteriaType: 'rank_achievement',
    criteriaValue: 'tree',
    category: 'milestone',
    order: 13,
    rarity: 'rare',
  },
  {
    title: 'Forest Protector',
    description:
      "You've become a true guardian of the environment! Your dedication inspires others.",
    icon: '🛡️',
    unlockCriteria: 'Reach Forest Guardian rank',
    criteriaType: 'rank_achievement',
    criteriaValue: 'guardian',
    category: 'milestone',
    order: 14,
    rarity: 'epic',
  },

  // Special Achievement Badges
  {
    title: 'Speed Demon',
    description:
      'Lightning fast! You completed a task in record time while maintaining quality.',
    icon: '💨',
    unlockCriteria: 'Complete a task within 2 hours of starting',
    criteriaType: 'manual', // This would be awarded by the system when checking completion times
    criteriaValue: { type: 'fast_completion', hours: 2 },
    category: 'special',
    order: 15,
    rarity: 'rare',
  },
  {
    title: 'Early Bird',
    description:
      "The early bird catches the worm! You're among the first to tackle new environmental challenges.",
    icon: '🐦',
    unlockCriteria: 'Be among the first 10 to complete a newly posted task',
    criteriaType: 'manual',
    criteriaValue: { type: 'early_adopter', position: 10 },
    category: 'special',
    order: 16,
    rarity: 'rare',
  },
  {
    title: 'Team Player',
    description:
      'Collaboration champion! You excel at working with others on environmental projects.',
    icon: '🤝',
    unlockCriteria: 'Participate in 3 collaborative tasks',
    criteriaType: 'manual',
    criteriaValue: { type: 'collaboration', count: 3 },
    category: 'special',
    order: 17,
    rarity: 'epic',
  },
];

async function seedBadges() {
  try {
    console.log('🏅 Seeding badges...');

    // Check if badges already exist
    const existingBadges = await Badge.countDocuments();

    if (existingBadges > 0) {
      console.log(`✅ Badges already seeded (${existingBadges} badges found)`);
      return;
    }

    // Create badges
    const createdBadges = await Badge.insertMany(defaultBadges);
    console.log(`✅ Successfully seeded ${createdBadges.length} badges:`);

    // Group badges by category for better display
    const categorizedBadges = createdBadges.reduce((acc, badge) => {
      if (!acc[badge.category]) {
        acc[badge.category] = [];
      }
      acc[badge.category].push(badge);
      return acc;
    }, {});

    Object.entries(categorizedBadges).forEach(([category, badges]) => {
      console.log(`\n📂 ${category.toUpperCase()} BADGES:`);
      badges.forEach(badge => {
        const rarityEmoji = {
          common: '⚪',
          rare: '🔵',
          epic: '🟣',
          legendary: '🟡',
        };
        console.log(
          `   ${rarityEmoji[badge.rarity]} ${badge.icon} ${badge.title} - ${badge.unlockCriteria}`
        );
      });
    });
  } catch (error) {
    console.error('❌ Error seeding badges:', error);
    throw error;
  }
}

// Export for use in other seed scripts
module.exports = { seedBadges, defaultBadges };

// Allow running this script directly
if (require.main === module) {
  // Connect to MongoDB if not already connected
  if (mongoose.connection.readyState === 0) {
    require('dotenv').config();
    mongoose
      .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecoquest')
      .then(() => {
        console.log('📊 Connected to MongoDB');
        return seedBadges();
      })
      .then(() => {
        console.log('🎉 Badge seeding completed');
        process.exit(0);
      })
      .catch(error => {
        console.error('💥 Seeding failed:', error);
        process.exit(1);
      });
  } else {
    seedBadges()
      .then(() => console.log('🎉 Badge seeding completed'))
      .catch(error => console.error('💥 Seeding failed:', error));
  }
}
