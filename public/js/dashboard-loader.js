/**
 * Special Dashboard Loader
 * 
 * This script enhances the loading experience specifically for the dashboard page
 * with custom animations and effects.
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the dashboard page
    if (!document.body.classList.contains('dashboard')) return;
    
    // Get loader elements
    const loaderContainer = document.getElementById('advancedLoaderContainer');
    const progressBar = document.getElementById('advancedLoaderProgressBar');
    const loaderText = document.getElementById('advancedLoaderText');
    const loaderStatus = document.getElementById('advancedLoaderStatus');
    
    // If loader container doesn't exist, exit early
    if (!loaderContainer) return;
    
    // Text animation setup with special dashboard text
    const text = "Budget Dashboard";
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
    
    // Animate each letter with delay
    const spans = loaderText.querySelectorAll('span');
    spans.forEach((span, index) => {
        span.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Dashboard-specific loading status messages
    const statusMessages = [
        "Initializing your financial dashboard...",
        "Loading your financial summary...",
        "Calculating your current balance...",
        "Preparing expense analytics...",
        "Generating financial insights...",
        "Dashboard almost ready..."
    ];
    
    // Track loading progress
    let progress = 0;
    const totalSteps = 100;
    
    // Longer loading time for dashboard to show the beautiful animation
    const minLoadTime = 2500; // Minimum loading time in ms
    const maxLoadTime = 3500; // Maximum loading time in ms
    
    // Calculate a random loading time between min and max
    const loadTime = Math.random() * (maxLoadTime - minLoadTime) + minLoadTime;
    const incrementInterval = loadTime / totalSteps;
    
    // Update status message based on progress
    function updateStatus(progress) {
        if (progress < 15) {
            loaderStatus.textContent = statusMessages[0];
        } else if (progress < 30) {
            loaderStatus.textContent = statusMessages[1];
        } else if (progress < 50) {
            loaderStatus.textContent = statusMessages[2];
        } else if (progress < 70) {
            loaderStatus.textContent = statusMessages[3];
        } else if (progress < 85) {
            loaderStatus.textContent = statusMessages[4];
        } else {
            loaderStatus.textContent = statusMessages[5];
        }
    }
    
    // Add particle effects to the loader
    function createParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-container';
        particleContainer.style.position = 'absolute';
        particleContainer.style.top = '0';
        particleContainer.style.left = '0';
        particleContainer.style.width = '100%';
        particleContainer.style.height = '100%';
        particleContainer.style.pointerEvents = 'none';
        particleContainer.style.zIndex = '1';
        loaderContainer.appendChild(particleContainer);
        
        // Create particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.position = 'absolute';
            particle.style.width = `${Math.random() * 6 + 2}px`;
            particle.style.height = particle.style.width;
            particle.style.backgroundColor = `rgba(${Math.floor(Math.random() * 100 + 155)}, ${Math.floor(Math.random() * 100 + 155)}, 255, ${Math.random() * 0.5 + 0.2})`;
            particle.style.borderRadius = '50%';
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.animation = `float ${Math.random() * 6 + 3}s linear infinite`;
            particle.style.opacity = '0';
            
            // Add animation
            const keyframes = `
                @keyframes float${i} {
                    0% { transform: translate(0, 0); opacity: 0; }
                    10% { opacity: ${Math.random() * 0.5 + 0.2}; }
                    90% { opacity: 0; }
                    100% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * -100 - 20}px); opacity: 0; }
                }
            `;
            
            const style = document.createElement('style');
            style.innerHTML = keyframes;
            document.head.appendChild(style);
            
            particle.style.animation = `float${i} ${Math.random() * 4 + 3}s ease-out infinite`;
            particle.style.animationDelay = `${Math.random() * 5}s`;
            
            particleContainer.appendChild(particle);
        }
    }
    
    // Create particles
    createParticles();
    
    // Simulate loading progress
    const progressInterval = setInterval(() => {
        progress += 1;
        
        // Update progress bar width
        progressBar.style.width = `${progress}%`;
        
        // Update status message
        updateStatus(progress);
        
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
        // If the page loads faster than our animation, don't speed up
        // We want to show the beautiful animation for dashboard
        if (progress < 30) {
            // But if it's very early in the animation, speed up a bit
            progress = 30;
        }
    });
});
