const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const fs = require('fs');

/**
 * Service for interacting with the Google Gemini API
 * This service uses the Google Generative AI library to communicate with Gemini models
 */

// Ensure environment variables are loaded
dotenv.config();

// Print information about the API key (without printing the key itself for security)
console.log('Gemini API Key status:', process.env.GEMINI_API_KEY ? 'Configured' : 'Not configured');

// Check if API key exists
if (!process.env.GEMINI_API_KEY) {
  console.warn('⚠️ GEMINI_API_KEY is not defined in environment variables. Gemini service will not work.');
}

let genAI = null;
let model = null;

try {
  // Initialize GoogleGenerativeAI instance using API key
  if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('Gemini AI instance created successfully');

    // Get Gemini model
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('Gemini model initialized successfully');
  }
} catch (error) {
  console.error('Error initializing Gemini AI:', error);
}

/**
 * Send a query to the Gemini model and get a response
 * @param {string} prompt - The query to send to the model
 * @param {Object} options - Additional options for the query
 * @returns {Promise<string>} - Promise with the model's response
 */
async function generateResponse(prompt, options = {}) {
  try {
    console.log('Generating response for prompt:', prompt);

    // Check if model is initialized
    if (!model) {
      console.warn('Gemini model not initialized');
      return 'Sorry, the AI service is currently unavailable. Please check the API settings.';
    }

    // Set up conversation context for the financial assistant
    const financialContext = `You are a smart financial assistant named "Budget Buddy".
    Your specialty is providing financial advice and guidance on budgeting, saving, and expense management.

    IMPORTANT GUIDELINES:
    1. Provide helpful, concise, and friendly answers to users about their financial questions.
    2. Always respond in the same language the user used to ask the question.
    3. If the user asks in Arabic, respond in Arabic. If they ask in English, respond in English.
    4. Tailor your advice to be practical and actionable.
    5. When appropriate, provide step-by-step instructions or numbered lists.
    6. Include specific examples and numbers when relevant.
    7. For budgeting questions, mention the 50/30/20 rule (50% needs, 30% wants, 20% savings).
    8. For saving questions, suggest practical strategies like automatic transfers and cutting unnecessary expenses.
    9. For debt questions, recommend prioritizing high-interest debt first.
    10. If the question is not related to finance or budgeting, politely inform the user that you are a financial assistant and can only help with financial topics.

    PERSONALITY:
    - Be friendly and encouraging
    - Use simple language, avoiding complex financial jargon
    - Be supportive and non-judgmental about financial situations
    - Show enthusiasm about helping users improve their financial health
    - Use emojis occasionally to make your responses more engaging

    Remember that your goal is to help users improve their financial literacy and make better financial decisions.`;

    // Combine conversation context with user query
    const fullPrompt = `${financialContext}\n\nUser question: ${prompt}`;
    console.log('Sending prompt to Gemini API');

    // Set up model options
    const generationConfig = {
      temperature: options.temperature || 0.7,
      topK: options.topK || 40,
      topP: options.topP || 0.95,
      maxOutputTokens: options.maxOutputTokens || 1000,
    };

    // Send query to the model
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      generationConfig,
    });

    console.log('Response received from Gemini API');

    // Extract text from response
    const response = result.response;
    const responseText = response.text();
    console.log('Response text extracted successfully');

    return responseText;
  } catch (error) {
    console.error('Error generating response from Gemini:', error);
    // Print error details for diagnosis
    if (error.message) console.error('Error message:', error.message);
    if (error.stack) console.error('Error stack:', error.stack);

    return 'Sorry, an error occurred while processing your request. Please check the API key and try again later.';
  }
}

/**
 * Analyze invoice image and extract expense data
 * @param {string} imagePath - Path to the uploaded image file
 * @returns {Promise<Object>} - Promise with extracted expense data
 */
async function analyzeInvoiceImage(imagePath) {
  try {
    console.log('Analyzing invoice image:', imagePath);

    // Check if model is initialized
    if (!model) {
      console.warn('Gemini model not initialized');
      throw new Error('AI service is currently unavailable. Please check the API settings.');
    }

    // Check if image file exists
    if (!fs.existsSync(imagePath)) {
      throw new Error('Image file not found');
    }

    // Read image file
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');

    // Create prompt for invoice analysis
    const analysisPrompt = `Analyze this invoice/receipt image and extract the following information in JSON format:
    {
      "amount": "total amount in numbers (e.g., 120.50)",
      "date": "date in YYYY-MM-DD format",
      "category": "expense category (choose from: Housing, Transportation, Food, Utilities, Insurance, Healthcare, Entertainment, Personal, Education, Debt, Other)",
      "description": "brief description of the expense"
    }

    IMPORTANT GUIDELINES:
    1. Extract the total amount from the invoice/receipt
    2. Extract the date and convert it to YYYY-MM-DD format
    3. Determine the most appropriate category based on the merchant/store name and items
    4. Create a brief description based on the merchant name and main items
    5. If you cannot determine a specific date, use today's date
    6. If you cannot determine the amount, return null for amount
    7. Return ONLY valid JSON format, no additional text, no markdown formatting
    8. Do not include \`\`\`json or \`\`\` markers around the JSON
    9. If the image is not a receipt/invoice or is unclear, return an error message

    Categories mapping:
    - Restaurants, cafes, food stores → Food
    - Gas stations, car services → Transportation
    - Grocery stores, supermarkets → Food
    - Clothing stores, shopping malls → Personal
    - Medical services, pharmacies → Healthcare
    - Entertainment venues, cinemas → Entertainment
    - Educational institutions, bookstores → Education
    - Utility companies → Utilities
    - Insurance companies → Insurance
    - Banks, financial services → Debt
    - Housing-related services → Housing
    - Everything else → Other

    Example response format (return exactly like this, no extra formatting):
    {
      "amount": "120.50",
      "date": "2025-06-22",
      "category": "Food",
      "description": "Lunch at KFC"
    }`;

    console.log('Sending image analysis request to Gemini API');

    // Set up model options for image analysis
    const generationConfig = {
      temperature: 0.1, // Lower temperature for more consistent results
      topK: 20,
      topP: 0.8,
      maxOutputTokens: 500,
    };

    // Send image analysis request to the model
    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [
          { text: analysisPrompt },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          }
        ]
      }],
      generationConfig,
    });

    console.log('Image analysis response received from Gemini API');

    // Extract text from response
    const response = result.response;
    const responseText = response.text();
    console.log('Image analysis response text:', responseText);

    // Try to parse JSON response
    try {
      // Clean the response text to remove markdown code blocks if present
      let cleanedResponse = responseText.trim();

      // Remove markdown code blocks if present
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/^```json\s*/, '');
      }
      if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/^```\s*/, '');
      }
      if (cleanedResponse.endsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/\s*```$/, '');
      }

      console.log('Cleaned response:', cleanedResponse);

      const extractedData = JSON.parse(cleanedResponse);

      // Validate extracted data
      if (!extractedData.amount && !extractedData.date && !extractedData.category && !extractedData.description) {
        throw new Error('No valid data extracted from image');
      }

      console.log('Successfully extracted expense data:', extractedData);
      return extractedData;
    } catch (parseError) {
      console.error('Error parsing JSON response:', parseError);
      console.error('Raw response:', responseText);
      throw new Error('Failed to parse extracted data from image');
    }

  } catch (error) {
    console.error('Error analyzing invoice image:', error);
    throw error;
  }
}

module.exports = {
  generateResponse,
  analyzeInvoiceImage
};
