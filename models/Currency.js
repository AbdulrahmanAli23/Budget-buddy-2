const mongoose = require('mongoose');

const CurrencySchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Currency code is required'],
        unique: true,
        uppercase: true,
        trim: true,
        maxlength: 3
    },
    name: {
        type: String,
        required: [true, 'Currency name is required'],
        trim: true
    },
    symbol: {
        type: String,
        required: [true, 'Currency symbol is required'],
        trim: true,
        maxlength: 5
    },
    exchangeRate: {
        type: Number,
        required: [true, 'Exchange rate is required'],
        default: 1.0
    },
    isBaseCurrency: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    country: {
        type: String,
        trim: true
    },
    flag: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Index for faster queries
CurrencySchema.index({ code: 1 });
CurrencySchema.index({ isActive: 1 });

// Virtual for formatted currency display
CurrencySchema.virtual('formattedSymbol').get(function () {
    return this.symbol || this.code;
});

// Method to convert amount from this currency to base currency
CurrencySchema.methods.convertToBase = function (amount) {
    return amount * this.exchangeRate;
};

// Method to convert amount from base currency to this currency
CurrencySchema.methods.convertFromBase = function (amount) {
    return amount / this.exchangeRate;
};

// Static method to get base currency
CurrencySchema.statics.getBaseCurrency = function () {
    return this.findOne({ isBaseCurrency: true, isActive: true });
};

// Static method to get all active currencies
CurrencySchema.statics.getActiveCurrencies = function () {
    return this.find({ isActive: true }).sort({ code: 1 });
};

// Static method to convert between currencies
CurrencySchema.statics.convertCurrency = async function (amount, fromCurrency, toCurrency) {
    const from = await this.findOne({ code: fromCurrency, isActive: true });
    const to = await this.findOne({ code: toCurrency, isActive: true });

    if (!from || !to) {
        throw new Error('Invalid currency code');
    }

    // Convert to base currency first, then to target currency
    const baseAmount = from.convertToBase(amount);
    return to.convertFromBase(baseAmount);
};

module.exports = mongoose.model('Currency', CurrencySchema); 