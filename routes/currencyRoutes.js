const express = require('express');
const router = express.Router();
const currencyService = require('../utils/currencyService');
const Currency = require('../models/Currency');
const { ensureAuth, ensureAdmin } = require('../middleware/auth');

// Get all active currencies
router.get('/currencies', async (req, res) => {
    try {
        const currencies = await currencyService.getActiveCurrencies();
        res.json({
            success: true,
            data: currencies
        });
    } catch (error) {
        console.error('Error fetching currencies:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching currencies'
        });
    }
});

// Get user's preferred currency
router.get('/preferred-currency', ensureAuth, async (req, res) => {
    try {
        const preferredCurrency = await currencyService.getUserPreferredCurrency(req.session.userId);
        res.json({
            success: true,
            data: { preferredCurrency }
        });
    } catch (error) {
        console.error('Error getting preferred currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error getting preferred currency'
        });
    }
});

// Update user's preferred currency
router.put('/preferred-currency', ensureAuth, async (req, res) => {
    try {
        const { preferredCurrency } = req.body;

        if (!preferredCurrency) {
            return res.status(400).json({
                success: false,
                message: 'Preferred currency is required'
            });
        }

        // Validate currency exists
        const currency = await Currency.findOne({ code: preferredCurrency, isActive: true });
        if (!currency) {
            return res.status(400).json({
                success: false,
                message: 'Invalid currency code'
            });
        }

        // Update user's preferred currency
        const User = require('../models/User');
        await User.findByIdAndUpdate(req.session.userId, { preferredCurrency });

        res.json({
            success: true,
            message: 'Preferred currency updated successfully',
            data: { preferredCurrency }
        });
    } catch (error) {
        console.error('Error updating preferred currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating preferred currency'
        });
    }
});

// Convert amount between currencies
router.post('/convert', async (req, res) => {
    try {
        const { amount, fromCurrency, toCurrency } = req.body;

        if (!amount || !fromCurrency || !toCurrency) {
            return res.status(400).json({
                success: false,
                message: 'Amount, fromCurrency, and toCurrency are required'
            });
        }

        const convertedAmount = await currencyService.convertAmount(
            parseFloat(amount),
            fromCurrency,
            toCurrency
        );

        res.json({
            success: true,
            data: {
                originalAmount: amount,
                originalCurrency: fromCurrency,
                convertedAmount: convertedAmount,
                targetCurrency: toCurrency,
                formattedOriginal: currencyService.formatAmount(amount, fromCurrency),
                formattedConverted: currencyService.formatAmount(convertedAmount, toCurrency)
            }
        });
    } catch (error) {
        console.error('Error converting currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error converting currency'
        });
    }
});

// Get exchange rates (admin only)
router.get('/exchange-rates', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        const currencies = await Currency.find({ isActive: true }).select('code name symbol exchangeRate lastUpdated');

        res.json({
            success: true,
            data: currencies
        });
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching exchange rates'
        });
    }
});

// Update exchange rates manually (admin only)
router.post('/update-exchange-rates', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        const success = await currencyService.updateExchangeRates();

        if (success) {
            res.json({
                success: true,
                message: 'Exchange rates updated successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to update exchange rates'
            });
        }
    } catch (error) {
        console.error('Error updating exchange rates:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating exchange rates'
        });
    }
});

// Add new currency (admin only)
router.post('/currencies', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        const { code, name, symbol, country, flag } = req.body;

        if (!code || !name || !symbol) {
            return res.status(400).json({
                success: false,
                message: 'Code, name, and symbol are required'
            });
        }

        // Check if currency already exists
        const existingCurrency = await Currency.findOne({ code: code.toUpperCase() });
        if (existingCurrency) {
            return res.status(400).json({
                success: false,
                message: 'Currency already exists'
            });
        }

        // Get exchange rate for new currency
        const rates = await currencyService.fetchExchangeRates();
        const exchangeRate = rates[code.toUpperCase()] || 1.0;

        const newCurrency = await Currency.create({
            code: code.toUpperCase(),
            name,
            symbol,
            exchangeRate,
            country,
            flag,
            lastUpdated: new Date()
        });

        res.status(201).json({
            success: true,
            message: 'Currency added successfully',
            data: newCurrency
        });
    } catch (error) {
        console.error('Error adding currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding currency'
        });
    }
});

// Update currency (admin only)
router.put('/currencies/:code', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        const { code } = req.params;
        const { name, symbol, country, flag, isActive } = req.body;

        const currency = await Currency.findOne({ code: code.toUpperCase() });
        if (!currency) {
            return res.status(404).json({
                success: false,
                message: 'Currency not found'
            });
        }

        // Update fields
        if (name) currency.name = name;
        if (symbol) currency.symbol = symbol;
        if (country) currency.country = country;
        if (flag !== undefined) currency.flag = flag;
        if (isActive !== undefined) currency.isActive = isActive;

        await currency.save();

        res.json({
            success: true,
            message: 'Currency updated successfully',
            data: currency
        });
    } catch (error) {
        console.error('Error updating currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating currency'
        });
    }
});

// Delete currency (admin only)
router.delete('/currencies/:code', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        const { code } = req.params;

        const currency = await Currency.findOne({ code: code.toUpperCase() });
        if (!currency) {
            return res.status(404).json({
                success: false,
                message: 'Currency not found'
            });
        }

        // Check if it's the base currency
        if (currency.isBaseCurrency) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete base currency'
            });
        }

        // Soft delete by setting isActive to false
        currency.isActive = false;
        await currency.save();

        res.json({
            success: true,
            message: 'Currency deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting currency:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting currency'
        });
    }
});

// Initialize default currencies (admin only)
router.post('/initialize-currencies', ensureAuth, ensureAdmin, async (req, res) => {
    try {
        await currencyService.initializeDefaultCurrencies();

        res.json({
            success: true,
            message: 'Default currencies initialized successfully'
        });
    } catch (error) {
        console.error('Error initializing currencies:', error);
        res.status(500).json({
            success: false,
            message: 'Error initializing currencies'
        });
    }
});

module.exports = router; 