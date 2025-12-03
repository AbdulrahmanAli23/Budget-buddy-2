/**
 * Global Page Loader for Budget Buddy
 * 
 * This script creates a loading animation that appears
 * when any page is refreshed or loaded. It works across
 * all pages of the application.
 */

document.addEventListener('DOMContentLoaded', function() {
    // Get loader elements
    const loaderContainer = document.getElementById('pageLoaderContainer');
    const progressBar = document.getElementById('loaderProgressBar');
    const loaderMessage = document.getElementById('loaderMessage');
    
    // If loader container doesn't exist, exit early
    if (!loaderContainer) return;
    
    // Show the loader
    loaderContainer.style.display = 'flex';
    
    // Set custom message based on the current page
    const currentPath = window.location.pathname;
    let message = 'Loading...';
    
    if (currentPath.includes('/dashboard')) {
        message = 'Loading your dashboard...';
    } else if (currentPath.includes('/expenses')) {
        message = 'Loading your expenses...';
    } else if (currentPath.includes('/analytics')) {
        message = 'Loading analytics...';
    } else if (currentPath.includes('/budget')) {
        message = 'Loading your budget...';
    } else if (currentPath.includes('/profile')) {
        message = 'Loading your profile...';
    } else if (currentPath.includes('/reminders')) {
        message = 'Loading your reminders...';
    } else if (currentPath.includes('/chatbot')) {
        message = 'Loading chatbot...';
    } else if (currentPath.includes('/admin')) {
        message = 'Loading admin panel...';
    }
    
    if (loaderMessage) {
        loaderMessage.textContent = message;
    }
    
    // Track loading progress
    let progress = 0;
    const totalSteps = 100;
    const minLoadTime = 800; // Minimum loading time in ms
    const maxLoadTime = 1500; // Maximum loading time in ms
    
    // Calculate a random loading time between min and max
    const loadTime = Math.random() * (maxLoadTime - minLoadTime) + minLoadTime;
    const incrementInterval = loadTime / totalSteps;
    
    // Simulate loading progress
    const progressInterval = setInterval(() => {
        progress += 1;
        
        // Update progress bar width
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
        
        // When progress reaches 100%, prepare to hide the loader
        if (progress >= 100) {
            clearInterval(progressInterval);
            
            // Wait a moment before hiding the loader for a smooth transition
            setTimeout(() => {
                loaderContainer.style.opacity = '0';
                
                // Remove the loader from DOM after transition completes
                setTimeout(() => {
                    loaderContainer.style.display = 'none';
                }, 300);
            }, 200);
        }
    }, incrementInterval);
    
    // Listen for actual page load completion
    window.addEventListener('load', function() {
        // If the page loads faster than our animation, speed up to 100%
        if (progress < 100) {
            clearInterval(progressInterval);
            progress = 100;
            
            if (progressBar) {
                progressBar.style.width = '100%';
            }
            
            setTimeout(() => {
                loaderContainer.style.opacity = '0';
                
                setTimeout(() => {
                    loaderContainer.style.display = 'none';
                }, 300);
            }, 200);
        }
    });
    
    // Handle cases where the page has been in the background
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden && loaderContainer && progress < 100) {
            // If page becomes visible again and loader is still showing, complete it
            clearInterval(progressInterval);
            progress = 100;
            
            if (progressBar) {
                progressBar.style.width = '100%';
            }
            
            setTimeout(() => {
                loaderContainer.style.opacity = '0';
                
                setTimeout(() => {
                    loaderContainer.style.display = 'none';
                }, 300);
            }, 200);
        }
    });
});
