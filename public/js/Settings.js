document.addEventListener('DOMContentLoaded', function() {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', function() {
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
    
    toggleBtn.addEventListener('click', function() {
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

    // Settings Menu Navigation
    const menuItems = document.querySelectorAll('.settings-menu-item');
    const sections = document.querySelectorAll('.settings-section');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            // Update active menu item
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section') + '-section';
            sections.forEach(section => {
                section.style.display = 'none';
            });
            document.getElementById(sectionId).style.display = 'block';
        });
    });

    // Currency Selection
    const currencyOptions = document.querySelectorAll('.currency-option');
    currencyOptions.forEach(option => {
        option.addEventListener('click', function() {
            currencyOptions.forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');
            showToast('Currency preference updated', 'success');
        });
    });

    // Danger Zone Confirmation
    const dangerButtons = document.querySelectorAll('.danger-zone .btn');
    dangerButtons.forEach(button => {
        button.addEventListener('click', function() {
            const action = this.textContent.trim();
            if (confirm(`Are you sure you want to ${action}? This cannot be undone.`)) {
                showToast(`${action} request received`, 'success');
                // In a real app, you would perform the action here
            }
        });
    });

    // Account Actions
    const accountActions = document.querySelectorAll('.account-action');
    accountActions.forEach(action => {
        action.addEventListener('click', function() {
            const actionType = this.classList.contains('disconnect') ? 'disconnected' : 'reconnected';
            const account = this.closest('.account-card').querySelector('.account-name').textContent;
            showToast(`${account} ${actionType} successfully`, 'success');
            // In a real app, you would perform the action here
        });
    });

    // Session Actions
    const sessionActions = document.querySelectorAll('.session-action');
    sessionActions.forEach(action => {
        action.addEventListener('click', function() {
            const device = this.closest('.session-card').querySelector('.session-device').textContent;
            showToast(`Logged out of ${device}`, 'success');
            // In a real app, you would perform the action here
        });
    });

    // Form Submissions
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const section = this.closest('.settings-section').id.replace('-section', '');
            showToast(`${section.charAt(0).toUpperCase() + section.slice(1)} settings saved`, 'success');
        });
    });

    // Menu Item Active State
    const mainMenuItems = document.querySelectorAll('.menu-item');
    mainMenuItems.forEach(item => {
        item.addEventListener('click', function() {
            mainMenuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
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
});