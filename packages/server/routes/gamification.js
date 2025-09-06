const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { ChallengeTemplate } = require('../models/ChallengeTemplate');
const { ChallengeInstance } = require('../models/ChallengeInstance');
const { Submission } = require('../models/Submission');
const { EcoPointTransaction } = require('../models/EcoPointTransaction');
const { BadgeEngine } = require('../utils/badgeEngine');
const {
  createTemplateSchema,
  updateTemplateSchema,
  createInstanceSchema,
  submissionCreateSchema,
  reviewSubmissionSchema,
} = require('../validation/gamificationValidation');
const { z } = require('zod');

const router = express.Router();

// Helpers
const parse = (schema, data) => schema.parse(data);

// Templates (CRUD) - teacher/admin
router.post(
  '/challenges/templates',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const body = parse(createTemplateSchema, req.body);
      const template = await ChallengeTemplate.create({
        ...body,
        createdBy: req.user._id,
      });
      res.status(201).json({ success: true, template });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: err.errors,
        });
      next(err);
    }
  }
);

router.get(
  '/challenges/templates',
  protect,
  authorize('teacher', 'admin'),
  async (_req, res, next) => {
    try {
      const templates = await ChallengeTemplate.find().sort({ createdAt: -1 });
      res.json({ success: true, templates });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/challenges/templates/:id',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const body = parse(updateTemplateSchema, req.body);
      const updated = await ChallengeTemplate.findByIdAndUpdate(
        req.params.id,
        body,
        { new: true }
      );
      if (!updated)
        return res
          .status(404)
          .json({ success: false, message: 'Template not found' });
      res.json({ success: true, template: updated });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: err.errors,
        });
      next(err);
    }
  }
);

router.delete(
  '/challenges/templates/:id',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const deleted = await ChallengeTemplate.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res
          .status(404)
          .json({ success: false, message: 'Template not found' });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

// Instances - publish template to a school
router.post(
  '/challenges/instances',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const body = parse(createInstanceSchema, req.body);
      const instance = await ChallengeInstance.create({
        ...body,
        createdBy: req.user._id,
      });
      res.status(201).json({ success: true, instance });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: err.errors,
        });
      next(err);
    }
  }
);

// Review queue
router.get(
  '/submissions',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const { status = 'pending' } = req.query;
      const submissions = await Submission.find({ status })
        .sort({ createdAt: -1 })
        .populate('userId', 'name email')
        .populate('challengeId');
      res.json({ success: true, submissions });
    } catch (err) {
      next(err);
    }
  }
);

// Approve/Reject submission
router.patch(
  '/submissions/:id',
  protect,
  authorize('teacher', 'admin'),
  async (req, res, next) => {
    try {
      const body = parse(reviewSubmissionSchema, req.body);
      const submission = await Submission.findById(req.params.id).populate({
        path: 'challengeId',
        populate: { path: 'templateId', model: 'ChallengeTemplate' },
      });
      if (!submission)
        return res
          .status(404)
          .json({ success: false, message: 'Submission not found' });

      submission.status = body.status;
      submission.teacherNote = body.teacherNote || null;
      await submission.save();

      let awarded = null;
      let newBadges = [];
      if (body.status === 'approved') {
        const template = submission.challengeId?.templateId;
        const points = template?.points || 0;
        if (points > 0) {
          awarded = await EcoPointTransaction.create({
            userId: submission.userId,
            source: 'submission',
            points,
            meta: {
              submissionId: submission._id,
              challengeId: submission.challengeId?._id,
              templateId: template?._id,
            },
          });
        }

        // Check and award badges
        newBadges = await BadgeEngine.checkAndAwardBadges(
          submission.userId,
          submission
        );
      }

      res.json({ success: true, submission, awarded, newBadges });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: err.errors,
        });
      next(err);
    }
  }
);

// Students: available challenges
router.get('/challenges/available', protect, async (req, res, next) => {
  try {
    const now = new Date();
    const schoolId = req.user.schoolId;
    const query = { schoolId, startAt: { $lte: now }, endAt: { $gte: now } };
    const instances = await ChallengeInstance.find(query)
      .sort({ startAt: 1 })
      .populate('templateId');
    res.json({ success: true, challenges: instances });
  } catch (err) {
    next(err);
  }
});

// Students: submit proof (multipart optional)
router.post(
  '/submissions',
  protect,
  upload.single('proof'),
  async (req, res, next) => {
    try {
      const body = parse(submissionCreateSchema, req.body);
      const proofUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const existingCount = await Submission.countDocuments({
        userId: req.user._id,
        challengeId: body.challengeId,
      });
      const challenge = await ChallengeInstance.findById(body.challengeId);
      if (!challenge)
        return res
          .status(404)
          .json({ success: false, message: 'Challenge not found' });
      if (
        challenge.maxSubmissionsPerUser &&
        existingCount >= challenge.maxSubmissionsPerUser
      ) {
        return res
          .status(400)
          .json({ success: false, message: 'Submission limit reached' });
      }

      const created = await Submission.create({
        userId: req.user._id,
        challengeId: body.challengeId,
        proofUrl,
      });
      res.status(201).json({ success: true, submission: created });
    } catch (err) {
      if (err instanceof z.ZodError)
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: err.errors,
        });
      next(err);
    }
  }
);

// Me: points summary and history
router.get('/users/me/points', protect, async (req, res, next) => {
  try {
    const txns = await EcoPointTransaction.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    const total = txns.reduce((sum, t) => sum + (t.points || 0), 0);
    res.json({ success: true, total, history: txns });
  } catch (err) {
    next(err);
  }
});

// Me: badges
router.get('/users/me/badges', protect, async (req, res, next) => {
  try {
    const badges = await BadgeEngine.getUserBadges(req.user._id);
    res.json({ success: true, badges });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
