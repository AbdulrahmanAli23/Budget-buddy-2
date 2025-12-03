document.addEventListener('DOMContentLoaded', function () {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Set flag for loader on page navigation
    const links = document.querySelectorAll('a:not([target="_blank"])');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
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
                window.location.pathname.includes('/chatbot')) {
                localStorage.setItem('useAdvancedLoader', 'true');
            } else {
                localStorage.removeItem('useAdvancedLoader');
            }
        });
    });

    // Sidebar Toggle with improved performance
    const toggleBtn = document.querySelector('.toggle-btn');
    const sidebar = document.querySelector('.sidebar');
    const menuItems = document.querySelectorAll('.menu-item');

    // Add touch feedback for mobile devices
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

    // Optimize sidebar toggle
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', function () {
            // Use requestAnimationFrame for smoother animation
            requestAnimationFrame(() => {
                sidebar.classList.toggle('collapsed');

                // Update toggle button text and icon
                const toggleIcon = document.querySelector('.toggle-icon');
                const toggleText = toggleBtn.querySelector('.menu-text');

                if (toggleIcon && toggleText) {
                    if (sidebar.classList.contains('collapsed')) {
                        toggleIcon.classList.remove('fa-chevron-left');
                        toggleIcon.classList.add('fa-chevron-right');
                        toggleText.textContent = 'Expand';
                    } else {
                        toggleIcon.classList.remove('fa-chevron-right');
                        toggleIcon.classList.add('fa-chevron-left');
                        toggleText.textContent = 'Collapse';
                    }
                }
            });
        });
    }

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
