const axios = require('axios');
const Currency = require('../models/Currency');

class CurrencyService {
    constructor() {
        this.baseCurrency = 'USD';
        this.apiKey = process.env.EXCHANGE_RATE_API_KEY || 'demo';
        this.apiUrl = 'https://api.exchangerate-api.com/v4/latest/';
        this.updateInterval = 24 * 60 * 60 * 1000; // 24 hours
    }

    // Get exchange rates from external API
    async fetchExchangeRates() {
        try {
            const response = await axios.get(`${this.apiUrl}${this.baseCurrency}`);

            if (response.data && response.data.rates) {
                return response.data.rates;
            }

            throw new Error('Invalid API response');
        } catch (error) {
            console.error('Error fetching exchange rates:', error.message);

            // Fallback to default rates if API fails
            return this.getDefaultRates();
        }
    }

    // Default exchange rates (fallback)
    getDefaultRates() {
        return {
            USD: 1.0,
            EUR: 0.85,
            GBP: 0.73,
            JPY: 110.0,
            CAD: 1.25,
            AUD: 1.35,
            CHF: 0.92,
            CNY: 6.45,
            INR: 74.0,
            AED: 3.67,
            SAR: 3.75,
            EGP: 15.7,
            QAR: 3.64,
            KWD: 0.30,
            BHD: 0.38
        };
    }

    // Update all currency exchange rates
    async updateExchangeRates() {
        try {
            const rates = await this.fetchExchangeRates();
            const currencies = await Currency.find({ isActive: true });

            for (const currency of currencies) {
                if (rates[currency.code]) {
                    currency.exchangeRate = rates[currency.code];
                    currency.lastUpdated = new Date();
                    await currency.save();
                }
            }

            console.log('Exchange rates updated successfully');
            return true;
        } catch (error) {
            console.error('Error updating exchange rates:', error);
            return false;
        }
    }

    // Convert amount between currencies
    async convertAmount(amount, fromCurrency, toCurrency) {
        try {
            if (fromCurrency === toCurrency) {
                return amount;
            }

            const from = await Currency.findOne({ code: fromCurrency, isActive: true });
            const to = await Currency.findOne({ code: toCurrency, isActive: true });

            if (!from || !to) {
                throw new Error('Invalid currency code');
            }

            // Convert to base currency first, then to target currency
            const baseAmount = from.convertToBase(amount);
            return to.convertFromBase(baseAmount);
        } catch (error) {
            console.error('Error converting currency:', error);
            return amount; // Return original amount if conversion fails
        }
    }

    // Get user's preferred currency
    async getUserPreferredCurrency(userId) {
        try {
            const User = require('../models/User');
            const user = await User.findById(userId).select('preferredCurrency');
            return user ? user.preferredCurrency : 'USD';
        } catch (error) {
            console.error('Error getting user preferred currency:', error);
            return 'USD';
        }
    }

    // Format amount with currency symbol
    formatAmount(amount, currencyCode) {
        const currencySymbols = {
            USD: '$',
            EUR: '€',
            GBP: '£',
            JPY: '¥',
            CAD: 'C$',
            AUD: 'A$',
            CHF: 'CHF',
            CNY: '¥',
            INR: '₹',
            AED: 'د.إ',
            SAR: 'ر.س',
            EGP: 'ج.م',
            QAR: 'ر.ق',
            KWD: 'د.ك',
            BHD: 'د.ب'
        };

        const symbol = currencySymbols[currencyCode] || currencyCode;
        return `${symbol} ${parseFloat(amount).toFixed(2)}`;
    }

    // Initialize default currencies
    async initializeDefaultCurrencies() {
        const defaultCurrencies = [
            { code: 'USD', name: 'US Dollar', symbol: '$', isBaseCurrency: true, country: 'United States' },
            { code: 'EUR', name: 'Euro', symbol: '€', country: 'European Union' },
            { code: 'GBP', name: 'British Pound', symbol: '£', country: 'United Kingdom' },
            { code: 'JPY', name: 'Japanese Yen', symbol: '¥', country: 'Japan' },
            { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', country: 'Canada' },
            { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', country: 'Australia' },
            { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', country: 'Switzerland' },
            { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', country: 'China' },
            { code: 'INR', name: 'Indian Rupee', symbol: '₹', country: 'India' },
            { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country: 'United Arab Emirates' },
            { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', country: 'Saudi Arabia' },
            { code: 'EGP', name: 'Egyptian Pound', symbol: 'ج.م', country: 'Egypt' },
            { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', country: 'Qatar' },
            { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country: 'Kuwait' },
            { code: 'BHD', name: 'Bahraini Dinar', symbol: 'د.ب', country: 'Bahrain' }
        ];

        for (const currencyData of defaultCurrencies) {
            const existingCurrency = await Currency.findOne({ code: currencyData.code });

            if (!existingCurrency) {
                const rates = await this.fetchExchangeRates();
                currencyData.exchangeRate = rates[currencyData.code] || 1.0;
                currencyData.lastUpdated = new Date();

                await Currency.create(currencyData);
            }
        }

        console.log('Default currencies initialized');
    }

    // Get all active currencies with formatted data
    async getActiveCurrencies() {
        try {
            const currencies = await Currency.getActiveCurrencies();
            return currencies.map(currency => ({
                code: currency.code,
                name: currency.name,
                symbol: currency.symbol,
                exchangeRate: currency.exchangeRate,
                isBaseCurrency: currency.isBaseCurrency,
                country: currency.country,
                flag: currency.flag,
                lastUpdated: currency.lastUpdated
            }));
        } catch (error) {
            console.error('Error getting active currencies:', error);
            return [];
        }
    }

    // Schedule automatic exchange rate updates
    scheduleUpdates() {
        setInterval(() => {
            this.updateExchangeRates();
        }, this.updateInterval);
    }
}

module.exports = new CurrencyService(); 