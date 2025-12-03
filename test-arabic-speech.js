// Test script for Arabic speech analysis functionality
const { analyzeSpeech } = require('./controllers/speechController');

// Mock request and response objects
const mockRes = {
    json: function (data) {
        console.log('Response:', JSON.stringify(data, null, 2));
    },
    status: function (code) {
        console.log('Status Code:', code);
        return this;
    }
};

// Test various Arabic text formats
const arabicTests = [
    {
        name: "Standard Arabic with currency after number",
        text: "أنفقت 500 جنيه على الطعام و300 جنيه على الوقود"
    },
    {
        name: "Arabic with currency before number",
        text: "دفعت جنيه 500 على الطعام ودرهم 300 على الوقود"
    },
    {
        name: "Arabic with mixed currency formats",
        text: "اشتريت طعام بـ 150 دولار ودفعت 80 ريال للبنزين"
    },
    {
        name: "Arabic with income",
        text: "استلمت راتبي 3000 جنيه وكسبت 500 يورو من العمل الحر"
    },
    {
        name: "Arabic with just numbers (no currency specified)",
        text: "أنفقت 500 على الطعام و300 على المواصلات"
    },
    {
        name: "Arabic with different food words",
        text: "دفعت 200 جنيه على وجبة غداء و100 على قهوة"
    },
    {
        name: "Arabic with transportation words",
        text: "أنفقت 50 جنيه على أوبر و30 على تاكسي"
    },
    {
        name: "Arabic with shopping words",
        text: "اشتريت ملابس بـ 400 جنيه وتسوقت بـ 200 جنيه"
    }
];

console.log('=== Testing Arabic Speech Analysis ===\n');

arabicTests.forEach((test, index) => {
    console.log(`Test ${index + 1}: ${test.name}`);
    console.log('Input text:', test.text);
    console.log('---');

    const mockReq = {
        body: {
            text: test.text
        }
    };

    analyzeSpeech(mockReq, mockRes);
    console.log('\n' + '='.repeat(50) + '\n');
});

// Test English for comparison
console.log('=== Testing English Speech Analysis ===\n');

const englishTests = [
    {
        name: "Standard English",
        text: "I spent 500 pounds on food and 300 on fuel"
    },
    {
        name: "English with different currencies",
        text: "I bought food for 150 dollars and paid 80 riyals for gas"
    }
];

englishTests.forEach((test, index) => {
    console.log(`English Test ${index + 1}: ${test.name}`);
    console.log('Input text:', test.text);
    console.log('---');

    const mockReq = {
        body: {
            text: test.text
        }
    };

    analyzeSpeech(mockReq, mockRes);
    console.log('\n' + '='.repeat(50) + '\n');
}); 