document.addEventListener('DOMContentLoaded', function() {
    // Theme toggle functionality
    const themeToggle = document.getElementById('themeToggle');
    const toggleDarkMode = document.getElementById('toggleDarkMode');

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        // Update moon/sun icon
        if (toggleDarkMode) {
            toggleDarkMode.innerHTML = newTheme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
        }

        // Show toast notification
        showToast(`Switched to ${newTheme === 'dark' ? 'dark' : 'light'} mode`, 'success');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    if (toggleDarkMode) {
        toggleDarkMode.addEventListener('click', toggleTheme);
    }

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Update initial moon/sun icon
    if (toggleDarkMode) {
        toggleDarkMode.innerHTML = savedTheme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    }

    // Toast Notification System
    function showToast(message, type) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `
            <i class="fas ${icon} toast-icon"></i>
            <span class="toast-message">${message}</span>
        `;

        toastContainer.appendChild(toast);

        // Remove toast after animation
        setTimeout(() => {
            toast.remove();
        }, 3500);
    }

    // Chatbot functionality
    const chatbotMessages = document.getElementById('chatbotMessages');
    const chatbotInput = document.getElementById('chatbotInput');
    const sendButton = document.getElementById('sendMessage');
    const clearChatButton = document.getElementById('clearChat');
    const suggestionButtons = document.querySelectorAll('.suggestion-btn');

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

                // Show toast notification
                showToast('Chat cleared', 'success');
            }
        });
    }

    // Download chat as PDF functionality
    const downloadPDFButton = document.getElementById('downloadPDF');
    if (downloadPDFButton) {
        downloadPDFButton.addEventListener('click', function() {
            // Create a clone of the chat container to modify for PDF
            const chatClone = chatbotMessages.cloneNode(true);

            // Add some styling for the PDF
            chatClone.style.padding = '20px';
            chatClone.style.maxWidth = '800px';
            chatClone.style.margin = '0 auto';
            chatClone.style.backgroundColor = '#fff';
            chatClone.style.color = '#333';

            // Add a title
            const title = document.createElement('h1');
            title.textContent = 'Budget Buddy - Financial Assistant Chat';
            title.style.textAlign = 'center';
            title.style.marginBottom = '20px';
            title.style.color = '#6c5ce7';
            title.style.fontFamily = 'Arial, sans-serif';

            // Add date and time
            const dateTime = document.createElement('p');
            const now = new Date();
            dateTime.textContent = `Date: ${now.toLocaleDateString()} - Time: ${now.toLocaleTimeString()}`;
            dateTime.style.textAlign = 'center';
            dateTime.style.marginBottom = '30px';
            dateTime.style.color = '#666';

            // Create a container for the PDF content
            const pdfContainer = document.createElement('div');
            pdfContainer.appendChild(title);
            pdfContainer.appendChild(dateTime);
            pdfContainer.appendChild(chatClone);

            // Configure PDF options
            const options = {
                margin: [10, 10, 10, 10],
                filename: `Budget_Buddy_Chat_${now.toISOString().split('T')[0]}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Generate PDF
            html2pdf().from(pdfContainer).set(options).save().then(() => {
                showToast('Chat downloaded as PDF', 'success');
            }).catch(error => {
                console.error('Error generating PDF:', error);
                showToast('Error creating PDF file', 'error');
            });
        });
    }

    // No predefined responses - all responses will come from Gemini API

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

            // Show toast notification for successful response
            if (typeof showToast === 'function') {
                showToast('Response received', 'success');
            }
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
                if (typeof showToast === 'function') {
                    showToast('Request timed out', 'error');
                }
            } else {
                if (typeof showToast === 'function') {
                    showToast('Error getting response', 'error');
                }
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
                showToast('Error processing your request', 'error');
            });
        });
    }

    if (chatbotInput) {
        chatbotInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleUserInput().catch(error => {
                    console.error('Error in keypress handler:', error);
                    showToast('Error processing your request', 'error');
                });
            }
        });

        // Focus the input field when the page loads
        chatbotInput.focus();
    }

    // Add event listeners to suggestion buttons
    if (suggestionButtons.length > 0) {
        suggestionButtons.forEach(button => {
            button.addEventListener('click', function() {
                const query = this.getAttribute('data-query');
                chatbotInput.value = query;
                handleUserInput().catch(error => {
                    console.error('Error in suggestion button handler:', error);
                    showToast('Error processing your request', 'error');
                });
            });
        });
    }
});
