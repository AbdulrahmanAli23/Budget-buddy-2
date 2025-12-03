const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { ensureGuest } = require('../middleware/auth');
const {
  getRegister,
  postRegister,
  getLogin,
  postLogin,
  logout,
  verifyEmail,
  getForgotPassword,
  postForgotPassword,
  getResetPassword,
  postResetPassword,
  googleLogin,
  googleCallback
} = require('../controllers/authController');

// @desc    Show register page
// @route   GET /auth/register
router.get('/register', ensureGuest, getRegister);

// @desc    Process register form
// @route   POST /auth/register
router.post(
  '/register',
  [
    check('firstName', 'First name is required').notEmpty(),
    check('lastName', 'Last name is required').notEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password must be at least 8 characters')
      .isLength({ min: 8 })
      .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    check('visaNumber', 'Visa number is required').notEmpty()
  ],
  ensureGuest,
  postRegister
);

// @desc    Show login page
// @route   GET /auth/login
router.get('/login', ensureGuest, getLogin);

// @desc    Process login form
// @route   POST /auth/login
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
  ],
  ensureGuest,
  postLogin
);

// @desc    Google OAuth login
// @route   GET /auth/google
router.get('/google', ensureGuest, googleLogin);

// @desc    Google OAuth callback
// @route   GET /auth/google/callback
router.get('/google/callback', ensureGuest, googleCallback);

// @desc    Logout user
// @route   GET /auth/logout
router.get('/logout', logout);

// @desc    Verify email
// @route   GET /auth/verify/:token
router.get('/verify/:token', verifyEmail);

// @desc    Show forgot password page
// @route   GET /auth/forgot-password
router.get('/forgot-password', ensureGuest, getForgotPassword);

// @desc    Process forgot password request
// @route   POST /auth/forgot-password
router.post(
  '/forgot-password',
  [
    check('email', 'Please include a valid email').isEmail()
  ],
  ensureGuest,
  postForgotPassword
);

// @desc    Show reset password page
// @route   GET /auth/reset-password/:token
router.get('/reset-password/:token', ensureGuest, getResetPassword);

// @desc    Process reset password
// @route   POST /auth/reset-password/:token
router.post(
  '/reset-password/:token',
  [
    check('password', 'Password must be at least 8 characters')
      .isLength({ min: 8 })
      .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    check('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
  ],
  ensureGuest,
  postResetPassword
);

module.exports = router;
