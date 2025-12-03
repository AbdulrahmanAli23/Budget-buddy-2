/**
 * Notifications System for Budget Buddy
 *
 * This script handles the reminder notifications functionality
 * including fetching notifications, displaying them in the dropdown,
 * and updating the notification badge.
 *
 * It uses localStorage to maintain notification state across pages.
 */

document.addEventListener('DOMContentLoaded', function () {
    // Get DOM elements
    const notificationBell = document.getElementById('notificationBell');
    const notificationBadge = document.getElementById('notificationBadge');
    const notificationDropdown = document.getElementById('notificationDropdown');
    const notificationList = document.getElementById('notificationList');

    if (!notificationBell || !notificationBadge || !notificationDropdown || !notificationList) {
        console.log('Notification elements not found');
        return;
    }

    // Notification state management
    const notificationState = {
        // Get viewed notifications from localStorage
        getViewedNotifications: function () {
            const viewed = localStorage.getItem('viewedNotifications');
            return viewed ? JSON.parse(viewed) : [];
        },

        // Save viewed notifications to localStorage
        saveViewedNotifications: function (notifications) {
            localStorage.setItem('viewedNotifications', JSON.stringify(notifications));
        },

        // Mark notifications as viewed
        markAsViewed: function (notificationIds) {
            const viewed = this.getViewedNotifications();
            const updatedViewed = [...new Set([...viewed, ...notificationIds])];
            this.saveViewedNotifications(updatedViewed);
        },

        // Check if notification is viewed
        isViewed: function (notificationId) {
            const viewed = this.getViewedNotifications();
            return viewed.includes(notificationId);
        },

        // Get last notification check time
        getLastCheckTime: function () {
            return localStorage.getItem('lastNotificationCheck') || null;
        },

        // Save last notification check time
        saveLastCheckTime: function () {
            localStorage.setItem('lastNotificationCheck', new Date().toISOString());
        }
    };

    // Initialize notifications
    initNotifications();

    // Variables to track click state
    let isMouseDown = false;
    let startX = 0;
    let startY = 0;

    // Toggle dropdown when clicking the bell
    notificationBell.addEventListener('mousedown', function (e) {
        isMouseDown = true;
        startX = e.clientX;
        startY = e.clientY;
    });

    notificationBell.addEventListener('mouseup', function (e) {
        if (!isMouseDown) return;

        // Check if it's a click (not a drag)
        const distX = Math.abs(e.clientX - startX);
        const distY = Math.abs(e.clientY - startY);

        if (distX < 5 && distY < 5) {
            e.stopPropagation();
            e.preventDefault();

            // Toggle active class
            const isActive = notificationBell.classList.contains('active');

            // Close any other dropdowns or menus that might be open
            const activeElements = document.querySelectorAll('.active');
            activeElements.forEach(el => {
                if (el !== notificationBell && el !== notificationDropdown) {
                    el.classList.remove('active');
                }
            });

            // Toggle this dropdown
            notificationBell.classList.toggle('active');

            // If opening the dropdown, fetch notifications
            if (!isActive) {
                fetchNotifications();

                // Add overlay to prevent interaction with background elements
                addOverlay();
            } else {
                // Remove overlay when closing
                removeOverlay();
            }
        }

        isMouseDown = false;
    });

    // Cancel the click if mouse moves too much
    notificationBell.addEventListener('mousemove', function (e) {
        if (!isMouseDown) return;

        const distX = Math.abs(e.clientX - startX);
        const distY = Math.abs(e.clientY - startY);

        if (distX > 5 || distY > 5) {
            isMouseDown = false;
        }
    });

    // Handle touch events for mobile
    notificationBell.addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });

    notificationBell.addEventListener('touchend', function (e) {
        if (!e.changedTouches[0]) return;

        const distX = Math.abs(e.changedTouches[0].clientX - startX);
        const distY = Math.abs(e.changedTouches[0].clientY - startY);

        if (distX < 10 && distY < 10) {
            e.preventDefault();

            // Toggle active class
            const isActive = notificationBell.classList.contains('active');

            // Toggle this dropdown
            notificationBell.classList.toggle('active');

            // If opening the dropdown, fetch notifications
            if (!isActive) {
                fetchNotifications();
                addOverlay();
            } else {
                removeOverlay();
            }
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function (e) {
        if (notificationBell.classList.contains('active') &&
            !notificationBell.contains(e.target) &&
            !notificationDropdown.contains(e.target)) {

            notificationBell.classList.remove('active');
            removeOverlay();
        }
    });

    // Prevent dropdown from closing when clicking inside it
    notificationDropdown.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    // Close dropdown when pressing Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && notificationBell.classList.contains('active')) {
            notificationBell.classList.remove('active');
            removeOverlay();
        }
    });

    // Add overlay to prevent interaction with background
    function addOverlay() {
        // Check if overlay already exists
        if (document.getElementById('notification-overlay')) {
            return;
        }

        // Create overlay
        const overlay = document.createElement('div');
        overlay.id = 'notification-overlay';
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        overlay.style.zIndex = '9000';
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.3s ease';

        // Add click event to close dropdown when clicking overlay
        overlay.addEventListener('click', function () {
            notificationBell.classList.remove('active');
            removeOverlay();
        });

        // Add to body
        document.body.appendChild(overlay);

        // Trigger reflow to enable transition
        overlay.offsetHeight;

        // Show overlay
        overlay.style.opacity = '1';
    }

    // Remove overlay
    function removeOverlay() {
        const overlay = document.getElementById('notification-overlay');
        if (overlay) {
            overlay.style.opacity = '0';

            // Remove after transition
            setTimeout(function () {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 300);
        }
    }

    /**
     * Initialize notifications system
     */
    function initNotifications() {
        // Fetch notification count on page load
        fetchNotificationCount();

        // Set up periodic refresh (every 5 minutes)
        setInterval(fetchNotificationCount, 5 * 60 * 1000);
    }

    /**
     * Fetch notification count from the server
     */
    function fetchNotificationCount() {
        // Check if we need to fetch (don't fetch too frequently)
        const lastCheck = notificationState.getLastCheckTime();
        const now = new Date();

        if (lastCheck) {
            const lastCheckTime = new Date(lastCheck);
            const timeDiff = now - lastCheckTime;

            // If last check was less than 5 minutes ago, use cached data
            if (timeDiff < 5 * 60 * 1000) {
                const cachedCount = localStorage.getItem('notificationCount');
                if (cachedCount) {
                    updateNotificationBadge(parseInt(cachedCount, 10));
                    return;
                }
            }
        }

        fetch('/reminders/notifications')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Get the total count of unread notifications
                    const totalCount = data.totalCount;

                    // Save count to localStorage
                    localStorage.setItem('notificationCount', totalCount.toString());

                    // Update badge
                    updateNotificationBadge(totalCount);

                    // Save last check time
                    notificationState.saveLastCheckTime();
                }
            })
            .catch(error => {
                console.error('Error fetching notification count:', error);
            });
    }

    /**
     * Update the notification badge with the count
     */
    function updateNotificationBadge(count) {
        if (count > 0) {
            notificationBadge.textContent = count > 99 ? '99+' : count;
            notificationBadge.classList.add('active');
            notificationBadge.style.display = 'flex';
        } else {
            notificationBadge.textContent = '0';
            notificationBadge.classList.remove('active');
            notificationBadge.style.display = 'none';
        }
    }

    /**
     * Fetch notifications from the server
     */
    function fetchNotifications() {
        // Show loading state
        notificationList.innerHTML = `
            <div class="notification-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Loading reminders...</span>
            </div>
        `;

        fetch('/reminders/notifications')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Mark all notifications as viewed when dropdown is opened
                    const notificationIds = data.notifications.map(n => n._id);

                    // Render notifications with viewed status
                    renderNotifications(data.notifications, data.totalCount, data.hasMore);

                    // After rendering, mark them as viewed
                    notificationState.markAsViewed(notificationIds);

                    // Update badge count (should be 0 after viewing)
                    localStorage.setItem('notificationCount', '0');
                    updateNotificationBadge(0);
                } else {
                    showError('Failed to load notifications');
                }
            })
            .catch(error => {
                console.error('Error fetching notifications:', error);
                showError('Error loading notifications');
            });
    }

    /**
     * Render notifications in the dropdown
     */
    function renderNotifications(notifications, totalCount, hasMore) {
        if (notifications.length === 0) {
            notificationList.innerHTML = `
                <div class="notification-empty">
                    <i class="fas fa-check-circle"></i>
                    <p>No upcoming reminders</p>
                </div>
            `;
            return;
        }

        let html = '';

        notifications.forEach(notification => {
            // Check if notification has been viewed
            const isViewed = notificationState.isViewed(notification._id);
            const viewedClass = isViewed ? 'notification-viewed' : '';

            // Choose icon based on notification type
            const iconClass = notification.type === 'budget' ? 'fas fa-piggy-bank' : 'fas fa-calendar-alt';
            const statusText = notification.type === 'budget' ?
                (notification.statusClass === 'warning' ? 'Budget Warning' : 'Budget Exceeded') :
                getStatusText(notification.statusClass);

            html += `
                <div class="notification-item ${viewedClass}" data-id="${notification._id}">
                    <div class="notification-icon ${notification.statusClass}">
                        <i class="${iconClass}"></i>
                    </div>
                    <div class="notification-content">
                        <div class="notification-title">${notification.title}</div>
                        <div class="notification-info">
                            <span class="notification-date">${notification.relativeDate}</span>
                            <span class="notification-amount">$${notification.amount.toFixed(2)}</span>
                            ${notification.type === 'budget' ? `<span class="budget-percentage">${notification.percentage.toFixed(1)}%</span>` : ''}
                        </div>
                        <span class="notification-status ${notification.statusClass}">
                            ${statusText}
                        </span>
                    </div>
                </div>
            `;
        });

        if (hasMore) {
            html += `
                <div class="notification-item view-more">
                    <div class="notification-content text-center">
                        <div class="notification-title">
                            ${totalCount - notifications.length} more reminders...
                        </div>
                    </div>
                </div>
            `;
        }

        notificationList.innerHTML = html;

        // Add click event to notification items
        const notificationItems = notificationList.querySelectorAll('.notification-item:not(.view-more)');
        notificationItems.forEach(item => {
            item.addEventListener('click', function () {
                const reminderId = this.getAttribute('data-id');
                window.location.href = `/reminders?highlight=${reminderId}`;
            });
        });

        // Add click event to "view more" item
        const viewMoreItem = notificationList.querySelector('.view-more');
        if (viewMoreItem) {
            viewMoreItem.addEventListener('click', function () {
                window.location.href = '/reminders';
            });
        }
    }

    /**
     * Show error message in the notification list
     */
    function showError(message) {
        notificationList.innerHTML = `
            <div class="notification-empty">
                <i class="fas fa-exclamation-circle"></i>
                <p>${message}</p>
            </div>
        `;
    }

    /**
     * Get status text based on status class
     */
    function getStatusText(statusClass) {
        switch (statusClass) {
            case 'overdue':
                return 'Overdue';
            case 'today':
                return 'Today';
            case 'tomorrow':
                return 'Tomorrow';
            case 'upcoming':
                return 'Upcoming';
            default:
                return 'Pending';
        }
    }
});
