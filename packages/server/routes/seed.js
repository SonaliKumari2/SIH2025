const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { ChallengeTemplate } = require('../models/ChallengeTemplate');
const { ChallengeInstance } = require('../models/ChallengeInstance');
const User = require('../models/User');
const { Task } = require('../models/Task');
const { seedRanks } = require('../scripts/seedRanks');
const { seedBadges } = require('../scripts/seedBadges');

const router = express.Router();

/**
 * @route POST /api/v1/seed/challenges
 * @desc Create sample challenge templates and instances for testing
 * @access Private (Admin only)
 */
router.post(
  '/challenges',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const userId = req.user._id;
      const schoolId = req.user.schoolId;

      // Sample challenge templates
      const sampleTemplates = [
        {
          title: 'Plastic Bottle Collection Drive',
          description:
            'Organize a plastic bottle collection drive in your neighborhood. Collect at least 50 plastic bottles and ensure they are sent for recycling. Take photos of the collection process and the final count.',
          category: 'waste',
          points: 100,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
        {
          title: 'Water Conservation Audit',
          description:
            'Conduct a water usage audit in your home or school. Identify 3 areas where water can be saved and implement water-saving measures. Document your findings and the changes made.',
          category: 'water',
          points: 75,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
        {
          title: 'Energy Saving Challenge',
          description:
            'Reduce your household energy consumption by 15% over a week. Track your daily energy usage and implement energy-saving practices. Submit your before and after energy bills.',
          category: 'energy',
          points: 120,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
        {
          title: 'Native Plant Garden',
          description:
            'Create a small native plant garden in your school or home. Plant at least 5 native species and maintain them for a month. Document the growth process with photos.',
          category: 'biodiversity',
          points: 150,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
        {
          title: 'Composting Initiative',
          description:
            'Start a composting system for organic waste. Maintain it for 3 weeks and document the process. Show the before and after state of your organic waste.',
          category: 'waste',
          points: 90,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
        {
          title: 'Rainwater Harvesting Setup',
          description:
            'Set up a simple rainwater harvesting system at your home or school. Document the setup process and measure the water collected over a week.',
          category: 'water',
          points: 200,
          requiresProof: true,
          createdBy: userId,
          schoolId: schoolId,
        },
      ];

      // Create templates
      const createdTemplates = [];
      for (const templateData of sampleTemplates) {
        const template = await ChallengeTemplate.create(templateData);
        createdTemplates.push(template);
      }

      // Create challenge instances for each template
      const createdInstances = [];
      const now = new Date();
      const startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 1 week ago
      const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      for (const template of createdTemplates) {
        const instance = await ChallengeInstance.create({
          templateId: template._id,
          schoolId: schoolId,
          createdBy: userId,
          startAt: startDate,
          endAt: endDate,
          visibility: 'school',
          maxSubmissionsPerUser: 3,
        });
        createdInstances.push(instance);
      }

      res.json({
        success: true,
        message: 'Sample challenges created successfully',
        data: {
          templates: createdTemplates.length,
          instances: createdInstances.length,
          templateIds: createdTemplates.map(t => t._id),
          instanceIds: createdInstances.map(i => i._id),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/seed/tasks
 * @desc Create sample tasks for testing
 * @access Private (Teacher/Admin)
 */
router.post(
  '/tasks',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const userId = req.user._id;

      const sampleTasks = [
        {
          title: 'Weekly Recycling Report',
          description:
            'Submit a weekly report on the recycling activities in your household. Include photos of sorted waste and a brief description of what was recycled.',
          points: 50,
          assignedBy: userId,
        },
        {
          title: 'Environmental Impact Assessment',
          description:
            'Research and write a 500-word report on the environmental impact of plastic pollution in your local area. Include at least 3 credible sources.',
          points: 80,
          assignedBy: userId,
        },
        {
          title: 'Green Transportation Week',
          description:
            'Use eco-friendly transportation (walking, cycling, public transport) for one week. Keep a daily log of your transportation choices and their environmental benefits.',
          points: 100,
          assignedBy: userId,
        },
        {
          title: 'Water Quality Testing',
          description:
            'Test the water quality in your local area using simple test kits or by visiting a local water testing facility. Document your findings and suggest improvements.',
          points: 120,
          assignedBy: userId,
        },
        {
          title: 'Biodiversity Survey',
          description:
            'Conduct a biodiversity survey of plants and animals in your school or local park. Create a list of at least 20 species with photos and brief descriptions.',
          points: 150,
          assignedBy: userId,
        },
      ];

      const createdTasks = [];
      for (const taskData of sampleTasks) {
        const task = await Task.create(taskData);
        createdTasks.push(task);
      }

      res.json({
        success: true,
        message: 'Sample tasks created successfully',
        data: {
          tasks: createdTasks.length,
          taskIds: createdTasks.map(t => t._id),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route DELETE /api/v1/seed/challenges
 * @desc Clear all challenge templates and instances (for testing)
 * @access Private (Admin only)
 */
router.delete(
  '/challenges',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const deletedInstances = await ChallengeInstance.deleteMany({});
      const deletedTemplates = await ChallengeTemplate.deleteMany({});

      res.json({
        success: true,
        message: 'All challenges cleared successfully',
        data: {
          templatesDeleted: deletedTemplates.deletedCount,
          instancesDeleted: deletedInstances.deletedCount,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route DELETE /api/v1/seed/tasks
 * @desc Clear all tasks (for testing)
 * @access Private (Teacher/Admin)
 */
router.delete(
  '/tasks',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const deletedTasks = await Task.deleteMany({});

      res.json({
        success: true,
        message: 'All tasks cleared successfully',
        data: {
          tasksDeleted: deletedTasks.deletedCount,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route POST /api/v1/seed/ranks
 * @desc Seed default rank tiers
 * @access Private (Admin only)
 */
router.post('/ranks', protect, authorize('admin'), async (req, res, next) => {
  try {
    await seedRanks();

    res.json({
      success: true,
      message: 'Ranks seeded successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/v1/seed/all
 * @desc Seed all default data (ranks, challenges, tasks)
 * @access Private (Admin only)
 */
router.post('/all', protect, authorize('admin'), async (req, res, next) => {
  try {
    // Seed ranks and badges first
    await seedRanks();
    await seedBadges();

    res.json({
      success: true,
      message:
        'All seed data created successfully. Use individual endpoints to seed challenges and tasks.',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/v1/seed/badges
 * @desc Seed default badges
 * @access Private (Admin only)
 */
router.post('/badges', protect, authorize('admin'), async (req, res, next) => {
  try {
    await seedBadges();

    res.json({
      success: true,
      message: 'Badges seeded successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
