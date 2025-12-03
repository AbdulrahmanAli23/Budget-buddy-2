const User = require('../models/User');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Reminder = require('../models/Reminder');
const { validationResult } = require('express-validator');
const crypto = require('crypto');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailService');
const passport = require('passport');

// @desc    Show register page
// @route   GET /auth/register
exports.getRegister = (req, res) => {
  res.render('register', {
    title: 'Register'
  });
};

// @desc    Process register form
// @route   POST /auth/register
exports.postRegister = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('register', {
      title: 'Register',
      errors: errors.array(),
      user: req.body
    });
  }

  try {
    const { firstName, lastName, email, password, visaNumber } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).render('register', {
        title: 'Register',
        errors: [{ msg: 'User already exists' }],
        user: req.body
      });
    }

    // Create new user
    user = new User({
      firstName,
      lastName,
      email,
      password,
      visaNumber
    });

    // Generate verification token
    const verificationToken = user.generateVerificationToken();

    // Save the user
    await user.save();

    // Create sample income and expenses for new users
    await createSampleData(user._id);

    try {
      // Send verification email
      await sendVerificationEmail(
        user.email,
        `${user.firstName} ${user.lastName}`,
        verificationToken
      );

      // Redirect to verification page
      return res.render('verification-sent', {
        title: 'Verify Your Email',
        email: user.email
      });
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);

      // Even if email fails, we can still log the user in
      req.session.userId = user._id;
      res.redirect('/dashboard');
    }
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show login page
// @route   GET /auth/login
exports.getLogin = (req, res) => {
  res.render('login', {
    title: 'Login'
  });
};

