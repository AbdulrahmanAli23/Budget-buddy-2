document.addEventListener('DOMContentLoaded', function() {
    // Chatbot functionality
    const chatbotMessages = document.getElementById('dashboardChatMessages');
    const chatbotInput = document.getElementById('dashboardChatInput');
    const sendButton = document.getElementById('dashboardSendMessage');
    const clearChatButton = document.getElementById('dashboardClearChat');

    // Clear chat functionality
    if (clearChatButton) {
        clearChatButton.addEventListener('click', function() {
            // Keep only the first two welcome messages
            const messages = chatbotMessages.querySelectorAll('.message');
            if (messages.length > 2) {
                // Remove all messages except the first two
                for (let i = 2; i < messages.length; i++) {
                    messages[i].remove();
                }

                // Show toast notification if available
                if (typeof showToast === 'function') {
                    showToast('Chat cleared', 'success');
                }
            }
        });
    }

    // Function to get current time
    function getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Function to add a message to the chat
    function addMessage(text, isUser = false) {
        if (!chatbotMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        // Handle multi-line text with line breaks
        const paragraphs = text.split('\n');
        paragraphs.forEach(paragraph => {
            if (paragraph.trim()) {
                const p = document.createElement('p');
                p.textContent = paragraph;
                contentDiv.appendChild(p);
            }
        });

        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = getCurrentTime();

        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        chatbotMessages.appendChild(messageDiv);

        // Scroll to the bottom of the chat
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

        // Add animation
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateY(10px)';

        setTimeout(() => {
            messageDiv.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }, 10);
    }

    // Function to get bot response from the server using Gemini API
    async function getBotResponse(userInput) {
        try {
            console.log('Sending request to chatbot API with input:', userInput);

            const response = await fetch('/chatbot/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: userInput })
            });

            console.log('Response status:', response.status);

            // Log the raw response for debugging
            const responseText = await response.text();
            console.log('Raw response:', responseText);

            // Parse the JSON response
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error('Error parsing JSON response:', parseError);
                return 'Sorry, we received an invalid response from the server. Please try again later.';
            }

            if (response.ok && data.success) {
                console.log('Successful response received');
                return data.response;
            } else {
                console.error('Error getting response from Gemini API:', data.message);
                return `Sorry, an error occurred while processing your request: ${data.message || 'Unknown error'}. Please try again later.`;
            }
        } catch (error) {
            console.error('Error calling chatbot API:', error);
            return 'Sorry, a connection error occurred. Please check your internet connection and try again.';
        }
    }

    // Function to handle user input
    async function handleUserInput() {
        if (!chatbotInput || !chatbotMessages) return;

        const userText = chatbotInput.value.trim();
        if (userText === '') return;

        // Add user message
        addMessage(userText, true);
        chatbotInput.value = '';

        // Disable input and button while processing
        if (chatbotInput) chatbotInput.disabled = true;
        if (sendButton) sendButton.disabled = true;

        // Show typing indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message bot-message typing-indicator';
        typingIndicator.innerHTML = '<div class="message-content"><p>...</p></div>';
        chatbotMessages.appendChild(typingIndicator);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

        // Set a timeout to handle long responses
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Request timed out')), 30000); // 30 seconds timeout
        });

        try {
            // Race between the API call and the timeout
            const botResponse = await Promise.race([
                getBotResponse(userText),
                timeoutPromise
            ]);

            // Remove typing indicator
            if (chatbotMessages.contains(typingIndicator)) {
                chatbotMessages.removeChild(typingIndicator);
            }

            // Add bot response
            addMessage(botResponse);
        } catch (error) {
            console.error('Error in handleUserInput:', error);

            // Remove typing indicator if it still exists
            if (chatbotMessages.contains(typingIndicator)) {
                chatbotMessages.removeChild(typingIndicator);
            }

            // Show appropriate error message based on error type
            let errorMessage = 'Sorry, an error occurred while processing your request. Please try again later.';

            if (error.message === 'Request timed out') {
                errorMessage = 'Sorry, the response took too long. Please try again later.';
            }

            // Add error message to chat
            addMessage(errorMessage);
        } finally {
            // Re-enable input and button
            if (chatbotInput) chatbotInput.disabled = false;
            if (sendButton) sendButton.disabled = false;

            // Focus the input field again
            if (chatbotInput) chatbotInput.focus();
        }
    }

    // Event listeners
    if (sendButton) {
        sendButton.addEventListener('click', () => {
            handleUserInput().catch(error => {
                console.error('Error in click handler:', error);
            });
        });
    }

    if (chatbotInput) {
        chatbotInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleUserInput().catch(error => {
                    console.error('Error in keypress handler:', error);
                });
            }
        });

        // Focus the input field when the page loads
        chatbotInput.focus();
    }
});
