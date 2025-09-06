const express = require('express');
const { celebrate, Joi } = require('celebrate');
const router = express.Router();

// Validation schema for contact form
const contactSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    school: Joi.string().min(2).max(200).required(),
    message: Joi.string().min(10).max(1000).required(),
  }),
};

// @route   POST /api/v1/contact
// @desc    Handle contact form submissions
// @access  Public
router.post('/contact', celebrate(contactSchema), (req, res) => {
  const { name, email, school, message } = req.body;

  // Log the contact form submission
  console.log('📧 New contact form submission:');
  console.log(`   Name: ${name}`);
  console.log(`   Email: ${email}`);
  console.log(`   School: ${school}`);
  console.log(`   Message: ${message}`);
  console.log(`   Timestamp: ${new Date().toISOString()}`);
  console.log('---');

  // In a real application, you would:
  // 1. Save to database
  // 2. Send email notification
  // 3. Add to CRM system
  // 4. Trigger follow-up workflows

  res.status(202).json({
    success: true,
    received: true,
    message:
      'Contact form submitted successfully. We will get back to you within 24 hours.',
  });
});

module.exports = router;
