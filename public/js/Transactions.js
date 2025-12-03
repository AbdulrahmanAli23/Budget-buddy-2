document.addEventListener('DOMContentLoaded', function () {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', function () {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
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
        const icon = toggleBtn.querySelector('.toggle-icon');
        const text = toggleBtn.querySelector('.menu-text');

        if (sidebar.classList.contains('collapsed')) {
            icon.classList.replace('fa-chevron-left', 'fa-chevron-right');
            text.textContent = 'Expand';
        } else {
            icon.classList.replace('fa-chevron-right', 'fa-chevron-left');
            text.textContent = 'Collapse';
        }
    });

    // Modal Handling
    const transactionModal = document.getElementById('transactionModal');
    const addTransactionBtn = document.getElementById('addTransactionBtn');
    const closeModalBtn = document.getElementById('closeModal');

    addTransactionBtn.addEventListener('click', function () {
        transactionModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    closeModalBtn.addEventListener('click', function () {
        transactionModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Close modal when clicking outside
    transactionModal.addEventListener('click', function (e) {
        if (e.target === transactionModal) {
            transactionModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    // Transaction Form Submission
    const transactionForm = document.getElementById('transactionForm');
    transactionForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const type = document.querySelector('input[name="transactionType"]:checked').value;
        const amount = parseFloat(document.getElementById('transactionAmount').value);
        const category = document.getElementById('transactionCategory').value;
        const date = document.getElementById('transactionDate').value;
        const description = document.getElementById('transactionDescription').value;
        const status = document.getElementById('transactionStatus').value;

        if (!amount || !category || !date) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        console.log('Transaction submitted:', { type, amount, category, date, description, status });
        showToast('Transaction added successfully!', 'success');

        // In a real app, you would add the transaction to the table here
        transactionForm.reset();
        transactionModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionDate').value = today;

    // Filter Transactions
    const applyFiltersBtn = document.getElementById('applyFilters');
    applyFiltersBtn.addEventListener('click', function () {
        const type = document.getElementById('typeFilter').value;
        const category = document.getElementById('categoryFilter').value;
        const dateRange = document.getElementById('dateFilter').value;
        const status = document.getElementById('statusFilter').value;

        console.log('Filters applied:', { type, category, dateRange, status });
        showToast('Filters applied successfully', 'success');

        // In a real app, you would filter the transactions here
    });

    // Edit/Delete Buttons
    const editButtons = document.querySelectorAll('.edit-btn');
    const deleteButtons = document.querySelectorAll('.delete-btn');

    editButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            // In a real app, you would populate the modal with the transaction data
            transactionModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            showToast('Edit transaction loaded', 'success');
        });
    });

    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            if (confirm('Are you sure you want to delete this transaction?')) {
                // In a real app, you would delete the transaction here
                showToast('Transaction deleted', 'success');
            }
        });
    });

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

    // Update category options based on transaction type
    const transactionTypeRadios = document.querySelectorAll('input[name="transactionType"]');
    const categorySelect = document.getElementById('transactionCategory');

    transactionTypeRadios.forEach(radio => {
        radio.addEventListener('change', function () {
            const type = this.value;
            const incomeCategories = ['salary', 'freelance', 'investment', 'gift'];
            const expenseCategories = ['housing', 'food', 'transportation', 'entertainment', 'health', 'shopping'];

            // Enable all options first
            Array.from(categorySelect.options).forEach(option => {
                option.disabled = false;
                option.style.display = '';
            });

            // Disable irrelevant options
            if (type === 'income') {
                expenseCategories.forEach(cat => {
                    const option = categorySelect.querySelector(`option[value="${cat}"]`);
                    if (option) option.disabled = true;
                });
            } else {
                incomeCategories.forEach(cat => {
                    const option = categorySelect.querySelector(`option[value="${cat}"]`);
                    if (option) option.disabled = true;
                });
            }

            // Reset selection
            categorySelect.value = '';
        });
    });

    // Initialize with income categories enabled
    document.querySelector('input[name="transactionType"][value="income"]').dispatchEvent(new Event('change'));
});