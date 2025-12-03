class VoiceInput {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isRecording = false;
        this.isSupported = false;
        this.currentLanguage = 'en';
        this.currentPage = 1;
        this.transactionsPerPage = 10;
        this.paginationData = null;
        this.transcribedText = '';
        this.analysisResults = null;

        this.init();
    }

    init() {
        // Check if Web Speech API is supported
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            this.isSupported = true;
            this.setupRecognition();
        } else {
            console.error('Web Speech API is not supported in this browser');
            this.showError('Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.');
        }

        // Set language based on user preference or detect from page
        this.currentLanguage = this.detectLanguage();
        console.log('Detected language:', this.currentLanguage);

        // Add touch event listeners for better mobile support
        this.setupTouchEvents();

        // Load voice transactions
        this.loadVoiceTransactions();

        // Bind pagination events with a small delay to ensure DOM is ready
        setTimeout(() => {
            this.bindEvents();
        }, 100);
    }

    setupTouchEvents() {
        const recordBtn = document.getElementById('voiceRecordBtn');
        if (!recordBtn) return;

        // Mouse events for desktop
        recordBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.startRecording();
        });

        recordBtn.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.stopRecording();
        });

        // Touch events for mobile
        recordBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startRecording();
        }, { passive: false });

        recordBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopRecording();
        }, { passive: false });

        // Prevent context menu on long press
        recordBtn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        // Handle mouse leave to stop recording if user drags away
        recordBtn.addEventListener('mouseleave', (e) => {
            if (this.isRecording) {
                this.stopRecording();
            }
        });

        // Setup language selector
        this.setupLanguageSelector();
    }

    setupLanguageSelector() {
        const languageSelect = document.getElementById('languageSelect');
        if (!languageSelect) return;

        languageSelect.addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });
    }

    detectLanguage() {
        // Check if page has Arabic content or RTL direction
        const hasArabicContent = document.documentElement.lang === 'ar' ||
            document.documentElement.dir === 'rtl' ||
            document.querySelector('[lang="ar"]') ||
            document.querySelector('[dir="rtl"]');

        // Check for Arabic text in the page
        const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
        const hasArabicText = arabicPattern.test(document.body.textContent);

        if (hasArabicContent || hasArabicText) {
            return 'ar';
        }

        return 'en';
    }

    setupRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();

        // Configure recognition settings
        this.recognition.continuous = true;
        this.recognition.interimResults = true;

        // Set language with fallback options for Arabic
        if (this.currentLanguage === 'ar') {
            // Try different Arabic language codes
            const arabicLanguages = ['ar-SA', 'ar-EG', 'ar-AE', 'ar-KW', 'ar-QA', 'ar-BH', 'ar-OM', 'ar-JO', 'ar-LB', 'ar-SY', 'ar-IQ', 'ar-PS', 'ar-LY', 'ar-DZ', 'ar-MA', 'ar-TN', 'ar-SD', 'ar-MR', 'ar-TD', 'ar-KM', 'ar-DJ', 'ar-SO', 'ar-ER', 'ar-ET'];

            // Check which Arabic language is supported
            const supportedLanguage = this.getSupportedLanguage(arabicLanguages);
            this.recognition.lang = supportedLanguage || 'ar-SA';
            console.log('Using Arabic language:', this.recognition.lang);
        } else {
            this.recognition.lang = 'en-US';
        }

        this.recognition.maxAlternatives = 1;

        // Event handlers
        this.recognition.onstart = () => {
            this.isRecording = true;
            this.updateUI();
        };

        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            this.transcribedText = finalTranscript;
            this.updateTranscriptionDisplay(finalTranscript, interimTranscript);

            // Log for debugging
            if (finalTranscript) {
                console.log('Final transcript:', finalTranscript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.isRecording = false;
            this.updateUI();

            let errorMessage = 'Speech recognition error occurred.';
            if (this.currentLanguage === 'ar') {
                errorMessage = 'حدث خطأ في التعرف على الكلام.';
            }

            // Provide specific error messages
            if (event.error === 'not-allowed') {
                errorMessage = this.currentLanguage === 'ar' ?
                    'يرجى السماح بالوصول إلى الميكروفون' :
                    'Please allow microphone access';
            } else if (event.error === 'no-speech') {
                errorMessage = this.currentLanguage === 'ar' ?
                    'لم يتم اكتشاف أي كلام' :
                    'No speech detected';
            } else if (event.error === 'audio-capture') {
                errorMessage = this.currentLanguage === 'ar' ?
                    'مشكلة في التقاط الصوت' :
                    'Audio capture problem';
            }

            this.showError(errorMessage);
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            this.updateUI();
        };
    }

    getSupportedLanguage(languages) {
        // For now, return the first language as most browsers support ar-SA
        // In a real implementation, you might want to test each language
        return languages[0];
    }

    changeLanguage(language) {
        if (this.isRecording) {
            this.stopRecording();
        }

        this.currentLanguage = language === 'auto' ? this.detectLanguage() : language;
        console.log('Language changed to:', this.currentLanguage);

        // Reinitialize recognition with new language
        this.setupRecognition();

        // Update UI
        this.updateUI();

        // Show confirmation
        const message = this.currentLanguage === 'ar' ?
            'تم تغيير اللغة إلى العربية' :
            'Language changed to English';
        this.showSuccess(message);
    }

    startRecording() {
        if (!this.isSupported) {
            this.showError('Voice input is not supported in your browser.');
            return;
        }

        if (this.isRecording) {
            return; // Already recording
        }

        // Clear previous results
        this.clearPreviousResults();

        try {
            this.recognition.start();
            this.isRecording = true;
            this.updateUI();
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            this.showError('Failed to start voice recording. Please try again.');
        }
    }

    stopRecording() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
            this.isRecording = false;
            this.updateUI();

            // Automatically analyze the speech after stopping
            if (this.transcribedText && this.transcribedText.trim()) {
                setTimeout(() => {
                    this.analyzeSpeech();
                }, 500); // Small delay to ensure recognition has finished
            } else {
                this.showError(this.currentLanguage === 'ar' ? 'لم يتم اكتشاف أي كلام' : 'No speech detected');
            }
        }
    }

    async analyzeSpeech() {
        if (!this.transcribedText.trim()) {
            console.log('No speech to analyze');
            return;
        }

        // Show loading and hide transcription
        const loading = document.getElementById('voiceLoading');
        const transcription = document.getElementById('transcription');
        if (loading) loading.style.display = 'flex';
        if (transcription) transcription.style.display = 'none';

        try {
            const response = await fetch('/api/analyze-speech', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: this.transcribedText,
                    language: this.currentLanguage
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('Analysis result:', result);

            if (result.success) {
                this.handleAnalysisResult(result);
            } else {
                this.showNotification(result.message || 'Analysis failed', 'error');
            }
        } catch (error) {
            console.error('Error analyzing speech:', error);
            this.showNotification('Error analyzing speech. Please try again.', 'error');
        } finally {
            // Hide loading
            if (loading) loading.style.display = 'none';
        }
    }

    async saveTransactions() {
        if (!this.analysisResults || this.analysisResults.length === 0) {
            this.showError(this.currentLanguage === 'ar' ? 'لا توجد معاملات للحفظ' : 'No transactions to save');
            return;
        }

        try {
            this.showLoading(true);

            const response = await fetch('/api/save-transactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ transactions: this.analysisResults })
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess(this.currentLanguage === 'ar' ?
                    `تم حفظ ${result.saved.length} معاملة بنجاح` :
                    `Successfully saved ${result.saved.length} transactions`);

                // Clear the form
                this.clearForm();

                // Reload the page to show new transactions
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Error saving transactions:', error);
            this.showError(this.currentLanguage === 'ar' ? 'خطأ في حفظ المعاملات' : 'Error saving transactions');
        } finally {
            this.showLoading(false);
        }
    }

    displayResults(transactions) {
        const resultsContainer = document.getElementById('voiceResults');
        if (!resultsContainer) return;

        let html = `
      <div class="voice-results-header">
        <h3>${this.currentLanguage === 'ar' ? 'النتائج المحللة' : 'Analyzed Results'}</h3>
        <p class="original-text">"${this.transcribedText}"</p>
      </div>
      <div class="transactions-list">
    `;

        transactions.forEach((transaction, index) => {
            const typeClass = transaction.type === 'expense' ? 'expense' : 'income';
            const typeIcon = transaction.type === 'expense' ? 'fa-arrow-down' : 'fa-arrow-up';
            const typeText = transaction.type === 'expense' ?
                (this.currentLanguage === 'ar' ? 'مصروف' : 'Expense') :
                (this.currentLanguage === 'ar' ? 'دخل' : 'Income');

            html += `
        <div class="transaction-item ${typeClass}" data-index="${index}">
          <div class="transaction-icon">
            <i class="fas ${typeIcon}"></i>
          </div>
          <div class="transaction-details">
            <div class="transaction-type">${typeText}</div>
            <div class="transaction-category">${transaction.category}</div>
            <div class="transaction-amount">${transaction.currency} ${transaction.amount.toFixed(2)}</div>
          </div>
          <div class="transaction-actions">
            <button class="btn btn-sm btn-edit" onclick="voiceInput.editTransaction(${index})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-delete" onclick="voiceInput.removeTransaction(${index})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
        });

        html += `
      </div>
      <div class="voice-actions">
        <button class="btn btn-secondary" onclick="voiceInput.clearForm()">
          ${this.currentLanguage === 'ar' ? 'إلغاء' : 'Cancel'}
        </button>
        <button class="btn btn-primary" onclick="voiceInput.saveTransactions()">
          <i class="fas fa-save"></i> ${this.currentLanguage === 'ar' ? 'حفظ المعاملات' : 'Save Transactions'}
        </button>
      </div>
    `;

        resultsContainer.innerHTML = html;
        resultsContainer.style.display = 'block';
    }

    editTransaction(index) {
        const transaction = this.analysisResults[index];
        if (!transaction) return;

        // Create edit form
        const editForm = document.createElement('div');
        editForm.className = 'edit-transaction-form';
        editForm.innerHTML = `
            <div class="edit-form-header">
                <h4>تعديل المعاملة</h4>
                <button class="close-form" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <form onsubmit="voiceInput.updateTransaction(${index}, event)">
                <div class="form-group">
                    <label>المبلغ:</label>
                    <input type="number" step="0.01" value="${transaction.amount}" name="amount" required>
                </div>
                <div class="form-group">
                    <label>الفئة:</label>
                    <select name="category" required>
                        <option value="Food" ${transaction.category === 'Food' ? 'selected' : ''}>طعام</option>
                        <option value="Transportation" ${transaction.category === 'Transportation' ? 'selected' : ''}>مواصلات</option>
                        <option value="Housing" ${transaction.category === 'Housing' ? 'selected' : ''}>سكن</option>
                        <option value="Utilities" ${transaction.category === 'Utilities' ? 'selected' : ''}>خدمات</option>
                        <option value="Healthcare" ${transaction.category === 'Healthcare' ? 'selected' : ''}>صحة</option>
                        <option value="Entertainment" ${transaction.category === 'Entertainment' ? 'selected' : ''}>ترفيه</option>
                        <option value="Shopping" ${transaction.category === 'Shopping' ? 'selected' : ''}>تسوق</option>
                        <option value="Other" ${transaction.category === 'Other' ? 'selected' : ''}>أخرى</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>النوع:</label>
                    <select name="type" required>
                        <option value="expense" ${transaction.type === 'expense' ? 'selected' : ''}>مصروف</option>
                        <option value="income" ${transaction.type === 'income' ? 'selected' : ''}>دخل</option>
                    </select>
                </div>
                <div class="form-actions">
                    <button type="submit" class="save-btn">حفظ التعديلات</button>
                    <button type="button" class="cancel-btn" onclick="this.parentElement.parentElement.parentElement.remove()">إلغاء</button>
                </div>
            </form>
        `;

        document.body.appendChild(editForm);

        // Show with animation
        setTimeout(() => {
            editForm.classList.add('show');
        }, 100);
    }

    updateTransaction(index, event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const updatedTransaction = {
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            type: formData.get('type'),
            currency: this.analysisResults[index].currency
        };

        // Update the transaction
        this.analysisResults[index] = updatedTransaction;

        // Close form
        form.parentElement.parentElement.remove();

        // Update display
        this.updateTransactionDisplay();

        // Show success message
        this.showNotification('تم تحديث المعاملة بنجاح', 'success');
    }

    deleteTransaction(index) {
        const transaction = this.analysisResults[index];
        if (!transaction) return;

        // Remove the transaction
        this.analysisResults.splice(index, 1);

        // Update display
        this.updateTransactionDisplay();

        // Show success message
        this.showNotification('تم حذف المعاملة', 'success');
    }

    removeTransaction(index) {
        if (confirm(this.currentLanguage === 'ar' ? 'هل أنت متأكد من حذف هذه المعاملة؟' : 'Are you sure you want to remove this transaction?')) {
            this.analysisResults.splice(index, 1);
            this.displayResults(this.analysisResults);
        }
    }

    clearForm() {
        this.transcribedText = '';
        this.analysisResults = null;
        this.updateTranscriptionDisplay('', '');

        const resultsContainer = document.getElementById('voiceResults');
        if (resultsContainer) {
            resultsContainer.style.display = 'none';
        }

        this.updateUI();
    }

    updateTranscriptionDisplay(final, interim) {
        const transcriptionElement = document.getElementById('transcription');
        const transcriptionText = document.querySelector('.transcription-text');
        if (!transcriptionElement || !transcriptionText) return;

        if (this.isRecording) {
            // Show transcription during recording
            transcriptionElement.style.display = 'block';
            transcriptionText.textContent = final || interim || 'Listening...';
            transcriptionText.style.fontStyle = interim ? 'italic' : 'normal';

            if (final) {
                this.transcribedText = final;
                console.log('Final transcript:', final);
            }
        } else {
            // Hide transcription when not recording
            transcriptionElement.style.display = 'none';
        }
    }

    updateUI() {
        const recordBtn = document.getElementById('voiceRecordBtn');
        const loading = document.getElementById('voiceLoading');
        const transcription = document.getElementById('transcription');

        if (this.isRecording) {
            recordBtn.classList.add('recording');
            loading.style.display = 'none';
            // Transcription will be shown by updateTranscriptionDisplay
        } else {
            recordBtn.classList.remove('recording');
            loading.style.display = 'none';
            // Hide transcription when not recording
            if (transcription) {
                transcription.style.display = 'none';
            }
        }
    }

    speak(text) {
        if (this.synthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = this.currentLanguage === 'ar' ? 'ar-SA' : 'en-US';
            utterance.volume = 0.5;
            this.synthesis.speak(utterance);
        }
    }

    showLoading(show) {
        const loadingElement = document.getElementById('voiceLoading');
        if (loadingElement) {
            loadingElement.style.display = show ? 'block' : 'none';
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    clearPreviousResults() {
        // Clear previous transcription and results
        this.transcribedText = '';
        this.analysisResults = null;

        // Clear the results display
        const resultsContainer = document.getElementById('voiceResults');
        if (resultsContainer) {
            resultsContainer.innerHTML = '';
        }
    }

    handleAnalysisResult(result) {
        if (result.data && Array.isArray(result.data) && result.data.length > 0) {
            const transactions = result.data;

            // Store transactions for potential saving
            this.analysisResults = transactions;

            // Display transactions with options
            this.displayTransactionResults(transactions);

        } else {
            this.showNotification(
                result.message || 'Analysis completed but no transactions detected',
                'info'
            );
        }
    }

    displayTransactionResults(transactions) {
        // Create results container
        const resultsContainer = document.createElement('div');
        resultsContainer.className = 'transaction-results';
        resultsContainer.innerHTML = `
            <div class="results-header">
                <h3>${transactions.length > 1 ? 'المعاملات المكتشفة' : 'المعاملة المكتشفة'}</h3>
                <button class="close-results" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="transactions-list">
                ${transactions.map((transaction, index) => `
                    <div class="transaction-item" data-index="${index}">
                        <div class="transaction-info">
                            <div class="transaction-type ${transaction.type}">
                                <i class="fas fa-${transaction.type === 'expense' ? 'arrow-down' : 'arrow-up'}"></i>
                                ${transaction.type === 'expense' ? 'مصروف' : 'دخل'}
                            </div>
                            <div class="transaction-details">
                                <div class="transaction-amount">
                                    ${transaction.amount} ${transaction.currency}
                                </div>
                                <div class="transaction-category">
                                    ${transaction.category}
                                </div>
                            </div>
                        </div>
                        <div class="transaction-actions">
                            <button class="action-btn save-btn" onclick="voiceInput.saveSingleTransaction(${index})">
                                <i class="fas fa-save"></i> حفظ
                            </button>
                            <button class="action-btn edit-btn" onclick="voiceInput.editTransaction(${index})">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button class="action-btn delete-btn" onclick="voiceInput.deleteTransaction(${index})">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="results-footer">
                <button class="save-all-btn" onclick="voiceInput.saveAllTransactions()">
                    <i class="fas fa-save"></i> حفظ جميع المعاملات
                </button>
                <button class="clear-all-btn" onclick="voiceInput.clearAllTransactions()">
                    <i class="fas fa-trash"></i> مسح الكل
                </button>
            </div>
        `;

        // Add to page
        document.body.appendChild(resultsContainer);

        // Show with animation
        setTimeout(() => {
            resultsContainer.classList.add('show');
        }, 100);
    }

    async saveTransaction(transaction) {
        try {
            console.log('Saving transaction:', transaction);

            // Ensure voiceSource is set
            const transactionData = {
                ...transaction,
                voiceSource: 'voice_input',
                date: transaction.date || new Date().toISOString().split('T')[0]
            };

            console.log('Transaction data with voiceSource:', transactionData);

            const endpoint = transaction.type === 'income' ? '/budget/add-income' : '/expenses/add';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(transactionData),
                credentials: 'same-origin'
            });

            console.log('Save response status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Save error response:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('Save result:', result);

            if (result.success) {
                this.showSuccess('Transaction saved successfully!');
                // Reload voice transactions to show the new one
                this.loadVoiceTransactions(this.currentPage);
                return true;
            } else {
                this.showError(result.message || 'Failed to save transaction');
                return false;
            }
        } catch (error) {
            console.error('Error saving transaction:', error);
            this.showError('Failed to save transaction');
            return false;
        }
    }

    async saveSingleTransaction(index) {
        const transaction = this.analysisResults[index];
        if (!transaction) return;

        try {
            console.log('Saving single transaction:', transaction);

            const result = await this.saveTransaction(transaction);

            if (result) {
                // Remove the saved transaction from the list
                this.analysisResults.splice(index, 1);

                // Update the display
                this.updateTransactionDisplay();

                // Show success message
                this.showNotification('تم حفظ المعاملة بنجاح', 'success');

                // Reload voice transactions table
                this.loadVoiceTransactions();
            } else {
                this.showNotification('خطأ في حفظ المعاملة', 'error');
            }
        } catch (error) {
            console.error('Error saving single transaction:', error);
            this.showNotification('خطأ في حفظ المعاملة', 'error');
        }
    }

    saveAllTransactions() {
        if (!this.analysisResults || this.analysisResults.length === 0) {
            this.showNotification('لا توجد معاملات للحفظ', 'warning');
            return;
        }

        console.log('Saving all transactions:', this.analysisResults);

        // Save all transactions
        Promise.all(this.analysisResults.map(async (transaction, index) => {
            try {
                console.log(`Saving transaction ${index + 1}:`, transaction);
                const result = await this.saveTransaction(transaction);
                console.log(`Transaction ${index + 1} saved successfully:`, result);
                return { success: result, index };
            } catch (error) {
                console.error(`Error saving transaction ${index + 1}:`, error);
                return { success: false, error, index };
            }
        })).then((results) => {
            const successful = results.filter(r => r.success);
            const failed = results.filter(r => !r.success);

            console.log('Save results:', { successful: successful.length, failed: failed.length });

            if (successful.length > 0) {
                this.showNotification(
                    `تم حفظ ${successful.length} معاملة بنجاح${failed.length > 0 ? `، فشل ${failed.length}` : ''}`,
                    failed.length > 0 ? 'warning' : 'success'
                );
            } else {
                this.showNotification('فشل في حفظ جميع المعاملات', 'error');
            }

            // Clear results
            this.analysisResults = [];
            this.clearTransactionDisplay();

            // Reload voice transactions table
            this.loadVoiceTransactions();
        }).catch(error => {
            console.error('Error in saveAllTransactions:', error);
            this.showNotification('خطأ في حفظ بعض المعاملات', 'error');
        });
    }

    clearAllTransactions() {
        this.analysisResults = [];
        this.clearTransactionDisplay();
        this.showNotification('تم مسح جميع المعاملات', 'info');
    }

    updateTransactionDisplay() {
        const resultsContainer = document.querySelector('.transaction-results');
        if (!resultsContainer) return;

        if (this.analysisResults.length === 0) {
            resultsContainer.remove();
            return;
        }

        // Update the transactions list
        const transactionsList = resultsContainer.querySelector('.transactions-list');
        transactionsList.innerHTML = this.analysisResults.map((transaction, index) => `
            <div class="transaction-item" data-index="${index}">
                <div class="transaction-info">
                    <div class="transaction-type ${transaction.type}">
                        <i class="fas fa-${transaction.type === 'expense' ? 'arrow-down' : 'arrow-up'}"></i>
                        ${transaction.type === 'expense' ? 'مصروف' : 'دخل'}
                    </div>
                    <div class="transaction-details">
                        <div class="transaction-amount">
                            ${transaction.amount} ${transaction.currency}
                        </div>
                        <div class="transaction-category">
                            ${transaction.category}
                        </div>
                    </div>
                </div>
                <div class="transaction-actions">
                    <button class="action-btn save-btn" onclick="voiceInput.saveSingleTransaction(${index})">
                        <i class="fas fa-save"></i> حفظ
                    </button>
                    <button class="action-btn edit-btn" onclick="voiceInput.editTransaction(${index})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="action-btn delete-btn" onclick="voiceInput.deleteTransaction(${index})">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `).join('');
    }

    clearTransactionDisplay() {
        const resultsContainer = document.querySelector('.transaction-results');
        if (resultsContainer) {
            resultsContainer.remove();
        }
    }

    // Voice Transactions Table Methods
    async loadVoiceTransactions(page = 1) {
        try {
            this.showVoiceTransactionsLoading(true);
            this.currentPage = page;
            console.log('Current page set to:', this.currentPage);

            console.log('Loading voice transactions for page:', page);

            const response = await fetch(`/expenses/voice/transactions?page=${page}&limit=${this.transactionsPerPage}`, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                },
                credentials: 'same-origin'
            });

            console.log('Voice transactions response status:', response.status);
            console.log('Voice transactions response headers:', response.headers);

            // Check if redirected to login
            if (response.status === 302 || response.status === 401) {
                throw new Error('Authentication required. Please log in.');
            }

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Voice transactions error response:', errorText);
                if (errorText.includes('<!DOCTYPE') || errorText.includes('<html')) {
                    throw new Error('Authentication required. Please log in.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Voice transactions data:', data);

            if (data.success) {
                console.log('Voice transactions count:', data.transactions ? data.transactions.length : 0);
                console.log('Voice transactions data:', data.transactions);
                this.paginationData = data.pagination;
                console.log('Pagination data updated:', this.paginationData);
                this.displayVoiceTransactions(data.transactions);
                this.updatePaginationControls();
                this.updateButtonStates();

                // Re-bind events after updating the table
                setTimeout(() => {
                    this.reBindEvents();
                }, 100);
            } else {
                console.error('Failed to load voice transactions:', data.message);
                this.showError('Failed to load voice transactions');
            }
        } catch (error) {
            console.error('Error loading voice transactions:', error);

            // Handle authentication errors
            if (error.message.includes('Authentication required')) {
                this.showError('يرجى تسجيل الدخول أولاً');
                // Redirect to login after a short delay
                setTimeout(() => {
                    window.location.href = '/auth/login';
                }, 2000);
            } else {
                this.showError('Failed to load voice transactions');
            }
        } finally {
            this.showVoiceTransactionsLoading(false);
        }
    }

    displayVoiceTransactions(transactions) {
        const tableBody = document.getElementById('voiceTransactionsTableBody');
        const noTransactionsDiv = document.getElementById('noVoiceTransactions');
        const tableContainer = document.querySelector('.voice-transactions-table-container');

        console.log('=== displayVoiceTransactions Debug ===');
        console.log('Transactions received:', transactions);
        console.log('Table body element:', tableBody);
        console.log('No transactions div:', noTransactionsDiv);
        console.log('Table container:', tableContainer);

        if (!transactions || transactions.length === 0) {
            console.log('No transactions - showing no transactions message');
            if (tableBody) tableBody.innerHTML = '';
            if (noTransactionsDiv) noTransactionsDiv.style.display = 'block';
            return;
        }

        console.log('Has transactions - hiding no transactions message');
        if (noTransactionsDiv) noTransactionsDiv.style.display = 'none';

        const tableHTML = transactions.map(transaction => {
            const date = new Date(transaction.date).toLocaleDateString();
            const amount = parseFloat(transaction.amount).toFixed(2);
            const typeClass = transaction.type === 'income' ? 'income' : 'expense';
            const typeIcon = transaction.type === 'income' ? 'fa-arrow-up' : 'fa-arrow-down';
            const typeText = transaction.type === 'income' ? 'Income' : 'Expense';

            return `
                <tr class="transaction-row ${typeClass}">
                    <td>
                        <span class="transaction-type ${typeClass}">
                            <i class="fas ${typeIcon}"></i>
                            ${typeText}
                        </span>
                    </td>
                    <td>${transaction.description || 'No description'}</td>
                    <td class="amount ${typeClass}">
                        ${transaction.currency || 'USD'} ${amount}
                    </td>
                    <td>
                        <span class="category-badge">${transaction.category || 'Uncategorized'}</span>
                    </td>
                    <td>${date}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit-btn" onclick="voiceInput.editTransaction('${transaction._id}', '${transaction.type}')" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete-btn" onclick="voiceInput.deleteTransaction('${transaction._id}', '${transaction.type}')" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        console.log('Generated table HTML:', tableHTML);

        if (tableBody) {
            tableBody.innerHTML = tableHTML;
            console.log('Table body updated successfully');
        } else {
            console.error('Table body element not found!');
        }
    }

    showVoiceTransactionsLoading(show) {
        const loading = document.getElementById('voiceTransactionsLoading');
        const tableBody = document.getElementById('voiceTransactionsTableBody');
        const noTransactions = document.getElementById('noVoiceTransactions');

        if (loading) loading.style.display = show ? 'block' : 'none';
        if (tableBody) tableBody.style.display = show ? 'none' : 'table-row-group';
        if (noTransactions && show) noTransactions.style.display = 'none';
    }

    async editTransaction(id, type) {
        try {
            console.log('Editing transaction:', id, type);

            // For now, just show a message that editing is not implemented yet
            this.showInfo('Editing feature will be implemented soon!');

            // TODO: Implement edit functionality
            // 1. Fetch transaction details
            // 2. Show edit form
            // 3. Update transaction
            // 4. Reload table
        } catch (error) {
            console.error('Error editing transaction:', error);
            this.showError('Failed to edit transaction');
        }
    }

    async deleteTransaction(id, type) {
        try {
            if (!confirm('Are you sure you want to delete this transaction?')) {
                return;
            }

            console.log('Deleting transaction:', id, type);

            const endpoint = type === 'income' ? `/budget/income/${id}` : `/expenses/${id}`;
            const response = await fetch(endpoint, {
                method: 'DELETE',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                },
                credentials: 'same-origin'
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Delete error response:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Transaction deleted successfully!');
                // Reload voice transactions
                this.loadVoiceTransactions(this.currentPage);
            } else {
                this.showError(result.message || 'Failed to delete transaction');
            }
        } catch (error) {
            console.error('Error deleting transaction:', error);
            this.showError('Failed to delete transaction');
        }
    }

    showInfo(message) {
        this.showNotification(message, 'info');
    }

    updatePaginationControls() {
        const paginationControls = document.getElementById('paginationControls');
        const paginationInfo = document.getElementById('paginationInfo');
        const currentPageSpan = document.getElementById('currentPage');
        const totalPagesSpan = document.getElementById('totalPages');
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');

        console.log('Updating pagination controls with data:', this.paginationData);
        console.log('Elements found:', {
            paginationControls: !!paginationControls,
            paginationInfo: !!paginationInfo,
            currentPageSpan: !!currentPageSpan,
            totalPagesSpan: !!totalPagesSpan,
            prevBtn: !!prevBtn,
            nextBtn: !!nextBtn
        });

        if (!this.paginationData || this.paginationData.totalTransactions === 0) {
            console.log('No pagination data or no transactions - hiding controls');
            if (paginationControls) paginationControls.style.display = 'none';
            return;
        }

        if (paginationControls) paginationControls.style.display = 'flex';

        // Update pagination info
        const startItem = (this.paginationData.currentPage - 1) * this.paginationData.limit + 1;
        const endItem = Math.min(this.paginationData.currentPage * this.paginationData.limit, this.paginationData.totalTransactions);

        if (paginationInfo) paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${this.paginationData.totalTransactions} transactions`;
        if (currentPageSpan) currentPageSpan.textContent = this.paginationData.currentPage;
        if (totalPagesSpan) totalPagesSpan.textContent = this.paginationData.totalPages;

        // Update button states
        this.updateButtonStates();

        console.log('Pagination controls updated successfully');
    }

    updateButtonStates() {
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');

        console.log('Updating button states with pagination data:', this.paginationData);

        if (prevBtn && this.paginationData) {
            const shouldDisable = !this.paginationData.hasPrevPage;
            prevBtn.disabled = shouldDisable;
            console.log('Previous button state updated:', shouldDisable, 'hasPrevPage:', this.paginationData.hasPrevPage);

            // Add visual feedback
            if (shouldDisable) {
                prevBtn.style.opacity = '0.5';
                prevBtn.style.cursor = 'not-allowed';
                prevBtn.title = 'No previous page';
            } else {
                prevBtn.style.opacity = '1';
                prevBtn.style.cursor = 'pointer';
                prevBtn.title = 'Go to previous page';
            }
        }

        if (nextBtn && this.paginationData) {
            const shouldDisable = !this.paginationData.hasNextPage;
            nextBtn.disabled = shouldDisable;
            console.log('Next button state updated:', shouldDisable, 'hasNextPage:', this.paginationData.hasNextPage);

            // Add visual feedback
            if (shouldDisable) {
                nextBtn.style.opacity = '0.5';
                nextBtn.style.cursor = 'not-allowed';
                nextBtn.title = 'No next page';
            } else {
                nextBtn.style.opacity = '1';
                nextBtn.style.cursor = 'pointer';
                nextBtn.title = 'Go to next page';
            }
        }
    }

    bindEvents() {
        // Pagination events
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');
        const refreshBtn = document.getElementById('refreshVoiceTransactions');

        console.log('Binding pagination events...');
        console.log('Previous button found:', !!prevBtn);
        console.log('Next button found:', !!nextBtn);
        console.log('Refresh button found:', !!refreshBtn);

        if (prevBtn) {
            // Remove existing event listeners
            const newPrevBtn = prevBtn.cloneNode(true);
            prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);

            // Ensure button is not permanently disabled
            newPrevBtn.removeAttribute('disabled');
            newPrevBtn.style.opacity = '1';
            newPrevBtn.style.cursor = 'pointer';
            newPrevBtn.title = 'Go to previous page';

            newPrevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Previous button clicked');
                console.log('Current pagination data:', this.paginationData);
                console.log('Current page:', this.currentPage);
                if (this.paginationData && this.paginationData.hasPrevPage) {
                    console.log('Loading previous page:', this.currentPage - 1);
                    this.loadVoiceTransactions(this.currentPage - 1);
                } else {
                    console.log('Previous page not available');
                }
            });
        }

        if (nextBtn) {
            // Remove existing event listeners
            const newNextBtn = nextBtn.cloneNode(true);
            nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);

            // Ensure button is not permanently disabled
            newNextBtn.removeAttribute('disabled');
            newNextBtn.style.opacity = '1';
            newNextBtn.style.cursor = 'pointer';
            newNextBtn.title = 'Go to next page';

            newNextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Next button clicked');
                console.log('Current pagination data:', this.paginationData);
                console.log('Current page:', this.currentPage);
                if (this.paginationData && this.paginationData.hasNextPage) {
                    console.log('Loading next page:', this.currentPage + 1);
                    this.loadVoiceTransactions(this.currentPage + 1);
                } else {
                    console.log('Next page not available');
                }
            });
        }

        if (refreshBtn) {
            // Remove existing event listeners
            const newRefreshBtn = refreshBtn.cloneNode(true);
            refreshBtn.parentNode.replaceChild(newRefreshBtn, refreshBtn);

            newRefreshBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Refresh button clicked');
                this.loadVoiceTransactions(1);
            });
        }
    }

    reBindEvents() {
        console.log('Re-binding pagination events...');

        // Wait a bit for DOM to update
        setTimeout(() => {
            // Remove existing event listeners first
            const prevBtn = document.getElementById('prevPageBtn');
            const nextBtn = document.getElementById('nextPageBtn');
            const refreshBtn = document.getElementById('refreshVoiceTransactions');

            if (prevBtn) {
                const newPrevBtn = prevBtn.cloneNode(true);
                prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
            }
            if (nextBtn) {
                const newNextBtn = nextBtn.cloneNode(true);
                nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
            }
            if (refreshBtn) {
                const newRefreshBtn = refreshBtn.cloneNode(true);
                refreshBtn.parentNode.replaceChild(newRefreshBtn, refreshBtn);
            }

            // Re-bind events
            this.bindEvents();

            // Update button states
            this.updateButtonStates();
        }, 50);
    }
}

// Initialize voice input when DOM is loaded
let voiceInput;
document.addEventListener('DOMContentLoaded', () => {
    voiceInput = new VoiceInput();
});

// Global functions for button onclick handlers
window.startVoiceRecording = () => {
    if (voiceInput) {
        voiceInput.startRecording();
    }
};

window.analyzeVoiceInput = () => {
    if (voiceInput) {
        voiceInput.analyzeSpeech();
    }
}; 