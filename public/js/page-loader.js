/**
 * Professional Page Loader for Budget Buddy
 * 
 * This script fixes issues with theme toggle and sidebar collapse functionality.
 */

document.addEventListener('DOMContentLoaded', function() {
    // Fix for theme toggle button
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // Remove any existing event listeners
        const themeToggleClone = themeToggle.cloneNode(true);
        themeToggle.parentNode.replaceChild(themeToggleClone, themeToggle);
        
        // Add new event listener
        themeToggleClone.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Show toast notification if function exists
            if (typeof window.showToast === 'function') {
                window.showToast(`Switched to ${newTheme} mode`, 'success');
            }
        });
    }
    
    // Fix for sidebar toggle button
    const toggleBtn = document.querySelector('.toggle-btn');
    const sidebar = document.querySelector('.sidebar');
    
    if (toggleBtn && sidebar) {
        // Remove any existing event listeners
        const toggleBtnClone = toggleBtn.cloneNode(true);
        toggleBtn.parentNode.replaceChild(toggleBtnClone, toggleBtn);
        
        // Add new event listener
        toggleBtnClone.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            
            // Update toggle button text and icon
            const toggleIcon = this.querySelector('.toggle-icon');
            const toggleText = this.querySelector('.menu-text');
            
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
    }
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
});
