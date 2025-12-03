/**
 * Mobile Optimizations
 * 
 * This script provides optimizations for mobile devices:
 * - Improved touch interactions
 * - Better scrolling behavior
 * - Responsive adjustments
 * - Performance optimizations
 */

document.addEventListener('DOMContentLoaded', function() {
    // Detect mobile devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    
    if (isMobile) {
        // Add mobile class to body
        document.body.classList.add('mobile-device');
        
        // Optimize tables for mobile
        const tables = document.querySelectorAll('.transactions-table');
        tables.forEach(table => {
            table.classList.add('mobile-optimized');
        });
        
        // Show mobile cards instead of tables
        const mobileCards = document.querySelectorAll('.transactions-cards');
        mobileCards.forEach(cards => {
            cards.style.display = 'block';
        });
        
        // Hide desktop tables on very small screens
        if (window.innerWidth < 576) {
            tables.forEach(table => {
                table.style.display = 'none';
            });
        }
        
        // Optimize forms for mobile
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                // Increase touch target size
                input.classList.add('mobile-input');
                
                // Add autocomplete attributes for better mobile keyboard experience
                if (input.type === 'email') {
                    input.setAttribute('autocomplete', 'email');
                } else if (input.type === 'password') {
                    input.setAttribute('autocomplete', 'current-password');
                } else if (input.type === 'tel') {
                    input.setAttribute('autocomplete', 'tel');
                } else if (input.name.includes('name')) {
                    input.setAttribute('autocomplete', 'name');
                }
            });
            
            // Make buttons larger on mobile
            const buttons = form.querySelectorAll('button');
            buttons.forEach(button => {
                button.classList.add('mobile-button');
            });
        });
        
        // Optimize scrolling
        const scrollableElements = document.querySelectorAll('.chatbot-messages, .main-content');
        scrollableElements.forEach(element => {
            element.style.webkitOverflowScrolling = 'touch';
        });
        
        // Add touch feedback to clickable elements
        const clickableElements = document.querySelectorAll('button, .menu-item, .action-btn, .card-link');
        clickableElements.forEach(element => {
            element.addEventListener('touchstart', function() {
                this.classList.add('touch-active');
            });
            
            element.addEventListener('touchend', function() {
                this.classList.remove('touch-active');
            });
        });
    }
    
    // Handle orientation changes
    window.addEventListener('orientationchange', function() {
        // Refresh layout after orientation change
        setTimeout(function() {
            window.scrollTo(0, 0);
            
            // Adjust chart sizes if they exist
            const charts = document.querySelectorAll('canvas');
            charts.forEach(chart => {
                if (chart.chart) {
                    chart.chart.resize();
                }
            });
        }, 200);
    });
    
    // Optimize images for mobile
    if (isMobile) {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            // Add loading="lazy" for better performance
            img.setAttribute('loading', 'lazy');
            
            // Use smaller images on mobile if available
            const src = img.getAttribute('src');
            if (src && src.includes('.')) {
                const parts = src.split('.');
                const ext = parts.pop();
                const base = parts.join('.');
                
                // Check if mobile version exists
                const mobileImg = new Image();
                mobileImg.src = `${base}-mobile.${ext}`;
                
                mobileImg.onload = function() {
                    img.src = mobileImg.src;
                };
            }
        });
    }
});
