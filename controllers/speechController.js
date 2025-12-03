const Expense = require('../models/Expense');
const Income = require('../models/Income');
const User = require('../models/User');

// Keywords for expense detection (English and Arabic)
const EXPENSE_KEYWORDS = {
    en: ['spent', 'bought', 'purchased', 'paid', 'cost', 'expense', 'billing', 'bill', 'payment'],
    ar: ['أنفقت', 'اشتريت', 'دفعت', 'تكلف', 'مصروف', 'فاتورة', 'دفع']
};

// Keywords for income detection (English and Arabic)
const INCOME_KEYWORDS = {
    en: ['received', 'earned', 'salary', 'income', 'payment', 'bonus', 'commission', 'profit'],
    ar: ['استلمت', 'كسبت', 'راتب', 'دخل', 'دفع', 'مكافأة', 'عمولة', 'ربح']
};

// Common categories mapping (English and Arabic)
const CATEGORIES = {
    en: {
        'food': 'Food',
        'groceries': 'Food',
        'restaurant': 'Food',
        'meal': 'Food',
        'lunch': 'Food',
        'dinner': 'Food',
        'breakfast': 'Food',
        'coffee': 'Food',
        'fuel': 'Transportation',
        'gas': 'Transportation',
        'petrol': 'Transportation',
        'transport': 'Transportation',
        'uber': 'Transportation',
        'taxi': 'Transportation',
        'bus': 'Transportation',
        'train': 'Transportation',
        'salary': 'salary',
        'wage': 'salary',
        'payment': 'Other',
        'shopping': 'Shopping',
        'clothes': 'Shopping',
        'electronics': 'Shopping',
        'entertainment': 'Entertainment',
        'movie': 'Entertainment',
        'cinema': 'Entertainment',
        'health': 'Healthcare',
        'medical': 'Healthcare',
        'doctor': 'Healthcare',
        'medicine': 'Healthcare',
        'rent': 'Housing',
        'house': 'Housing',
        'home': 'Housing',
        'electricity': 'Utilities',
        'water': 'Utilities',
        'internet': 'Utilities',
        'phone': 'Utilities',
        'gift': 'gift',
        'donation': 'gift',
        'investment': 'investment',
        'stock': 'investment',
        'freelance': 'freelance',
        'bonus': 'Other',
        'commission': 'Other'
    },
    ar: {
        'طعام': 'Food',
        'مأكولات': 'Food',
        'مطعم': 'Food',
        'وجبة': 'Food',
        'غداء': 'Food',
        'عشاء': 'Food',
        'إفطار': 'Food',
        'قهوة': 'Food',
        'وقود': 'Transportation',
        'بنزين': 'Transportation',
        'مواصلات': 'Transportation',
        'أوبر': 'Transportation',
        'تاكسي': 'Transportation',
        'باص': 'Transportation',
        'قطار': 'Transportation',
        'راتب': 'salary',
        'أجر': 'salary',
        'دفع': 'Other',
        'تسوق': 'Shopping',
        'ملابس': 'Shopping',
        'إلكترونيات': 'Shopping',
        'ترفيه': 'Entertainment',
        'سينما': 'Entertainment',
        'فيلم': 'Entertainment',
        'صحة': 'Healthcare',
        'طبيب': 'Healthcare',
        'دواء': 'Healthcare',
        'إيجار': 'Housing',
        'بيت': 'Housing',
        'منزل': 'Housing',
        'كهرباء': 'Utilities',
        'ماء': 'Utilities',
        'إنترنت': 'Utilities',
        'هاتف': 'Utilities',
        'هدية': 'gift',
        'تبرع': 'gift',
        'استثمار': 'investment',
        'عمل حر': 'freelance',
        'مكافأة': 'Other',
        'عمولة': 'Other'
    }
};