// @desc    Process login form
// @route   POST /auth/login
exports.postLogin = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('login', {
      title: 'Login',
      errors: errors.array(),
      user: req.body
    });
  }

  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).render('login', {
        title: 'Login',
        errors: [{ msg: 'Invalid credentials' }],
        user: req.body
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).render('login', {
        title: 'Login',
        errors: [{ msg: 'Invalid credentials' }],
        user: req.body
      });
    }

    // Check if user is verified
    if (!user.isVerified) {
      // Generate a new verification token
      const verificationToken = user.generateVerificationToken();
      await user.save();

      try {
        // Send verification email again
        await sendVerificationEmail(
          user.email,
          `${user.firstName} ${user.lastName}`,
          verificationToken
        );
      } catch (emailError) {
        console.error('Error sending verification email:', emailError);
      }

      return res.render('verification-required', {
        title: 'Verification Required',
        email: user.email
      });
    }

    // Set session variables
    req.session.userId = user._id;
    req.session.userName = `${user.firstName} ${user.lastName}`;
    req.session.userEmail = user.email;

    // Always log this for debugging both environments
    console.log('Login successful for user:', user.email);

    // Log session data for debugging (only in development)
    if (process.env.NODE_ENV !== 'production') {
      console.log('Session data set:', {
        userId: req.session.userId,
        userName: req.session.userName,
        userEmail: req.session.userEmail
      });
    }

    // Set a cookie as a backup authentication method
    res.cookie('userId', user._id, {
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      httpOnly: true,
      secure: false, // Set to false for now
      sameSite: 'lax'
    });

    // Save session explicitly before redirecting
    req.session.save((err) => {
      if (err) {
        // Always log errors, even in production
        console.error('Session save error:', err);
        return res.status(500).render('error', {
          title: 'Server Error',
          message: 'Error saving session'
        });
      }

      if (process.env.NODE_ENV !== 'production') {
        console.log('Session saved successfully, redirecting to dashboard');
      }

      return res.redirect('/dashboard');
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Logout user
// @route   GET /auth/logout
exports.logout = (req, res) => {
  // Clear the userId cookie
  res.clearCookie('userId');

  // Destroy the session
  req.session.destroy(() => {
    console.log('User logged out, session destroyed');
    res.redirect('/');
  });
};

// @desc    Verify email
// @route   GET /auth/verify/:token
exports.verifyEmail = async (req, res) => {
  try {
    // Get hashed token
    const verificationToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Find user by token
    const user = await User.findOne({
      verificationToken,
      verificationTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).render('verification-failed', {
        title: 'Verification Failed',
        message: 'Invalid or expired verification token'
      });
    }

    // Set user as verified
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();

    // Redirect to login page with success message
    res.render('verification-success', {
      title: 'Verification Successful',
      message: 'Your email has been verified. You can now log in.'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show forgot password page
// @route   GET /auth/forgot-password
exports.getForgotPassword = (req, res) => {
  res.render('forgot-password', {
    title: 'Forgot Password'
  });
};

// @desc    Process forgot password request
// @route   POST /auth/forgot-password
exports.postForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).render('forgot-password', {
        title: 'Forgot Password',
        errors: [{ msg: 'No account with that email exists' }],
        email
      });
    }

    // Generate reset token
    const resetToken = user.generatePasswordResetToken();
    await user.save();

    try {
      // Send password reset email
      await sendPasswordResetEmail(
        user.email,
        `${user.firstName} ${user.lastName}`,
        resetToken
      );

      res.render('reset-email-sent', {
        title: 'Reset Email Sent',
        email: user.email
      });
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);

      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      return res.status(500).render('forgot-password', {
        title: 'Forgot Password',
        errors: [{ msg: 'Error sending password reset email. Please try again.' }],
        email
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Show reset password page
// @route   GET /auth/reset-password/:token
exports.getResetPassword = async (req, res) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Find user by token
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).render('reset-password-failed', {
        title: 'Invalid Token',
        message: 'Password reset token is invalid or has expired'
      });
    }

    // If token is valid, render reset password page
    res.render('reset-password', {
      title: 'Reset Password',
      token: req.params.token
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Process reset password
// @route   POST /auth/reset-password/:token
exports.postResetPassword = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render('reset-password', {
      title: 'Reset Password',
      token: req.params.token,
      errors: errors.array()
    });
  }

  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Find user by token
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).render('reset-password-failed', {
        title: 'Invalid Token',
        message: 'Password reset token is invalid or has expired'
      });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Redirect to login page with success message
    res.render('reset-success', {
      title: 'Password Reset Successful',
      message: 'Your password has been reset. You can now log in with your new password.'
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};

// @desc    Google OAuth login
// @route   GET /auth/google
exports.googleLogin = passport.authenticate('google', {
  scope: ['profile', 'email']
});

// @desc    Google OAuth callback
// @route   GET /auth/google/callback
exports.googleCallback = (req, res, next) => {
  passport.authenticate('google', async (err, user, info) => {
    if (err) {
      console.error('Google OAuth error:', err);
      return res.status(500).render('error', {
        title: 'Authentication Error',
        message: 'Error during Google authentication'
      });
    }

    if (!user) {
      return res.status(401).render('login', {
        title: 'Login',
        errors: [{ msg: 'Google authentication failed' }],
        user: {}
      });
    }

    try {
      // Set session variables
      req.session.userId = user._id;
      req.session.userName = `${user.firstName} ${user.lastName}`;
      req.session.userEmail = user.email;

      // Create sample data for new Google users if they don't have any
      if (user.googleId && !user.visaNumber) {
        await createSampleData(user._id);
      }

      // Set a cookie as a backup authentication method
      res.cookie('userId', user._id, {
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
      });

      // Save session and redirect
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).render('error', {
            title: 'Server Error',
            message: 'Error saving session'
          });
        }

        console.log('Google OAuth login successful for user:', user.email);
        return res.redirect('/dashboard');
      });
    } catch (error) {
      console.error('Error in Google callback:', error);
      return res.status(500).render('error', {
        title: 'Server Error',
        message: 'Error processing Google authentication'
      });
    }
  })(req, res, next);
};

// Helper function to create sample data for new users
async function createSampleData(userId) {
  try {
    // No sample data will be created for new users
    console.log('No sample data created for new user:', userId);
  } catch (error) {
    console.error('Error in createSampleData function:', error);
  }
}


