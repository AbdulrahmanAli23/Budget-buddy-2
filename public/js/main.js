document.addEventListener('DOMContentLoaded', function () {
    // Theme functionality is now handled by button-fix.js

    // Set flag for loader on page navigation
    const links = document.querySelectorAll('a:not([target="_blank"])');
    links.forEach(link => {
        link.addEventListener('click', function () {
            // Don't set the flag for links that prevent default or have # href
            if (link.getAttribute('href') === '#' || link.getAttribute('href') === 'javascript:void(0)') {
                return;
            }

            // Set flag to show loader on next page load
            localStorage.setItem('showLoader', 'true');

            // For authenticated pages, use the advanced loader
            if (document.body.classList.contains('authenticated') ||
                window.location.pathname.includes('/dashboard') ||
                window.location.pathname.includes('/expenses') ||
                window.location.pathname.includes('/admin') ||
                window.location.pathname.includes('/profile') ||
                window.location.pathname.includes('/analytics') ||
                window.location.pathname.includes('/chatbot') ||
                window.location.pathname.includes('/budget') ||
                window.location.pathname.includes('/reminders')) {
                localStorage.setItem('useAdvancedLoader', 'true');
            } else {
                localStorage.removeItem('useAdvancedLoader');
            }
        });
    });

    // Add touch feedback for mobile devices
    const menuItems = document.querySelectorAll('.menu-item');
    if (menuItems.length > 0) {
        menuItems.forEach(item => {
            item.addEventListener('touchstart', function () {
                this.style.backgroundColor = 'rgba(108, 92, 231, 0.4)';
            });

            item.addEventListener('touchend', function () {
                this.style.backgroundColor = '';
            });
        });
    }

    // Sidebar toggle functionality is now handled by button-fix.js

    // Toast Notification Function
    window.showToast = function (message, type = 'success') {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} toast-icon"></i>
            <span class="toast-message">${message}</span>
        `;

        toastContainer.appendChild(toast);

        // Remove toast after animation completes
        setTimeout(() => {
            toast.remove();
        }, 3300);
    };
});
