const mongoose = require('mongoose');

const BudgetNotificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  budget: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Budget',
    required: true
  },
  type: {
    type: String,
    enum: ['warning', 'exceeded'],
    required: true
  },
  percentage: {
    type: Number,
    required: true
  },
  currentAmount: {
    type: Number,
    required: true
  },
  budgetAmount: {
    type: Number,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
BudgetNotificationSchema.index({ user: 1, createdAt: -1 });
BudgetNotificationSchema.index({ user: 1, isRead: 1 });

module.exports = mongoose.model('BudgetNotification', BudgetNotificationSchema);
