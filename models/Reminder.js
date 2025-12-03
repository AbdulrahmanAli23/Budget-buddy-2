const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  amount: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Bills', 'Rent', 'Subscription', 'Loan', 'Credit Card', 'Insurance', 'Other']
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required']
  },
  dueTime: {
    type: String
  },
  repeat: {
    type: String,
    enum: ['never', 'daily', 'weekly', 'monthly', 'yearly'],
    default: 'never'
  },
  notes: {
    type: String
  },
  emailNotification: {
    type: Boolean,
    default: true
  },
  pushNotification: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'snoozed'],
    default: 'pending'
  },
  snoozedUntil: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Reminder', ReminderSchema);