// Currency detection patterns
const CURRENCY_PATTERNS = {
    en: {
        'pound': 'GBP',
        'pounds': 'GBP',
        'dollar': 'USD',
        'dollars': 'USD',
        'euro': 'EUR',
        'euros': 'EUR',
        'dirham': 'AED',
        'dirhams': 'AED',
        'riyal': 'SAR',
        'riyals': 'SAR',
        'dinar': 'KWD',
        'dinars': 'KWD'
    },
    ar: {
        'جنيه': 'GBP',
        'جنيهات': 'GBP',
        'دولار': 'USD',
        'دولارات': 'USD',
        'يورو': 'EUR',
        'درهم': 'AED',
        'دراهم': 'AED',
        'ريال': 'SAR',
        'ريالات': 'SAR',
        'دينار': 'KWD',
        'دنانير': 'KWD'
    }
};

// Function to detect language
function detectLanguage(text) {
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    return arabicPattern.test(text) ? 'ar' : 'en';
}

// Function to extract amounts from text
function extractAmounts(text, language) {
    const amounts = [];
    const usedPositions = new Set(); // Track used positions to avoid duplicates

    console.log('Extracting amounts from text:', text);
    console.log('Language:', language);

    // English number patterns
    const englishPatterns = [
        /(\d+(?:\.\d{1,2})?)\s*(pound|pounds|dollar|dollars|euro|euros|dirham|dirhams|riyal|riyals|dinar|dinars)/gi,
        /(\d+(?:\.\d{1,2})?)\s*(gbp|usd|eur|aed|sar|kwd)/gi
    ];

    // Arabic number patterns - improved to handle different formats
    const arabicPatterns = [
        // Standard Arabic numbers with currency names (most specific)
        /(\d+(?:\.\d{1,2})?)\s*(جنيه|جنيهات|دولار|دولارات|يورو|درهم|دراهم|ريال|ريالات|دينار|دنانير)/gi,
        // Arabic numbers with currency codes
        /(\d+(?:\.\d{1,2})?)\s*(gbp|usd|eur|aed|sar|kwd)/gi,
        // Numbers followed by Arabic currency words (different word order)
        /(جنيه|جنيهات|دولار|دولارات|يورو|درهم|دراهم|ريال|ريالات|دينار|دنانير)\s*(\d+(?:\.\d{1,2})?)/gi
    ];

    const patterns = language === 'ar' ? arabicPatterns : englishPatterns;

    patterns.forEach((pattern, index) => {
        let match;
        while ((match = pattern.exec(text)) !== null) {
            let amount, currencyText;

            if (index === 2) {
                // For Arabic patterns with currency first
                currencyText = match[1].toLowerCase();
                amount = parseFloat(match[2]);
            } else {
                amount = parseFloat(match[1]);
                currencyText = match[2] ? match[2].toLowerCase() : '';
            }

            // Check if this position is already used (avoid duplicates)
            const position = match.index;
            if (usedPositions.has(position)) {
                continue;
            }
            usedPositions.add(position);

            // Map currency text to currency code
            let currency = 'USD'; // default
            if (CURRENCY_PATTERNS[language] && CURRENCY_PATTERNS[language][currencyText]) {
                currency = CURRENCY_PATTERNS[language][currencyText];
            } else if (CURRENCY_PATTERNS.en[currencyText]) {
                currency = CURRENCY_PATTERNS.en[currencyText];
            } else if (language === 'ar' && !currencyText) {
                // Default to GBP for Arabic if no currency specified
                currency = 'GBP';
            }

            console.log('Found amount:', { amount, currency, originalText: match[0] });
            amounts.push({ amount, currency, originalText: match[0] });
        }
    });

    // If no amounts found with currency, try to find just numbers
    if (amounts.length === 0) {
        const numberPattern = /(\d+(?:\.\d{1,2})?)/g;
        let match;
        while ((match = numberPattern.exec(text)) !== null) {
            const position = match.index;
            if (usedPositions.has(position)) {
                continue;
            }
            usedPositions.add(position);

            const amount = parseFloat(match[1]);
            const currency = language === 'ar' ? 'GBP' : 'USD';

            console.log('Found number only:', { amount, currency, originalText: match[0] });
            amounts.push({ amount, currency, originalText: match[0] });
        }
    }

    console.log('Total amounts found:', amounts.length);
    return amounts;
}

