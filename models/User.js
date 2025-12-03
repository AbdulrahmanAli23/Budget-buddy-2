const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const UserSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    validate: {
      validator: function (v) {
        return !/\d/.test(v);
      },
      message: 'First name cannot contain numbers'
    }
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    validate: {
      validator: function (v) {
        return !/\d/.test(v);
      },
      message: 'Last name cannot contain numbers'
    }
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: function () {
      return !this.googleId; // Password is required only if not using Google OAuth
    },
    minlength: 8,
    select: false
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
    select: false
  },
  profilePicture: {
    type: String,
    default: null
  },
  visaNumber: {
    type: String,
    required: function () {
      return !this.googleId; // Visa number is required only if not using Google OAuth
    },
    default: 'Not provided',
    select: false
  },
  preferredCurrency: {
    type: String,
    default: 'USD',
    uppercase: true,
    trim: true,
    maxlength: 3
  },
  isVerified: {
    type: Boolean,
    default: function () {
      return this.googleId ? true : false; // Google users are automatically verified
    }
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  verificationTokenExpires: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  language: {
    type: String,
    enum: ['en', 'ar'],
    default: 'en'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password using bcrypt (only if password exists and is modified)
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) {
    return false; // Google OAuth users don't have passwords
  }
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash verification token
UserSchema.methods.generateVerificationToken = function () {
  // Generate token
  const verificationToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to verificationToken field
  this.verificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');

  // Set expiration (24 hours)
  this.verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000;

  return verificationToken;
};

// Generate and hash password reset token
UserSchema.methods.generatePasswordResetToken = function () {
  // Generate token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expiration (1 hour)
  this.resetPasswordExpires = Date.now() + 60 * 60 * 1000;

  return resetToken;
};

module.exports = mongoose.model('User', UserSchema);
