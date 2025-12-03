document.addEventListener('DOMContentLoaded', function () {
    // Chart is initialized in the dashboard-new.ejs file

    // Delete expense functionality
    const deleteButtons = document.querySelectorAll('.delete-expense');
    if (deleteButtons.length > 0) {
        deleteButtons.forEach(button => {
            button.addEventListener('click', function () {
                const expenseId = this.getAttribute('data-id');

                if (confirm('Are you sure you want to delete this expense?')) {
                    // Send request to server
                    fetch(`/expenses/${expenseId}`, {
                        method: 'DELETE'
                    })
                        .then(response => {
                            if (response.status === 404) {
                                showToast('Expense already deleted.', 'success');
                                return { success: false, message: 'Expense not found' };
                            }
                            return response.json();
                        })
                        .then(data => {
                            if (data.success) {
                                showToast('Expense deleted successfully', 'success');
                                setTimeout(() => {
                                    window.location.reload();
                                }, 1500);
                            } else if (data.message && data.message.toLowerCase().includes('not found')) {
                                showToast('Expense already deleted.', 'success');
                            } else {
                                showToast(data.message || 'Error deleting expense', 'error');
                            }
                        })
                        .catch(err => {
                            console.error(err);
                            showToast('Error deleting expense', 'error');
                        });
                }
            });
        });
    }

    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', function () {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);

        // Save preference to localStorage
        localStorage.setItem('theme', newTheme);

        // Show toast notification
        showToast(`Switched to ${newTheme} mode`, 'success');
    });

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Sidebar Toggle
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.querySelector('.toggle-btn');

    toggleBtn.addEventListener('click', function () {
        sidebar.classList.toggle('collapsed');

        // Change icon and text
        const icon = toggleBtn.querySelector('.toggle-icon');
        const text = toggleBtn.querySelector('.menu-text');

        if (sidebar.classList.contains('collapsed')) {
            icon.classList.remove('fa-chevron-left');
            icon.classList.add('fa-chevron-right');
            text.textContent = 'Expand';
        } else {
            icon.classList.remove('fa-chevron-right');
            icon.classList.add('fa-chevron-left');
            text.textContent = 'Collapse';
        }
    });

    // Form Submission
    const incomeForm = document.getElementById('incomeForm');
    const expenseForm = document.getElementById('expenseForm');

    incomeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('incomeAmount').value);
        const source = document.getElementById('incomeSource').value;
        const date = document.getElementById('incomeDate').value;
        const description = document.getElementById('incomeDescription').value;

        // Validate form
        if (!amount || !source || !date) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        // Send data to server
        fetch('/budget/add-income', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                amount,
                category: source,
                date,
                description
            })
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showToast('Income added successfully!', 'success');
                    // Reset form
                    incomeForm.reset();
                    // Set default date
                    document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];
                    // Reload page after a short delay to show updated data
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } else {
                    showToast(data.message || 'Error adding income', 'error');
                }
            })
            .catch(err => {
                console.error(err);
                showToast('Error adding income', 'error');
            });
    });

    expenseForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const date = document.getElementById('expenseDate').value;
        const description = document.getElementById('expenseDescription').value;
        const imageInput = document.getElementById('expenseImage');
        const image = imageInput && imageInput.files.length > 0 ? imageInput.files[0] : null;

        // Validate form
        if (!amount || !category || !date) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        // إعداد FormData
        const formData = new FormData();
        formData.append('amount', amount);
        formData.append('category', category);
        formData.append('date', date);
        formData.append('description', description);
        if (image) {
            formData.append('image', image);
        }

        fetch('/expenses/add', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showToast('Expense added successfully!', 'success');
                    expenseForm.reset();
                    document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
                    // Reset image preview
                    const imagePreview = document.getElementById('image-preview');
                    const fileName = document.getElementById('file-name');
                    const analyzeBtn = document.getElementById('analyze-btn');
                    if (imagePreview) imagePreview.style.display = 'none';
                    if (fileName) fileName.textContent = 'Choose Invoice Image';
                    if (analyzeBtn) analyzeBtn.disabled = true;
                    setTimeout(() => {
                        window.location.reload();
                    }, 1500);
                } else {
                    showToast(data.message || 'Error adding expense', 'error');
                }
            })
            .catch(err => {
                console.error(err);
                showToast('Error adding expense', 'error');
            });
    });

    // Image analysis functions for dashboard
    if (typeof handleImageSelect === 'undefined') {
        window.handleImageSelect = function (input) {
            const file = input.files[0];
            const fileName = document.getElementById('file-name');
            const imagePreview = document.getElementById('image-preview');
            const previewImg = document.getElementById('preview-img');

            if (file) {
                if (fileName) fileName.textContent = file.name;

                // Show image preview
                if (imagePreview && previewImg) {
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        previewImg.src = e.target.result;
                        imagePreview.style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }

                // Automatically analyze the image
                analyzeImage();
            } else {
                if (fileName) fileName.textContent = 'Choose Invoice Image';
                if (imagePreview) imagePreview.style.display = 'none';
            }
        };
    }

    if (typeof analyzeImage === 'undefined') {
        window.analyzeImage = async function () {
            const imageInput = document.getElementById('expenseImage');
            const analysisLoading = document.getElementById('analysis-loading');

            if (!imageInput || !imageInput.files[0]) {
                return;
            }

            // Show loading
            if (analysisLoading) analysisLoading.style.display = 'flex';

            try {
                const formData = new FormData();
                formData.append('image', imageInput.files[0]);

                const response = await fetch('/expenses/analyze-image', {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    // Fill form fields with extracted data
                    const data = result.data;

                    const amountInput = document.getElementById('expenseAmount');
                    const dateInput = document.getElementById('expenseDate');
                    const categoryInput = document.getElementById('expenseCategory');
                    const descriptionInput = document.getElementById('expenseDescription');

                    if (data.amount && amountInput) {
                        amountInput.value = data.amount;
                    }

                    if (data.date && dateInput) {
                        dateInput.value = data.date;
                    }

                    if (data.category && categoryInput) {
                        categoryInput.value = data.category;
                    }

                    if (data.description && descriptionInput) {
                        descriptionInput.value = data.description;
                    }

                    showToast('Image analyzed successfully!', 'success');
                } else {
                    showToast(result.message || 'Failed to analyze image', 'error');
                }
            } catch (error) {
                console.error('Error analyzing image:', error);
                showToast('Error analyzing image', 'error');
            } finally {
                // Hide loading
                if (analysisLoading) analysisLoading.style.display = 'none';
            }
        };
    }

    // Toast Notification System
    function showToast(message, type) {
        const toastContainer = document.getElementById('toastContainer');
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

    // Menu Item Active State
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function () {
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Set today's date as default in date inputs
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('incomeDate').value = today;
    document.getElementById('expenseDate').value = today;

    // Scroll Animation
    const animateOnScroll = function () {
        const elements = document.querySelectorAll('.glass-card');

        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if (elementPosition < windowHeight - 100) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };

    // Initialize elements with opacity 0 for scroll animation
    document.querySelectorAll('.glass-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });

    // Run once on load
    animateOnScroll();

    // Run on scroll
    window.addEventListener('scroll', animateOnScroll);

    // Pulse animation for summary cards
    const summaryCards = document.querySelectorAll('.summary-card');
    setInterval(() => {
        summaryCards.forEach(card => {
            card.style.animation = 'pulse 2s infinite';
            setTimeout(() => {
                card.style.animation = '';
            }, 2000);
        });
    }, 8000);
});