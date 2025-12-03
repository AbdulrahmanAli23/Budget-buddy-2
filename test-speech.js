// Test script for speech analysis functionality
const { analyzeSpeech } = require('./controllers/speechController');

// Mock request and response objects
const mockReq = {
    body: {
        text: "I spent 500 pounds on food and 300 on fuel, and received my 3000-pound salary"
    }
};

const mockRes = {
    json: function (data) {
        console.log('Response:', JSON.stringify(data, null, 2));
    },
    status: function (code) {
        console.log('Status Code:', code);
        return this;
    }
};

// Test the speech analysis
console.log('Testing speech analysis...');
console.log('Input text:', mockReq.body.text);
console.log('---');

analyzeSpeech(mockReq, mockRes);

// Test Arabic text
const mockReqArabic = {
    body: {
        text: "أنفقت 500 جنيه على الطعام و300 على الوقود، واستلمت راتبي 3000 جنيه"
    }
};

console.log('\nTesting Arabic speech analysis...');
console.log('Input text:', mockReqArabic.body.text);
console.log('---');

analyzeSpeech(mockReqArabic, mockRes); 