/**
 * Basic Page Loader
 * 
 * This script creates a loading animation that appears
 * when the page is refreshed or loaded. It includes:
 * - Animated circular loader with multiple rings
 * - Progress bar that fills based on page load progress
 * - Animated text with letter-by-letter appearance
 * - Smooth fade-out transition when loading is complete
 */

document.addEventListener('DOMContentLoaded', function() {
    // Get loader elements
    const loaderContainer = document.getElementById('loaderContainer');
    const progressBar = document.getElementById('loaderProgressBar');
    const loaderText = document.getElementById('loaderText');
    
    // If loader container doesn't exist, exit early
    if (!loaderContainer) return;
    
    // Check if we should show the loader (based on navigation or refresh)
    const shouldShowLoader = (localStorage.getItem('showLoader') === 'true' && 
                             localStorage.getItem('useAdvancedLoader') !== 'true') || 
                            performance.navigation.type === performance.navigation.TYPE_RELOAD ||
                            !localStorage.getItem('loaderShown');
    
    // If we shouldn't show the loader, hide it immediately
    if (!shouldShowLoader) {
        loaderContainer.classList.add('hidden');
        setTimeout(() => {
            loaderContainer.remove();
        }, 500);
        return;
    }
    
    // Mark that we've shown the loader
    localStorage.setItem('loaderShown', 'true');
    // Clear the show loader flag
    localStorage.removeItem('showLoader');
    
    // Text animation setup
    const text = "Budget Buddy";
    let textHTML = '';
    
    // Create spans for each letter for individual animation
    for (let i = 0; i < text.length; i++) {
        // Add space between words
        if (text[i] === ' ') {
            textHTML += '<span>&nbsp;</span>';
        } else {
            textHTML += `<span>${text[i]}</span>`;
        }
    }
    
    // Set the animated text
    loaderText.innerHTML = textHTML;
    
    // Track loading progress
    let progress = 0;
    const totalSteps = 100;
    const minLoadTime = 1000; // Minimum loading time in ms
    const maxLoadTime = 2000; // Maximum loading time in ms
    
    // Calculate a random loading time between min and max
    const loadTime = Math.random() * (maxLoadTime - minLoadTime) + minLoadTime;
    const incrementInterval = loadTime / totalSteps;
    
    // Simulate loading progress
    const progressInterval = setInterval(() => {
        progress += 1;
        
        // Update progress bar width
        progressBar.style.width = `${progress}%`;
        
        // When progress reaches 100%, prepare to hide the loader
        if (progress >= 100) {
            clearInterval(progressInterval);
            
            // Wait a moment before hiding the loader for a smooth transition
            setTimeout(() => {
                loaderContainer.classList.add('hidden');
                
                // Remove the loader from DOM after transition completes
                setTimeout(() => {
                    loaderContainer.remove();
                }, 500);
            }, 300);
        }
    }, incrementInterval);
    
    // Listen for actual page load completion
    window.addEventListener('load', function() {
        // If the page loads faster than our animation, speed up to 100%
        if (progress < 100) {
            clearInterval(progressInterval);
            progress = 100;
            progressBar.style.width = '100%';
            
            setTimeout(() => {
                loaderContainer.classList.add('hidden');
                
                setTimeout(() => {
                    loaderContainer.remove();
                }, 500);
            }, 300);
        }
    });
    
    // Handle cases where the page has been in the background
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden && loaderContainer && progress < 100) {
            // If page becomes visible again and loader is still showing, complete it
            clearInterval(progressInterval);
            progress = 100;
            progressBar.style.width = '100%';
            
            setTimeout(() => {
                loaderContainer.classList.add('hidden');
                
                setTimeout(() => {
                    loaderContainer.remove();
                }, 500);
            }, 300);
        }
    });
});
