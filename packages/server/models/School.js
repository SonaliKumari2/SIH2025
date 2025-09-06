const mongoose = require('mongoose');
const crypto = require('crypto');

const schoolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'School name is required'],
      trim: true,
      minlength: [2, 'School name must be at least 2 characters long'],
      maxlength: [200, 'School name cannot exceed 200 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      minlength: [2, 'City must be at least 2 characters long'],
      maxlength: [100, 'City cannot exceed 100 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      minlength: [2, 'State must be at least 2 characters long'],
      maxlength: [100, 'State cannot exceed 100 characters'],
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      length: [8, 'Invite code must be exactly 8 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    studentCount: {
      type: Number,
      default: 0,
      min: [0, 'Student count cannot be negative'],
    },
    teacherCount: {
      type: Number,
      default: 0,
      min: [0, 'Teacher count cannot be negative'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for better query performance
schoolSchema.index({ inviteCode: 1 });
schoolSchema.index({ name: 1, city: 1, state: 1 });
schoolSchema.index({ isActive: 1 });

// Pre-save middleware to generate invite code
schoolSchema.pre('save', function (next) {
  if (this.isNew && !this.inviteCode) {
    this.inviteCode = this.generateInviteCode();
  }
  next();
});

// Instance method to generate unique invite code
schoolSchema.methods.generateInviteCode = function () {
  let inviteCode;
  let isUnique = false;

  while (!isUnique) {
    // Generate 8-character alphanumeric code
    inviteCode = crypto.randomBytes(4).toString('hex').toUpperCase();

    // Check if this code already exists
    this.constructor.findOne({ inviteCode }, (err, school) => {
      if (!err && !school) {
        isUnique = true;
      }
    });
  }

  return inviteCode;
};

// Static method to find school by invite code
schoolSchema.statics.findByInviteCode = function (inviteCode) {
  return this.findOne({ inviteCode: inviteCode.toUpperCase(), isActive: true });
};

// Instance method to update student/teacher counts
schoolSchema.methods.updateCounts = async function () {
  const User = mongoose.model('User');

  const studentCount = await User.countDocuments({
    schoolId: this._id,
    role: 'student',
    isActive: true,
  });

  const teacherCount = await User.countDocuments({
    schoolId: this._id,
    role: { $in: ['teacher', 'admin'] },
    isActive: true,
  });

  this.studentCount = studentCount;
  this.teacherCount = teacherCount;

  return this.save();
};

module.exports = mongoose.model('School', schoolSchema);
