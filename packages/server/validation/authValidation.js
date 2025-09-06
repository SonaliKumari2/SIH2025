const { z } = require('zod');

/**
 * User registration validation schema
 */
const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128, 'Password cannot exceed 128 characters'),
  role: z
    .enum(['student', 'teacher', 'admin'], {
      errorMap: () => ({
        message: 'Role must be either student, teacher, or admin',
      }),
    })
    .optional()
    .default('student'),
  schoolInviteCode: z
    .string()
    .trim()
    .toUpperCase()
    .refine(val => !val || val.length === 8, {
      message: 'School invite code must be exactly 8 characters',
    })
    .optional(),
});

/**
 * User login validation schema
 */
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * School creation validation schema
 */
const createSchoolSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'School name must be at least 2 characters long')
    .max(200, 'School name cannot exceed 200 characters'),
  city: z
    .string()
    .trim()
    .min(2, 'City must be at least 2 characters long')
    .max(100, 'City cannot exceed 100 characters'),
  state: z
    .string()
    .trim()
    .min(2, 'State must be at least 2 characters long')
    .max(100, 'State cannot exceed 100 characters'),
});

/**
 * School join validation schema
 */
const joinSchoolSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .toUpperCase()
    .length(8, 'School invite code must be exactly 8 characters'),
});

/**
 * User profile update validation schema
 */
const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name cannot exceed 100 characters')
    .optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .optional(),
});

/**
 * Password change validation schema
 */
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long')
    .max(128, 'New password cannot exceed 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'New password must contain at least one lowercase letter, one uppercase letter, and one number'
    ),
});

/**
 * Middleware to validate request body against schema
 */
const validateBody = schema => {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors =
          error.issues?.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })) || [];

        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          details: errors,
        });
      }

      console.error('Validation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error during validation',
      });
    }
  };
};

module.exports = {
  registerSchema,
  loginSchema,
  createSchoolSchema,
  joinSchoolSchema,
  updateProfileSchema,
  changePasswordSchema,
  validateBody,
};