// Function to extract categories from text
function extractCategories(text, language) {
    const categories = [];
    const textLower = text.toLowerCase();

    console.log('Extracting categories from:', text);
    console.log('Language:', language);

    const categoryMap = CATEGORIES[language] || CATEGORIES.en;

    // Check for exact matches first
    for (const [keyword, category] of Object.entries(categoryMap)) {
        if (textLower.includes(keyword.toLowerCase())) {
            console.log(`Found category '${category}' for keyword '${keyword}'`);
            categories.push(category);
        }
    }

    // If no categories found, try to infer from context
    if (categories.length === 0) {
        const inferredCategory = inferCategoryFromContext(text, language);
        if (inferredCategory) {
            console.log(`Inferred category: ${inferredCategory}`);
            categories.push(inferredCategory);
        }
    }

    // Return the first category found, or 'Other' as fallback
    return categories.length > 0 ? categories[0] : 'Other';
}

// Function to infer category from context
function inferCategoryFromContext(text, language) {
    const textLower = text.toLowerCase();

    // Context-based inference patterns
    const contextPatterns = {
        'Food': {
            ar: ['أكل', 'شرب', 'مطعم', 'كافيه', 'سوبر ماركت', 'بقالة'],
            en: ['eat', 'drink', 'restaurant', 'cafe', 'supermarket', 'grocery']
        },
        'Transportation': {
            ar: ['سيارة', 'مواصلات', 'سفر', 'تنقل'],
            en: ['car', 'transport', 'travel', 'commute']
        },
        'Housing': {
            ar: ['بيت', 'شقة', 'سكن'],
            en: ['house', 'apartment', 'home', 'rent']
        },
        'Utilities': {
            ar: ['كهرباء', 'ماء', 'غاز', 'إنترنت'],
            en: ['electricity', 'water', 'gas', 'internet', 'utility']
        },
        'Healthcare': {
            ar: ['صحة', 'علاج', 'دواء', 'طبيب'],
            en: ['health', 'medical', 'medicine', 'doctor']
        },
        'Entertainment': {
            ar: ['ترفيه', 'سينما', 'فيلم', 'لعب'],
            en: ['entertainment', 'cinema', 'movie', 'game']
        },
        'Shopping': {
            ar: ['تسوق', 'شراء', 'ملابس', 'أحذية'],
            en: ['shopping', 'buy', 'clothes', 'shoes']
        },
        'salary': {
            ar: ['راتب', 'أجر', 'عمل'],
            en: ['salary', 'wage', 'work', 'job']
        },
        'Other': {
            ar: ['أخرى', 'متنوع', 'عام'],
            en: ['other', 'misc', 'general']
        }
    };

    for (const [category, patterns] of Object.entries(contextPatterns)) {
        const langPatterns = patterns[language] || patterns.en;
        for (const pattern of langPatterns) {
            if (textLower.includes(pattern.toLowerCase())) {
                return category;
            }
        }
    }

    return null;
}

// Function to classify transaction type
function classifyTransaction(text, language) {
    const textLower = text.toLowerCase();

    // Check for expense keywords
    const expenseKeywords = EXPENSE_KEYWORDS[language] || EXPENSE_KEYWORDS.en;
    for (const keyword of expenseKeywords) {
        if (textLower.includes(keyword.toLowerCase())) {
            return 'expense';
        }
    }

    // Check for income keywords
    const incomeKeywords = INCOME_KEYWORDS[language] || INCOME_KEYWORDS.en;
    for (const keyword of incomeKeywords) {
        if (textLower.includes(keyword.toLowerCase())) {
            return 'income';
        }
    }

    // Default to expense if no clear indication
    // This handles cases like "500 جنيه على السيارة" where no verb is present
    return 'expense';
}

