document.addEventListener('DOMContentLoaded', function() {
    // Get all steps
    const steps = document.querySelectorAll('.step');

    // Function to update steps
    function updateSteps(currentStep) {
        steps.forEach((step, index) => {
            if (index < currentStep) {
                // Completed steps
                step.classList.add('active');
                const icon = step.querySelector('.step-icon');
                icon.className = 'fas fa-check-circle step-icon';
            } else if (index === currentStep) {
                // Current step
                step.classList.add('active');
                const icon = step.querySelector('.step-icon');
                icon.className = 'fas fa-spinner fa-spin step-icon';
            } else {
                // Future steps
                step.classList.remove('active');
                const icon = step.querySelector('.step-icon');
                icon.className = 'fas fa-circle step-icon';
            }
        });
    }

    // Array of financial tips
    const tips = [
        "Setting up automatic savings can increase your savings rate by up to 30%.",
        "The 50/30/20 rule suggests spending 50% on needs, 30% on wants, and 20% on savings.",
        "Tracking your expenses can help you identify and eliminate unnecessary spending.",
        "Emergency funds should ideally cover 3-6 months of essential expenses.",
        "Paying yourself first means setting aside savings before spending on discretionary items.",
        "Reviewing your subscriptions regularly can save you hundreds of dollars annually.",
        "Using cash for discretionary spending can help you stay within your budget.",
        "Setting specific, measurable financial goals increases your chances of achieving them."
    ];

    // Function to update tips
    function updateTip() {
        const tipText = document.querySelector('.tip-text');
        const randomTip = tips[Math.floor(Math.random() * tips.length)];

        // Fade out
        tipText.style.opacity = 0;

        // Change text and fade in after a short delay
        setTimeout(() => {
            tipText.textContent = randomTip;
            tipText.style.opacity = 1;
        }, 500);
    }

    // Set initial step
    updateSteps(0);

    // Update tip every 2.5 seconds
    setInterval(updateTip, 2500);

    // Timeline for steps
    setTimeout(() => updateSteps(1), 1000);  // Step 2 after 1 second
    setTimeout(() => updateSteps(2), 2000);  // Step 3 after 2 seconds
    setTimeout(() => updateSteps(3), 3500);  // Step 4 after 3.5 seconds

    // Redirect to login page after animation completes
    setTimeout(() => {
        window.location.href = '/auth/login';
    }, 5000);  // Redirect after 5 seconds

    // Check for saved theme preference and apply it
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
});
