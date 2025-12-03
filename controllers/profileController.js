const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Reminder = require('../models/Reminder');
const Budget = require('../models/Budget');
const currencyService = require('../utils/currencyService');

// @desc    Show profile page
// @route   GET /profile
exports.getProfile = async (req, res) => {
  try {
    // Get userId from session or cookie
    const userId = req.session.userId || req.cookies.userId;

    if (!userId) {
      console.log('No userId found in session or cookie');
      return res.redirect('/auth/login');
    }

    console.log('Getting profile for userId:', userId);

    const user = await User.findById(userId);

    if (!user) {
      console.log('User not found in database');
      return res.redirect('/auth/login');
    }

    // Store userId in session if it's not there but exists in cookie
    if (!req.session.userId && req.cookies.userId) {
      req.session.userId = userId;
      req.session.userName = `${user.firstName} ${user.lastName}`;
      req.session.userEmail = user.email;
      console.log('Restored session from cookie');
    }

    // جلب العملات
    const currencies = await currencyService.getActiveCurrencies();

    res.render('profile', {
      title: 'Profile & Settings | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`,
      user,
      currencies,
      currentPath: '/profile',
      language: user.language
    });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).render('error', {
      message: 'Error getting profile',
      error
    });
  }
};

// @desc    Update profile
// @route   PUT /profile
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, preferredCurrency } = req.body;

    // Get userId from session or cookie
    const userId = req.session.userId || req.cookies.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.firstName = firstName;
    user.lastName = lastName;
    user.email = email;
    if (preferredCurrency) {
      user.preferredCurrency = preferredCurrency;
    }

    await user.save();

    // Update session with new user data
    req.session.userName = `${firstName} ${lastName}`;
    req.session.userEmail = email;

    // Save session explicitly
    req.session.save((err) => {
      if (err) {
        console.error('Error saving session after profile update:', err);
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Change password
// @route   PUT /profile/password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Check if new password and confirm password match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match'
      });
    }

    // Validate password strength
    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/;
    if (newPassword.length < 8 || !passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
      });
    }

    // Get userId from session or cookie
    const userId = req.session.userId || req.cookies.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    const user = await User.findById(userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if current password is correct
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Regenerate session to ensure security
    req.session.regenerate((err) => {
      if (err) {
        console.error('Error regenerating session after password change:', err);
      }

      // Restore session data
      req.session.userId = user._id;
      req.session.userName = `${user.firstName} ${user.lastName}`;
      req.session.userEmail = user.email;

      // Save the regenerated session
      req.session.save((err) => {
        if (err) {
          console.error('Error saving regenerated session:', err);
        }
      });
    });

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Error changing password:', error);
    return res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};

// @desc    Delete user account
// @route   DELETE /profile
exports.deleteAccount = async (req, res) => {
  try {
    console.log('Delete account request received');

    // Get userId from session or cookie
    const userId = req.session.userId || req.cookies.userId;
    console.log('User ID from session/cookie:', userId);

    if (!userId) {
      console.log('No user ID found in session or cookie');
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    // Find the user
    const user = await User.findById(userId);

    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('Deleting data for user:', user.email);

    try {
      // Delete all user data
      const results = await Promise.all([
        // Delete all expenses
        Expense.deleteMany({ user: userId }).then(result => {
          console.log(`Deleted ${result.deletedCount} expenses`);
          return result;
        }),

        // Delete all incomes
        Income.deleteMany({ user: userId }).then(result => {
          console.log(`Deleted ${result.deletedCount} incomes`);
          return result;
        }),

        // Delete all reminders
        Reminder.deleteMany({ user: userId }).then(result => {
          console.log(`Deleted ${result.deletedCount} reminders`);
          return result;
        }),

        // Delete all budgets
        Budget.deleteMany({ user: userId }).then(result => {
          console.log(`Deleted ${result.deletedCount} budgets`);
          return result;
        })
      ]);

      console.log('All user data deleted successfully');

      // Finally delete the user
      const deleteResult = await User.findByIdAndDelete(userId);
      console.log('User deleted:', deleteResult ? 'Yes' : 'No');

    } catch (deleteError) {
      console.error('Error during data deletion:', deleteError);
      return res.status(500).json({
        success: false,
        message: 'Error deleting user data',
        error: deleteError.message
      });
    }

    // Destroy the session
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session after account deletion:', err);
      }

      // Clear cookies
      res.clearCookie('connect.sid');
      res.clearCookie('userId');

      console.log('Session destroyed and cookies cleared');

      return res.status(200).json({
        success: true,
        message: 'Account deleted successfully'
      });
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting account',
      error: error.message
    });
  }
};

// @desc    Update language
// @route   PUT /profile/language
exports.updateLanguage = async (req, res) => {
  try {
    const { language } = req.body;
    const userId = req.session.userId || req.cookies.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.language = language;
    await user.save();
    req.session.language = language;
    req.session.save((err) => {
      if (err) {
        console.error('Error saving session after language update:', err);
      }
    });
    return res.status(200).json({ success: true, message: 'Language updated successfully', language });
  } catch (error) {
    console.error('Error updating language:', error);
    return res.status(500).json({ success: false, message: 'Error updating language', error: error.message });
  }
};