// Main speech analysis function
const analyzeSpeech = async (req, res) => {
    try {
        const { text, language } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: 'No text provided for analysis'
            });
        }

        console.log('Analyzing speech:', { text, language });

        // Detect language if not provided
        const detectedLanguage = language || detectLanguage(text);
        console.log('Detected language:', detectedLanguage);

        // Split text into multiple transactions if it contains multiple amounts
        const transactions = splitIntoMultipleTransactions(text, detectedLanguage);
        console.log('Split transactions:', transactions);

        // Analyze each transaction
        const results = [];
        for (const transactionText of transactions) {
            const analysis = analyzeSingleTransaction(transactionText, detectedLanguage);
            if (analysis) {
                results.push(analysis);
            }
        }

        console.log('Analysis results:', results);

        if (results.length === 0) {
            return res.json({
                success: false,
                message: 'No financial transactions detected in the speech',
                data: []
            });
        }

        res.json({
            success: true,
            message: `Detected ${results.length} transaction(s)`,
            data: results
        });

    } catch (error) {
        console.error('Error analyzing speech:', error);
        res.status(500).json({
            success: false,
            message: 'Error analyzing speech'
        });
    }
};

// Function to split text into multiple transactions
function splitIntoMultipleTransactions(text, language) {
    const transactions = [];

    // Remove extra spaces and normalize
    text = text.trim().replace(/\s+/g, ' ');

    // Split by common Arabic and English conjunctions
    const conjunctions = language === 'ar'
        ? ['و', 'ثم', 'بعدها', 'كمان', 'أيضاً', 'أيضا']
        : ['and', 'then', 'also', 'plus', 'as well as', 'in addition'];

    // First, try to split by conjunctions
    let parts = [text];
    conjunctions.forEach(conjunction => {
        const newParts = [];
        parts.forEach(part => {
            const splitParts = part.split(conjunction);
            newParts.push(...splitParts);
        });
        parts = newParts;
    });

    // Clean up parts and filter empty ones
    parts = parts.map(part => part.trim()).filter(part => part.length > 0);

    // If we have multiple parts, analyze each one
    if (parts.length > 1) {
        return parts;
    }

    // If no conjunctions found, check if there are multiple amounts
    const amounts = extractAmounts(text, language);
    if (amounts.length > 1) {
        // Try to split by looking for patterns around amounts
        return splitByAmounts(text, amounts, language);
    }

    // Single transaction
    return [text];
}

// Function to split text by amounts when multiple amounts are found
function splitByAmounts(text, amounts, language) {
    const parts = [];

    // Sort amounts by position in text
    const amountsWithPositions = amounts.map(amount => {
        const position = text.indexOf(amount.amount.toString());
        return { ...amount, position };
    }).sort((a, b) => a.position - b.position);

    console.log('Amounts with positions:', amountsWithPositions);

    // Split text around amounts
    for (let i = 0; i < amountsWithPositions.length; i++) {
        const amount = amountsWithPositions[i];
        const amountStr = amount.amount.toString();

        // Find the context around this amount
        const amountIndex = text.indexOf(amountStr);
        if (amountIndex === -1) continue;

        // Look for the start of this transaction (look backwards for keywords)
        let startIndex = amountIndex;
        const keywords = language === 'ar'
            ? ['صرفت', 'أنفقت', 'دفعت', 'اشتريت', 'استلمت', 'كسبت', 'راتب', 'دخل']
            : ['spent', 'bought', 'paid', 'received', 'earned', 'salary', 'income'];

        for (const keyword of keywords) {
            const keywordIndex = text.lastIndexOf(keyword, amountIndex);
            if (keywordIndex !== -1 && keywordIndex < startIndex) {
                startIndex = keywordIndex;
            }
        }

        // Look for the end of this transaction (look for next amount or end of text)
        let endIndex = text.length;
        if (i < amountsWithPositions.length - 1) {
            const nextAmount = amountsWithPositions[i + 1];
            const nextAmountStr = nextAmount.amount.toString();
            const nextAmountIndex = text.indexOf(nextAmountStr, amountIndex + amountStr.length);
            if (nextAmountIndex !== -1) {
                endIndex = nextAmountIndex;
            }
        }

        // Extract the transaction text
        const transactionText = text.substring(startIndex, endIndex).trim();
        if (transactionText.length > 0) {
            parts.push(transactionText);
        }
    }

    // If we couldn't split properly, try a simpler approach
    if (parts.length === 0) {
        // Split by amounts and try to reconstruct meaningful parts
        const amountStrings = amountsWithPositions.map(a => a.amount.toString());
        let currentText = text;

        for (let i = 0; i < amountStrings.length; i++) {
            const amountStr = amountStrings[i];
            const amountIndex = currentText.indexOf(amountStr);

            if (amountIndex !== -1) {
                // Find the context before this amount
                let contextStart = amountIndex;
                const conjunctions = language === 'ar' ? ['و', 'ثم', 'بعدها'] : ['and', 'then', 'also'];

                for (const conj of conjunctions) {
                    const conjIndex = currentText.lastIndexOf(conj, amountIndex);
                    if (conjIndex !== -1 && conjIndex < contextStart) {
                        contextStart = conjIndex + conj.length;
                    }
                }

                // Extract the part from context start to amount + some words after
                const wordsAfter = 10; // Number of words to include after amount
                const textAfterAmount = currentText.substring(amountIndex + amountStr.length);
                const words = textAfterAmount.split(' ').slice(0, wordsAfter).join(' ');
                const transactionText = currentText.substring(contextStart, amountIndex + amountStr.length + words.length).trim();

                if (transactionText.length > 0) {
                    parts.push(transactionText);
                }

                // Remove this part from currentText
                currentText = currentText.substring(amountIndex + amountStr.length + words.length);
            }
        }
    }

    return parts.length > 0 ? parts : [text];
}

