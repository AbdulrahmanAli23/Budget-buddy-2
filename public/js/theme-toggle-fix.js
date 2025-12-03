/**
 * Theme Toggle Fix for Dashboard Page
 * 
 * This script specifically fixes the theme toggle button on the dashboard page.
 * It ensures the button works correctly by:
 * 1. Removing any existing event listeners
 * 2. Adding a new event listener with proper functionality
 * 3. Ensuring the correct theme is applied based on user preference
 */

(function() {
    // Function to check if DOM is loaded
    function isDOMLoaded() {
        return document.readyState === 'complete' || document.readyState === 'interactive';
    }

    // Function to initialize the fix
    function initThemeToggleFix() {
        console.log('Theme Toggle Fix Script loaded');
        
        // Fix Theme Toggle Button
        fixThemeToggleButton();
    }

    // If DOM is already loaded, initialize immediately
    if (isDOMLoaded()) {
        console.log('DOM already loaded, initializing theme toggle fix immediately');
        initThemeToggleFix();
    } else {
        // Otherwise wait for DOM to be fully loaded
        console.log('Waiting for DOM to load before fixing theme toggle');
        document.addEventListener('DOMContentLoaded', initThemeToggleFix);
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

        console.log('Fixing theme toggle button on dashboard page');

        // First, apply saved theme preference
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        console.log('Applied saved theme:', savedTheme);

        // Create a new theme toggle button to replace the existing one
        const newThemeToggle = document.createElement('div');
        newThemeToggle.id = 'themeToggle';
        newThemeToggle.className = 'theme-toggle';
        newThemeToggle.setAttribute('role', 'button');
        newThemeToggle.setAttribute('aria-label', 'Toggle theme');
        newThemeToggle.setAttribute('tabindex', '0');

        // Replace the old button with the new one
        themeToggle.parentNode.replaceChild(newThemeToggle, themeToggle);

        // Add event listener to the new button
        newThemeToggle.addEventListener('click', function(e) {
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
        newThemeToggle.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    }

    // Define global showToast function if it doesn't exist
    if (typeof window.showToast !== 'function') {
        window.showToast = function(message, type) {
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
        };
    }
})();
