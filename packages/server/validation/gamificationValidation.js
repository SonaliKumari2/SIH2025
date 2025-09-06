const { z } = require('zod');

const categoryEnum = z.enum(['waste', 'water', 'energy', 'biodiversity']);
const visibilityEnum = z.enum(['class', 'school']);

const createTemplateSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10),
  category: categoryEnum,
  points: z.number().int().nonnegative(),
  requiresProof: z.boolean().optional().default(false),
  schoolId: z.string().trim().optional(),
  region: z.string().trim().optional(),
  active: z.boolean().optional().default(true),
});

const updateTemplateSchema = createTemplateSchema.partial();

const createInstanceSchema = z.object({
  templateId: z.string().trim(),
  schoolId: z.string().trim(),
  startAt: z
    .string()
    .or(z.date())
    .transform(v => new Date(v)),
  endAt: z
    .string()
    .or(z.date())
    .transform(v => new Date(v)),
  visibility: visibilityEnum.optional().default('school'),
  maxSubmissionsPerUser: z.number().int().positive().optional(),
});

const submissionCreateSchema = z.object({
  challengeId: z.string().trim(),
  // proof handled via multipart; keep optional for requiresProof=false
});

const reviewSubmissionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  teacherNote: z.string().trim().max(1000).optional(),
});

module.exports = {
  createTemplateSchema,
  updateTemplateSchema,
  createInstanceSchema,
  submissionCreateSchema,
  reviewSubmissionSchema,
};
