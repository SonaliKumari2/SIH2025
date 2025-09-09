const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
    },
    passwordHash: {
      type: String,
      required: false, // Will be set by pre-save middleware
    },
    role: {
      type: String,
      enum: {
        values: ['student', 'teacher', 'admin'],
        message: 'Role must be either student, teacher, or admin',
      },
      default: 'student',
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    // Gamification fields
    xp: {
      type: Number,
      default: 0,
      min: [0, 'XP cannot be negative'],
    },
    level: {
      type: Number,
      default: 1,
      min: [1, 'Level cannot be less than 1'],
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: [0, 'Streak cannot be negative'],
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: [0, 'Longest streak cannot be negative'],
    },
    lastTaskCompletedAt: {
      type: Date,
      default: null,
    },
    rankCode: {
      type: String,
      default: 'seedling',
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ schoolId: 1 });
userSchema.index({ role: 1 });
userSchema.index({ rankCode: 1 });
userSchema.index({ xp: -1 }); // For leaderboards

// Virtual for password (not stored in DB)
userSchema.virtual('password').set(function (password) {
  this._password = password;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function (next) {
  // If this is a new user and no password is provided, return error
  if (this.isNew && !this._password && !this.passwordHash) {
    return next(new Error('Password is required'));
  }

  // If password is provided via virtual field, hash it
  if (this._password) {
    try {
      const saltRounds = 12;
      this.passwordHash = await bcrypt.hash(this._password, saltRounds);
      this._password = undefined;
    } catch (error) {
      return next(error);
    }
  }

  next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Instance method to update last login
userSchema.methods.updateLastLogin = function () {
  this.lastLogin = new Date();
  return this.save();
};

// Static method to find user by email
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase(), isActive: true });
};

// Instance method to calculate level from XP
userSchema.methods.calculateLevel = function () {
  // Level progression: Level 1 = 0-99 XP, Level 2 = 100-299 XP, Level 3 = 300-599 XP, etc.
  // Formula: Level = floor(sqrt(XP/100)) + 1
  return Math.floor(Math.sqrt(this.xp / 100)) + 1;
};

// Instance method to get XP needed for next level
userSchema.methods.getXPForNextLevel = function () {
  const currentLevel = this.calculateLevel();
  const nextLevelXP = Math.pow(currentLevel, 2) * 100;
  return nextLevelXP - this.xp;
};

// Instance method to add XP and update level
userSchema.methods.addXP = function (xpAmount) {
  const oldLevel = this.level;
  this.xp += xpAmount;
  this.level = this.calculateLevel();

  const leveledUp = this.level > oldLevel;
  return { leveledUp, oldLevel, newLevel: this.level };
};

// Instance method to update streak
userSchema.methods.updateStreak = function () {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  // Check if last completion was yesterday (consecutive) or today (same day)
  if (this.lastTaskCompletedAt) {
    const lastCompletion = new Date(this.lastTaskCompletedAt);
    const daysDiff = Math.floor((now - lastCompletion) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day, don't change streak
      return { streakUpdated: false, currentStreak: this.currentStreak };
    } else if (daysDiff === 1) {
      // Consecutive day, increment streak
      this.currentStreak += 1;
      if (this.currentStreak > this.longestStreak) {
        this.longestStreak = this.currentStreak;
      }
    } else {
      // Streak broken, reset to 1
      this.currentStreak = 1;
    }
  } else {
    // First task completion
    this.currentStreak = 1;
  }

  this.lastTaskCompletedAt = now;
  return { streakUpdated: true, currentStreak: this.currentStreak };
};

// Static method to get leaderboard by XP
userSchema.statics.getXPLeaderboard = function (limit = 10) {
  return this.find({ role: 'student', isActive: true })
    .select('name email xp level currentStreak longestStreak')
    .sort({ xp: -1, level: -1 })
    .limit(limit);
};

// Static method to get streak leaderboard
userSchema.statics.getStreakLeaderboard = function (limit = 10) {
  return this.find({
    role: 'student',
    isActive: true,
    currentStreak: { $gt: 0 },
  })
    .select('name email xp level currentStreak longestStreak')
    .sort({ currentStreak: -1, longestStreak: -1 })
    .limit(limit);
};

module.exports = mongoose.model('User', userSchema);
