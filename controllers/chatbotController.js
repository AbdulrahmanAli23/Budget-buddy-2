const { generateResponse } = require('../utils/geminiService');

/**
 * Display chatbot page
 * @route GET /chatbot
 */
exports.getChatbot = (req, res) => {
  res.render('chatbot', {
    title: 'Budget Assistant | Budget Buddy',
    currentPath: '/chatbot'
  });
};

/**
 * Process user message and send it to Gemini API
 * @route POST /chatbot/message
 */
exports.processMessage = async (req, res) => {
  try {
    console.log('Received chatbot message request');
    console.log('Request body:', req.body);

    // Get message from request body
    const { message } = req.body;

    // Log the message with proper encoding
    console.log('Message (raw):', message);
    console.log('Message (encoded):', encodeURIComponent(message));

    if (!message || message.trim() === '') {
      console.warn('Empty message received');
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    console.log('Processing message:', message);

    // Get response from Gemini API
    const response = await generateResponse(message);
    console.log('Response generated successfully');

    // If response is empty, return error message
    if (!response || response.trim() === '') {
      console.warn('Empty response received from Gemini API');
      return res.status(500).json({
        success: false,
        message: 'Received empty response from AI service'
      });
    }

    console.log('Sending response back to client');
    return res.status(200).json({
      success: true,
      response
    });
  } catch (error) {
    console.error('Error processing chatbot message:', error);
    // Print error details for diagnosis
    if (error.message) console.error('Error message:', error.message);
    if (error.stack) console.error('Error stack:', error.stack);

    return res.status(500).json({
      success: false,
      message: 'Error processing your message',
      error: error.message || 'Unknown error'
    });
  }
};
