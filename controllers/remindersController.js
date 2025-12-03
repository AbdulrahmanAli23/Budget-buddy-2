const User = require('../models/User');

// @desc    Show reminders page
// @route   GET /reminders
exports.getReminders = async (req, res) => {
  try {
    // Get user
    const user = await User.findById(req.session.userId);
    
    res.render('reminders', {
      title: 'Reminders | Budget Buddy',
      userName: `${user.firstName} ${user.lastName}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Server Error',
      message: 'Something went wrong'
    });
  }
};
