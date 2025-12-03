/**
 * Advanced Page Loader for Authenticated Pages
 *
 * This script creates a professional loading animation that appears
 * when authenticated pages are refreshed or loaded. It includes:
 * - Animated spinner with gradient borders
 * - Floating dashboard elements with pulse animation
 * - Animated logo in the center
 * - Progress bar with gradient animation
 * - Animated text with letter-by-letter appearance
 * - Status messages that update during loading
 * - Smooth fade-out transition when loading is complete
 */

document.addEventListener('DOMContentLoaded', function () {
    // Check if user is authenticated (this script should only run on authenticated pages)
    const isAuthenticated = document.body.classList.contains('authenticated') ||
        window.location.pathname.includes('/dashboard') ||
        window.location.pathname.includes('/expenses') ||
        window.location.pathname.includes('/admin') ||
        window.location.pathname.includes('/profile') ||
        window.location.pathname.includes('/analytics') ||
        window.location.pathname.includes('/chatbot');

    if (!isAuthenticated) return;

    // Add special classes for different pages
    if (window.location.pathname.includes('/dashboard')) {
        document.body.classList.add('dashboard');
    } else if (window.location.pathname.includes('/expenses')) {
        document.body.classList.add('expenses');
    } else if (window.location.pathname.includes('/profile')) {
        document.body.classList.add('profile');
    } else if (window.location.pathname.includes('/analytics')) {
        document.body.classList.add('analytics');
    } else if (window.location.pathname.includes('/chatbot')) {
        document.body.classList.add('chatbot');
    } else if (window.location.pathname.includes('/admin')) {
        document.body.classList.add('admin');
    } else if (window.location.pathname.includes('/budget')) {
        document.body.classList.add('budgets');
    } else if (window.location.pathname.includes('/reminders')) {
        document.body.classList.add('reminders');
    }

    // Get loader elements
    const loaderContainer = document.getElementById('advancedLoaderContainer');
    const progressBar = document.getElementById('advancedLoaderProgressBar');
    const loaderText = document.getElementById('advancedLoaderText');
    const loaderStatus = document.getElementById('advancedLoaderStatus');

    // If loader container doesn't exist, exit early
    if (!loaderContainer) return;

    // Check if we should show the loader (based on navigation or refresh)
    const shouldShowLoader = (localStorage.getItem('showLoader') === 'true' &&
        localStorage.getItem('useAdvancedLoader') === 'true') ||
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

    // Animate each letter with delay
    const spans = loaderText.querySelectorAll('span');
    spans.forEach((span, index) => {
        span.style.animationDelay = `${index * 0.1}s`;
    });

    // Loading status messages - customize based on page
    let statusMessages = [
        "Preparing your dashboard...",
        "Loading financial data...",
        "Calculating balances...",
        "Generating charts...",
        "Almost ready..."
    ];

    // Special messages for each page type
    if (window.location.pathname.includes('/dashboard')) {
        statusMessages = [
            "Initializing dashboard...",
            "Loading your financial summary...",
            "Calculating your current balance...",
            "Preparing expense analytics...",
            "Dashboard almost ready..."
        ];
    } else if (window.location.pathname.includes('/expenses')) {
        statusMessages = [
            "Initializing expense tracker...",
            "Loading your transactions...",
            "Calculating expense totals...",
            "Preparing expense categories...",
            "Expense tracker almost ready..."
        ];
    } else if (window.location.pathname.includes('/profile')) {
        statusMessages = [
            "Loading your profile...",
            "Retrieving account information...",
            "Preparing profile settings...",
            "Loading account preferences...",
            "Profile almost ready..."
        ];
    } else if (window.location.pathname.includes('/analytics')) {
        statusMessages = [
            "Initializing analytics...",
            "Calculating financial metrics...",
            "Generating financial charts...",
            "Analyzing spending patterns...",
            "Analytics almost ready..."
        ];
    } else if (window.location.pathname.includes('/chatbot')) {
        statusMessages = [
            "Initializing Budget Assistant...",
            "Loading conversation interface...",
            "Connecting to AI services...",
            "Preparing financial advisor...",
            "Budget Assistant almost ready..."
        ];
    } else if (window.location.pathname.includes('/admin')) {
        statusMessages = [
            "Initializing admin panel...",
            "Loading system data...",
            "Preparing administrative tools...",
            "Generating analytics reports...",
            "Admin panel almost ready..."
        ];
    } else if (window.location.pathname.includes('/budget')) {
        statusMessages = [
            "Initializing budget manager...",
            "Loading your budgets...",
            "Calculating budget allocations...",
            "Preparing budget summaries...",
            "Budget manager almost ready..."
        ];
    } else if (window.location.pathname.includes('/reminders')) {
        statusMessages = [
            "Initializing reminders...",
            "Loading your payment schedules...",
            "Organizing upcoming payments...",
            "Preparing notification settings...",
            "Reminders almost ready..."
        ];
    }

    // Track loading progress
    let progress = 0;
    const totalSteps = 100;

    // Longer loading time for dashboard page to show the beautiful animation
    let minLoadTime = 1500; // Minimum loading time in ms
    let maxLoadTime = 2500; // Maximum loading time in ms

    // Special timing for different pages
    if (window.location.pathname.includes('/dashboard')) {
        minLoadTime = 2000; // Longer minimum for dashboard
        maxLoadTime = 3000; // Longer maximum for dashboard
    } else if (window.location.pathname.includes('/expenses')) {
        minLoadTime = 1800; // Slightly longer for expenses
        maxLoadTime = 2800; // Slightly longer for expenses
    } else if (window.location.pathname.includes('/analytics')) {
        minLoadTime = 1800; // Slightly longer for analytics (data-heavy)
        maxLoadTime = 2800; // Slightly longer for analytics (data-heavy)
    } else if (window.location.pathname.includes('/admin')) {
        minLoadTime = 1800; // Slightly longer for admin (data-heavy)
        maxLoadTime = 2800; // Slightly longer for admin (data-heavy)
    } else if (window.location.pathname.includes('/budget')) {
        minLoadTime = 1700; // Slightly longer for budgets
        maxLoadTime = 2600; // Slightly longer for budgets
    } else if (window.location.pathname.includes('/reminders')) {
        minLoadTime = 1700; // Slightly longer for reminders
        maxLoadTime = 2600; // Slightly longer for reminders
    }

    // Calculate a random loading time between min and max
    const loadTime = Math.random() * (maxLoadTime - minLoadTime) + minLoadTime;
    const incrementInterval = loadTime / totalSteps;

    // Update status message based on progress
    function updateStatus(progress) {
        if (progress < 20) {
            loaderStatus.textContent = statusMessages[0];
        } else if (progress < 40) {
            loaderStatus.textContent = statusMessages[1];
        } else if (progress < 60) {
            loaderStatus.textContent = statusMessages[2];
        } else if (progress < 80) {
            loaderStatus.textContent = statusMessages[3];
        } else {
            loaderStatus.textContent = statusMessages[4];
        }
    }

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
    window.addEventListener('load', function () {
        // If the page loads faster than our animation, speed up to 100%
        if (progress < 100) {
            clearInterval(progressInterval);
            progress = 100;
            progressBar.style.width = '100%';
            updateStatus(progress);

            setTimeout(() => {
                loaderContainer.classList.add('hidden');

                setTimeout(() => {
                    loaderContainer.remove();
                }, 500);
            }, 300);
        }
    });

    // Handle cases where the page has been in the background
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden && loaderContainer && progress < 100) {
            // If page becomes visible again and loader is still showing, complete it
            clearInterval(progressInterval);
            progress = 100;
            progressBar.style.width = '100%';
            updateStatus(progress);

            setTimeout(() => {
                loaderContainer.classList.add('hidden');

                setTimeout(() => {
                    loaderContainer.remove();
                }, 500);
            }, 300);
        }
    });
});

// Create loader on page refresh or navigation
window.addEventListener('beforeunload', function () {
    // Check if user is authenticated
    const isAuthenticated = document.body.classList.contains('authenticated') ||
        window.location.pathname.includes('/dashboard') ||
        window.location.pathname.includes('/expenses') ||
        window.location.pathname.includes('/admin') ||
        window.location.pathname.includes('/profile') ||
        window.location.pathname.includes('/analytics') ||
        window.location.pathname.includes('/chatbot') ||
        window.location.pathname.includes('/budget') ||
        window.location.pathname.includes('/reminders');

    if (isAuthenticated) {
        // Set flag to show loader on next page load
        localStorage.setItem('showLoader', 'true');
    }
});