// Function to analyze a single transaction
function analyzeSingleTransaction(text, language) {
    console.log('Analyzing single transaction:', text);

    // Extract amounts
    const amounts = extractAmounts(text, language);
    if (amounts.length === 0) {
        console.log('No amounts found in transaction');
        return null;
    }

    // Use the first amount (or the largest if multiple)
    const amount = amounts.reduce((max, curr) => curr.amount > max.amount ? curr : max);

    // Classify transaction type
    const transactionType = classifyTransaction(text, language);

    // Extract category
    const category = extractCategories(text, language);

    console.log('Transaction analysis:', {
        text,
        type: transactionType,
        category,
        amount: amount.amount,
        currency: amount.currency
    });

    return {
        type: transactionType,
        category: category,
        amount: amount.amount,
        currency: amount.currency,
        description: text,
        originalText: text
    };
}

// Function to save transactions
const saveTransactions = async (req, res) => {
    try {
        const { transactions } = req.body;
        const userId = req.session.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }

        if (!Array.isArray(transactions) || transactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Transactions array is required'
            });
        }

        const savedTransactions = [];
        const errors = [];

        for (const transaction of transactions) {
            try {
                if (transaction.type === 'expense') {
                    const expense = new Expense({
                        user: userId,
                        description: transaction.description,
                        amount: transaction.amount,
                        currency: transaction.currency,
                        amountInBaseCurrency: transaction.amount, // You might want to convert this
                        category: transaction.category,
                        date: new Date(),
                        paymentMethod: 'cash'
                    });

                    await expense.save();
                    savedTransactions.push({ type: 'expense', id: expense._id, data: expense });

                } else if (transaction.type === 'income') {
                    const income = new Income({
                        user: userId,
                        amount: transaction.amount,
                        currency: transaction.currency,
                        amountInBaseCurrency: transaction.amount, // You might want to convert this
                        category: transaction.category,
                        description: transaction.description,
                        date: new Date()
                    });

                    await income.save();
                    savedTransactions.push({ type: 'income', id: income._id, data: income });
                }
            } catch (error) {
                console.error('Error saving transaction:', error);
                errors.push({
                    transaction,
                    error: error.message
                });
            }
        }

        res.json({
            success: true,
            saved: savedTransactions,
            errors: errors,
            message: `Successfully saved ${savedTransactions.length} transactions`
        });

    } catch (error) {
        console.error('Save transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Error saving transactions'
        });
    }
};

module.exports = {
    analyzeSpeech,
    saveTransactions
}; 