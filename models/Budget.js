const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Budget name is required'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Budget amount is required']
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    default: 'USD',
    uppercase: true,
    trim: true,
    maxlength: 3
  },
  amountInBaseCurrency: {
    type: Number,
    required: [true, 'Amount in base currency is required']
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    default: 'monthly'
  },
  category: {
    type: String,
    required: [true, 'Category is required']
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  notifications: {
    fiftyPercent: {
      type: Boolean,
      default: false
    },
    hundredPercent: {
      type: Boolean,
      default: false
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
BudgetSchema.index({ user: 1, category: 1 });
BudgetSchema.index({ user: 1, currency: 1 });

// Virtual for formatted amount display
BudgetSchema.virtual('formattedAmount').get(function () {
  return `${this.currency} ${this.amount.toFixed(2)}`;
});

module.exports = mongoose.model('Budget', BudgetSchema);
