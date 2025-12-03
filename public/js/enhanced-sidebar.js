/**
 * Enhanced Sidebar Functionality
 * 
 * This script provides enhanced functionality for the sidebar:
 * - Improved toggle behavior
 * - Persistent state across page loads
 * - Better mobile responsiveness
 * - Smooth animations
 */

document.addEventListener('DOMContentLoaded', function () {
    // Get sidebar elements
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.querySelector('.toggle-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const mainContent = document.querySelector('.main-content');

    // Load sidebar state from localStorage
    const sidebarState = localStorage.getItem('sidebarState');
    if (sidebarState === 'collapsed') {
        sidebar.classList.add('collapsed');
        if (mainContent && window.innerWidth > 576) {
            mainContent.style.marginLeft = '80px';
        }
    }

    // Apply active state to current menu item
    if (menuItems.length > 0) {
        const currentPath = window.location.pathname;

        menuItems.forEach(item => {
            const link = item.querySelector('a');
            if (link && link.getAttribute('href') === currentPath) {
                item.classList.add('active');
            }
        });
    }

    // Toggle sidebar
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            sidebar.classList.toggle('collapsed');

            // Save state to localStorage
            localStorage.setItem('sidebarState',
                sidebar.classList.contains('collapsed') ? 'collapsed' : 'expanded'
            );

            // Adjust main content margin only on desktop
            if (mainContent && window.innerWidth > 576) {
                mainContent.style.marginLeft =
                    sidebar.classList.contains('collapsed') ? '80px' : '280px';
            }
        });
    }

    // Handle menu item clicks
    menuItems.forEach(item => {
        item.addEventListener('click', function () {
            // Remove active class from all items
            menuItems.forEach(i => i.classList.remove('active'));

            // Add active class to clicked item
            this.classList.add('active');

            // On mobile, close sidebar after clicking
            if (window.innerWidth <= 576) {
                // Add a small delay to allow the click to register
                setTimeout(() => {
                    const link = this.querySelector('a');
                    if (link) {
                        window.location.href = link.getAttribute('href');
                    }
                }, 100);
            }
        });
    });

    // Handle mobile sidebar
    function handleMobileView() {
        if (window.innerWidth <= 576) {
            // On mobile, always use bottom navigation style
            if (sidebar) {
                sidebar.classList.add('collapsed');
                sidebar.style.position = 'fixed';
                sidebar.style.bottom = '0';
                sidebar.style.left = '0';
                sidebar.style.right = '0';
                sidebar.style.top = 'auto';
                sidebar.style.width = '100%';
                sidebar.style.height = '60px';
                sidebar.style.zIndex = '1000';
            }

            // Adjust main content margin
            if (mainContent) {
                mainContent.style.marginLeft = '0';
                mainContent.style.paddingBottom = '80px';
            }
        } else if (window.innerWidth <= 1024) {
            // On tablet, use collapsed state
            if (sidebar && !sidebar.classList.contains('collapsed')) {
                sidebar.classList.add('collapsed');
            }

            // Reset sidebar position for tablet
            if (sidebar) {
                sidebar.style.position = 'fixed';
                sidebar.style.top = '0';
                sidebar.style.left = '0';
                sidebar.style.bottom = '0';
                sidebar.style.right = 'auto';
                sidebar.style.width = '80px';
                sidebar.style.height = '100%';
            }

            // Adjust main content margin
            if (mainContent) {
                mainContent.style.marginLeft = '80px';
                mainContent.style.paddingBottom = '30px';
            }
        } else {
            // On desktop, restore saved state
            if (sidebar) {
                // Reset sidebar position for desktop
                sidebar.style.position = 'fixed';
                sidebar.style.top = '0';
                sidebar.style.left = '0';
                sidebar.style.bottom = '0';
                sidebar.style.right = 'auto';
                sidebar.style.height = '100%';

                if (sidebarState === 'collapsed') {
                    sidebar.classList.add('collapsed');
                    sidebar.style.width = '80px';
                    if (mainContent) {
                        mainContent.style.marginLeft = '80px';
                    }
                } else {
                    sidebar.classList.remove('collapsed');
                    sidebar.style.width = '280px';
                    if (mainContent) {
                        mainContent.style.marginLeft = '280px';
                    }
                }
                mainContent.style.paddingBottom = '30px';
            }
        }
    }

    // Run on load
    handleMobileView();

    // Run on resize
    let resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(handleMobileView, 250);
    });

    // Add touch support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
    }, false);

    document.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, false);

    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDistance = touchEndX - touchStartX;

        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                // Swipe right - expand sidebar (only on desktop/tablet)
                if (window.innerWidth > 576) {
                    sidebar.classList.remove('collapsed');
                    if (mainContent) {
                        mainContent.style.marginLeft = '280px';
                    }
                    localStorage.setItem('sidebarState', 'expanded');
                }
            } else {
                // Swipe left - collapse sidebar (only on desktop/tablet)
                if (window.innerWidth > 576) {
                    sidebar.classList.add('collapsed');
                    if (mainContent) {
                        mainContent.style.marginLeft = '80px';
                    }
                    localStorage.setItem('sidebarState', 'collapsed');
                }
            }
        }
    }
});
