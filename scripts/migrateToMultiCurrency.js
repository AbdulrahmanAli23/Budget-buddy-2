const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');

// Connect to MongoDB
const connectDB = require('../config/db');

async function migrateToMultiCurrency() {
    try {
        // Connect to database
        await connectDB();
        console.log('Connected to MongoDB');

        console.log('🔄 Starting migration to multi-currency support...');

        // 1. Update Users - Set default preferred currency
        console.log('📝 Updating users...');
        const userResult = await User.updateMany(
            { preferredCurrency: { $exists: false } },
            { $set: { preferredCurrency: 'USD' } }
        );
        console.log(`✅ Updated ${userResult.modifiedCount} users`);

        // 2. Update Expenses - Add currency and amountInBaseCurrency
        console.log('💰 Updating expenses...');
        const expenses = await Expense.find({ currency: { $exists: false } });
        let expenseCount = 0;

        for (const expense of expenses) {
            expense.currency = 'USD';
            expense.amountInBaseCurrency = expense.amount;
            await expense.save();
            expenseCount++;
        }
        console.log(`✅ Updated ${expenseCount} expenses`);

        // 3. Update Income - Add currency and amountInBaseCurrency
        console.log('💵 Updating income records...');
        const incomes = await Income.find({ currency: { $exists: false } });
        let incomeCount = 0;

        for (const income of incomes) {
            income.currency = 'USD';
            income.amountInBaseCurrency = income.amount;
            await income.save();
            incomeCount++;
        }
        console.log(`✅ Updated ${incomeCount} income records`);

        // 4. Update Budgets - Add currency and amountInBaseCurrency
        console.log('📊 Updating budgets...');
        const budgets = await Budget.find({ currency: { $exists: false } });
        let budgetCount = 0;

        for (const budget of budgets) {
            budget.currency = 'USD';
            budget.amountInBaseCurrency = budget.amount;
            await budget.save();
            budgetCount++;
        }
        console.log(`✅ Updated ${budgetCount} budgets`);

        // 5. Verify migration
        console.log('\n🔍 Verifying migration...');

        const userCount = await User.countDocuments({ preferredCurrency: { $exists: true } });
        const finalExpenseCount = await Expense.countDocuments({ currency: { $exists: true } });
        const finalIncomeCount = await Income.countDocuments({ currency: { $exists: true } });
        const finalBudgetCount = await Budget.countDocuments({ currency: { $exists: true } });

        console.log(`📊 Migration Summary:`);
        console.log(`  - Users with preferred currency: ${userCount}`);
        console.log(`  - Expenses with currency: ${finalExpenseCount}`);
        console.log(`  - Income records with currency: ${finalIncomeCount}`);
        console.log(`  - Budgets with currency: ${finalBudgetCount}`);

        console.log('\n✅ Migration completed successfully!');
        console.log('🎉 Your application now supports multiple currencies!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

// Run migration
migrateToMultiCurrency(); 