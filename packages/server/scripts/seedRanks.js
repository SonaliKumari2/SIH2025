const mongoose = require('mongoose');
const Rank = require('../models/Rank');

const defaultRanks = [
  {
    code: 'seedling',
    name: 'Seedling',
    description:
      'Every great forest starts with a single seed. Begin your environmental journey!',
    minXP: 0,
    maxXP: 99,
    icon: '🌱',
    order: 1,
  },
  {
    code: 'sapling',
    name: 'Sapling',
    description:
      "Growing strong! You're developing your environmental awareness and taking action.",
    minXP: 100,
    maxXP: 499,
    icon: '🌿',
    order: 2,
  },
  {
    code: 'tree',
    name: 'Tree',
    description:
      'Standing tall with solid environmental knowledge and consistent eco-actions.',
    minXP: 500,
    maxXP: 999,
    icon: '🌳',
    order: 3,
  },
  {
    code: 'guardian',
    name: 'Forest Guardian',
    description:
      'Protecting and nurturing the environment with dedication and expertise.',
    minXP: 1000,
    maxXP: 1999,
    icon: '🛡️',
    order: 4,
  },
  {
    code: 'warrior',
    name: 'Eco Warrior',
    description:
      'Fighting for the planet with passion and inspiring others to join the cause.',
    minXP: 2000,
    maxXP: 4999,
    icon: '⚔️',
    order: 5,
  },
  {
    code: 'protector',
    name: 'Planet Protector',
    description:
      'The ultimate environmental champion, leading the way to a sustainable future.',
    minXP: 5000,
    maxXP: null, // Infinite max
    icon: '🌍',
    order: 6,
  },
];

async function seedRanks() {
  try {
    console.log('🌱 Seeding ranks...');

    // Check if ranks already exist
    const existingRanks = await Rank.countDocuments();

    if (existingRanks > 0) {
      console.log(`✅ Ranks already seeded (${existingRanks} ranks found)`);
      return;
    }

    // Create ranks
    const createdRanks = await Rank.insertMany(defaultRanks);
    console.log(`✅ Successfully seeded ${createdRanks.length} ranks:`);

    createdRanks.forEach(rank => {
      const maxXPText = rank.maxXP ? `${rank.maxXP}` : '∞';
      console.log(
        `   ${rank.icon} ${rank.name} (${rank.minXP}-${maxXPText} XP)`
      );
    });
  } catch (error) {
    console.error('❌ Error seeding ranks:', error);
    throw error;
  }
}

// Export for use in other seed scripts
module.exports = { seedRanks, defaultRanks };

// Allow running this script directly
if (require.main === module) {
  // Connect to MongoDB if not already connected
  if (mongoose.connection.readyState === 0) {
    require('dotenv').config();
    mongoose
      .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecoquest')
      .then(() => {
        console.log('📊 Connected to MongoDB');
        return seedRanks();
      })
      .then(() => {
        console.log('🎉 Rank seeding completed');
        process.exit(0);
      })
      .catch(error => {
        console.error('💥 Seeding failed:', error);
        process.exit(1);
      });
  } else {
    seedRanks()
      .then(() => console.log('🎉 Rank seeding completed'))
      .catch(error => console.error('💥 Seeding failed:', error));
  }
}
