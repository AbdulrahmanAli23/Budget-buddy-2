// Helper function for conditional logging
const log = (message, data) => {
  if (process.env.NODE_ENV !== 'production') {
    if (data) {
      console.log(message, data);
    } else {
      console.log(message);
    }
  }
};

const User = require('../models/User');

module.exports = {
  // Ensure user is authenticated
  ensureAuth: async function (req, res, next) {
    log('ensureAuth middleware - Session:', req.session);

    if (!req.session || !req.session.userId) {
      log('User is not authenticated, redirecting to login');
      return res.redirect('/auth/login');
    }

    try {
      // Find the user and attach to request object
      const user = await User.findById(req.session.userId);

      if (!user) {
        log('User not found');
        return res.redirect('/auth/login');
      }

      log('User is authenticated, proceeding to next middleware');
      req.user = user;
      return next();
    } catch (err) {
      log('Error in ensureAuth middleware:', err);
      return res.redirect('/auth/login');
    }
  },

  // Ensure user is not authenticated (for login/register pages)
  ensureGuest: function (req, res, next) {
    log('ensureGuest middleware - Session:', req.session);

    if (!req.session || !req.session.userId) {
      log('User is a guest, proceeding to next middleware');
      return next();
    } else {
      log('User is already authenticated, redirecting to dashboard');
      return res.redirect('/dashboard');
    }
  },

  // Ensure user is an admin
  ensureAdmin: async function (req, res, next) {
    log('ensureAdmin middleware - Session:', req.session);

    if (!req.session || !req.session.userId) {
      log('User is not authenticated');
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    try {
      // Find the user and check if they are an admin
      const user = await User.findById(req.session.userId);

      if (!user) {
        log('User not found');
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      if (user.isAdmin) {
        log('User is an admin, proceeding to next middleware');
        // Attach user to request object
        req.user = user;
        return next();
      } else {
        log('User is not an admin');
        return res.status(403).json({ success: false, message: 'Access denied. Admin privileges required.' });
      }
    } catch (err) {
      log('Error in ensureAdmin middleware:', err);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
};
