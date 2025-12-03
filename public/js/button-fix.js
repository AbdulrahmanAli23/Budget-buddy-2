/**
 * Button Fix Script for Budget Buddy
 *
 * This script is dedicated to fixing the theme toggle and sidebar collapse buttons.
 * It uses a more robust approach to ensure these buttons work correctly.
 */

(function () {
    // Function to check if DOM is loaded
    function isDOMLoaded() {
        return document.readyState === 'complete' || document.readyState === 'interactive';
    }

    // Function to initialize the fixes
    function initFixes() {
        console.log('Button Fix Script loaded');

        // Fix Theme Toggle Button
        fixThemeToggleButton();

        // Fix Sidebar Toggle Button
        fixSidebarToggleButton();
    }

    // If DOM is already loaded, initialize immediately
    if (isDOMLoaded()) {
        console.log('DOM already loaded, initializing immediately');
        initFixes();
    } else {
        // Otherwise wait for DOM to be fully loaded
        console.log('Waiting for DOM to load');
        document.addEventListener('DOMContentLoaded', initFixes);
    }

    /**
     * Fix the theme toggle button by removing existing event listeners
     * and adding a new one with proper functionality
     */
    function fixThemeToggleButton() {
        // Get the theme toggle button
        const themeToggle = document.getElementById('themeToggle');

        if (!themeToggle) {
            console.log('Theme toggle button not found');
            return;
        }

        console.log('Fixing theme toggle button');

        // First, apply saved theme preference
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        console.log('Applied saved theme:', savedTheme);

        // Remove the old button from the DOM
        const parentElement = themeToggle.parentNode;
        parentElement.removeChild(themeToggle);

        // Create a completely new button
        const newThemeToggle = document.createElement('div');
        newThemeToggle.id = 'themeToggle';
        newThemeToggle.className = 'theme-toggle';
        newThemeToggle.setAttribute('role', 'button');
        newThemeToggle.setAttribute('aria-label', 'Toggle theme');
        newThemeToggle.setAttribute('tabindex', '0');

        // Add the new button to the DOM
        parentElement.appendChild(newThemeToggle);

        // Add event listener to the new button
        newThemeToggle.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            // Toggle theme
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            // Set the new theme
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            console.log('Theme toggled to:', newTheme);

            // Show toast notification if the function exists
            if (typeof window.showToast === 'function') {
                window.showToast(`Switched to ${newTheme} mode`, 'success');
            }
        });

        // Add keyboard accessibility
        newThemeToggle.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    }

    /**
     * Fix the sidebar toggle button by removing existing event listeners
     * and adding a new one with proper functionality
     */
    function fixSidebarToggleButton() {
        // Get the sidebar toggle button, sidebar, and main content area
        const toggleBtn = document.getElementById('sidebarToggleBtn');
        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');

        if (!toggleBtn || !sidebar || !mainContent) {
            console.log('Sidebar toggle button, sidebar, or main content not found');
            return;
        }

        // Check if we're on a mobile device or small screen
        if (window.innerWidth <= 1024) {
            console.log('On mobile device, hiding sidebar toggle button');
            toggleBtn.style.display = 'none';
            return; // Exit early, no need to recreate the button
        }

        console.log('Fixing sidebar toggle button');

        // Remove the old button from the DOM
        const parentElement = toggleBtn.parentNode;
        parentElement.removeChild(toggleBtn);

        // Create a completely new button
        const newToggleBtn = document.createElement('div');
        newToggleBtn.id = 'sidebarToggleBtn';
        newToggleBtn.className = 'toggle-btn';
        newToggleBtn.setAttribute('role', 'button');
        newToggleBtn.setAttribute('aria-label', 'Toggle sidebar');
        newToggleBtn.setAttribute('tabindex', '0');

        // Add icon and text to the new button
        newToggleBtn.innerHTML = `
            <i class="fas fa-chevron-left toggle-icon"></i>
            <span class="menu-text">Collapse</span>
        `;

        // Add the new button to the DOM
        parentElement.appendChild(newToggleBtn);

        // Function to handle sidebar toggle and content adjustment
        function handleSidebarToggle() {
            requestAnimationFrame(() => {
                sidebar.classList.toggle('collapsed');

                // Update toggle button text and icon
                const toggleIcon = newToggleBtn.querySelector('.toggle-icon');
                const toggleText = newToggleBtn.querySelector('.menu-text');

                if (toggleIcon && toggleText) {
                    if (sidebar.classList.contains('collapsed')) {
                        toggleIcon.classList.remove('fa-chevron-left');
                        toggleIcon.classList.add('fa-chevron-right');
                        toggleText.textContent = 'Expand';
                        // Expand main content when sidebar is collapsed
                        mainContent.style.marginLeft = '0';
                        mainContent.style.width = '100%';
                        console.log('Sidebar collapsed, main content expanded');
                    } else {
                        toggleIcon.classList.remove('fa-chevron-right');
                        toggleIcon.classList.add('fa-chevron-left');
                        toggleText.textContent = 'Collapse';
                        // Reset main content when sidebar is expanded
                        mainContent.style.marginLeft = '';
                        mainContent.style.width = '';
                        console.log('Sidebar expanded, main content reset');
                    }
                }
            });
        }

        // Add event listener to the new button
        newToggleBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            handleSidebarToggle();
        });

        // Add keyboard accessibility
        newToggleBtn.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });

        // Add touch events for better mobile experience
        newToggleBtn.addEventListener('touchstart', function () {
            this.style.backgroundColor = 'rgba(108, 92, 231, 0.4)';
        });

        newToggleBtn.addEventListener('touchend', function () {
            this.style.backgroundColor = '';
            setTimeout(() => {
                this.click();
            }, 0);
        });

        // Handle window resize events
        window.addEventListener('resize', function () {
            if (window.innerWidth <= 1024) {
                newToggleBtn.style.display = 'none';
                // Reset main content on mobile
                mainContent.style.marginLeft = '';
                mainContent.style.width = '';
            } else {
                newToggleBtn.style.display = 'flex';
                // Apply appropriate styles based on sidebar state
                if (sidebar.classList.contains('collapsed')) {
                    mainContent.style.marginLeft = '0';
                    mainContent.style.width = '100%';
                }
            }
        });
    }
})();
