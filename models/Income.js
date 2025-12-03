const mongoose = require('mongoose');

const IncomeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required']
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
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['salary', 'freelance', 'investment', 'gift', 'other']
  },
  description: {
    type: String
  },
  date: {
    type: Date,
    default: Date.now
  },
  voiceSource: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
IncomeSchema.index({ user: 1, date: -1 });
IncomeSchema.index({ user: 1, currency: 1 });

// Virtual for formatted amount display
IncomeSchema.virtual('formattedAmount').get(function () {
  return `${this.currency} ${this.amount.toFixed(2)}`;
});

module.exports = mongoose.model('Income', IncomeSchema);
