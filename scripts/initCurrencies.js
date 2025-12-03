const mongoose = require('mongoose');
const dotenv = require('dotenv');
const currencyService = require('../utils/currencyService');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = require('../config/db');

async function initializeCurrencies() {
    try {
        // Connect to database
        await connectDB();
        console.log('Connected to MongoDB');

        // Initialize default currencies
        await currencyService.initializeDefaultCurrencies();

        // Update exchange rates
        await currencyService.updateExchangeRates();

        console.log('✅ Currencies initialized successfully!');
        console.log('✅ Exchange rates updated successfully!');

        // Display current currencies
        const currencies = await currencyService.getActiveCurrencies();
        console.log('\n📊 Current Currencies:');
        currencies.forEach(currency => {
            console.log(`  ${currency.symbol} ${currency.code} - ${currency.name} (${currency.exchangeRate.toFixed(4)} USD)`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing currencies:', error);
        process.exit(1);
    }
}

// Run the initialization
initializeCurrencies(); 