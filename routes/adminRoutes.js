const express = require('express');
const router = express.Router();
const { ensureAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Apply admin middleware to all routes
router.use(ensureAdmin);

// @desc    Show admin dashboard
// @route   GET /admin
router.get('/', adminController.getDashboard);

// @desc    Get dashboard data for AJAX refresh
// @route   GET /admin/dashboard-data
router.get('/dashboard-data', adminController.getDashboardData);

// @desc    Show admin analytics
// @route   GET /admin/analytics
router.get('/analytics', adminController.getAnalytics);

// User management routes
// @desc    Show user management
// @route   GET /admin/users
router.get('/users', adminController.getUsers);

// @desc    Export users data
// @route   GET /admin/users/export
router.get('/users/export', adminController.exportUsers);

// @desc    Get user details
// @route   GET /admin/users/:id
router.get('/users/:id', adminController.getUserDetails);

// @desc    Update user details
// @route   PUT /admin/users/:id
router.put('/users/:id', adminController.updateUser);

// @desc    Delete user
// @route   DELETE /admin/users/:id
router.delete('/users/:id', adminController.deleteUser);

// @desc    Update user status (verified/unverified)
// @route   PUT /admin/users/:id/status
router.put('/users/:id/status', adminController.updateUserStatus);

// @desc    Update user admin status
// @route   PUT /admin/users/:id/admin
router.put('/users/:id/admin', adminController.updateUserAdmin);

module.exports = router;
