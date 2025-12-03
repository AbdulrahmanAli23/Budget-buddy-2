const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { ensureAuth } = require('../middleware/auth');
const {
  getExpenses,
  getAddExpense,
  postAddExpense,
  getEditExpense,
  putEditExpense,
  deleteExpense,
  analyzeImage,
  getVoiceInput,
  getVoiceTransactions
} = require('../controllers/expenseController');
const upload = require('../middleware/upload');

// @desc    Get all expenses for a user
// @route   GET /expenses
router.get('/', ensureAuth, getExpenses);

// @desc    Show add expense form
// @route   GET /expenses/add
router.get('/add', ensureAuth, getAddExpense);

// @desc    Show voice input page
// @route   GET /expenses/voice
router.get('/voice', ensureAuth, getVoiceInput);

// @desc    Get voice transactions
// @route   GET /expenses/voice/transactions
router.get('/voice/transactions', ensureAuth, getVoiceTransactions);

// @desc    Process add expense form
// @route   POST /expenses/add
router.post(
  '/add',
  ensureAuth,
  upload.single('image'),
  [
    check('description', 'Description is required').notEmpty(),
    check('amount', 'Amount is required').isNumeric(),
    check('category', 'Category is required').notEmpty()
  ],
  postAddExpense
);

// @desc    Analyze invoice image
// @route   POST /expenses/analyze-image
router.post('/analyze-image', ensureAuth, upload.single('image'), analyzeImage);

// @desc    Show edit expense form
// @route   GET /expenses/edit/:id
router.get('/edit/:id', ensureAuth, getEditExpense);

// @desc    Process edit expense form
// @route   PUT /expenses/edit/:id
router.put(
  '/edit/:id',
  ensureAuth,
  upload.single('image'),
  [
    check('description', 'Description is required').notEmpty(),
    check('amount', 'Amount is required').isNumeric(),
    check('category', 'Category is required').notEmpty()
  ],
  putEditExpense
);

// @desc    Delete expense
// @route   DELETE /expenses/:id
router.delete('/:id', ensureAuth, deleteExpense);

module.exports = router;
