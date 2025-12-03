// Admin page JavaScript

document.addEventListener('DOMContentLoaded', function () {
    // Handle sidebar toggle for admin pages
    const toggleBtn = document.querySelector('.toggle-btn');
    const sidebar = document.querySelector('.sidebar');
    const adminContent = document.querySelector('.admin-content');

    if (toggleBtn && sidebar && adminContent) {
        toggleBtn.addEventListener('click', function () {
            sidebar.classList.toggle('collapsed');

            // Update admin content margin
            if (sidebar.classList.contains('collapsed')) {
                adminContent.style.marginLeft = '80px';
            } else {
                adminContent.style.marginLeft = '250px';
            }
        });
    }

    // Responsive handling
    function handleResponsive() {
        if (window.innerWidth <= 768 && adminContent) {
            adminContent.style.marginLeft = '0';
        } else if (adminContent) {
            if (sidebar && sidebar.classList.contains('collapsed')) {
                adminContent.style.marginLeft = '80px';
            } else {
                adminContent.style.marginLeft = '0px';
            }
        }
    }

    // Initial call
    handleResponsive();

    // Listen for window resize
    window.addEventListener('resize', handleResponsive);
});
