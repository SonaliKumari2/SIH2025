const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { errors } = require('celebrate');
require('dotenv').config();

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');
const { BadgeEngine } = require('./utils/badgeEngine');
const healthRoutes = require('./routes/health');
const contactRoutes = require('./routes/contact');
const authRoutes = require('./routes/auth');
const schoolRoutes = require('./routes/schools');
const gamificationRoutes = require('./routes/gamification');
const leaderboardRoutes = require('./routes/leaderboards');
const dashboardRoutes = require('./routes/dashboard');
const taskRoutes = require('./routes/tasks');
const seedRoutes = require('./routes/seed');
const rankRoutes = require('./routes/ranks');
const badgeRoutes = require('./routes/badges');

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB and initialize badges
connectDB().then(() => {
  // Initialize default badges after DB connection
  if (process.env.NODE_ENV !== 'test') {
    BadgeEngine.initializeDefaultBadges().catch(err => {
      console.error('Failed to initialize badges:', err);
    });
  }
});

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true, // Allow cookies to be sent
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use(cookieParser());
app.use(morgan('combined'));
// Static uploads
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));

// Apply general rate limiting
app.use('/api/v1', generalLimiter);

// Routes
app.use('/api/v1', healthRoutes);
app.use('/api/v1', contactRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/schools', schoolRoutes);
app.use('/api/v1', gamificationRoutes);
app.use('/api/v1/leaderboards', leaderboardRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/seed', seedRoutes);
app.use('/api/v1/ranks', rankRoutes);
app.use('/api/v1/badges', badgeRoutes);

// Error handling middleware
app.use(errors()); // Celebrate validation errors
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/v1/health`);
  });
}

module.exports = app;
