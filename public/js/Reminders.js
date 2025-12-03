document.addEventListener('DOMContentLoaded', function() {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        showToast(`Switched to ${newTheme} mode`, 'success');
    });

    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Sidebar Toggle
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.querySelector('.toggle-btn');
    
    toggleBtn.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
        const icon = toggleBtn.querySelector('.toggle-icon');
        const text = toggleBtn.querySelector('.menu-text');
        
        if (sidebar.classList.contains('collapsed')) {
            icon.classList.replace('fa-chevron-left', 'fa-chevron-right');
            text.textContent = 'Expand';
        } else {
            icon.classList.replace('fa-chevron-right', 'fa-chevron-left');
            text.textContent = 'Collapse';
        }
    });

    // Reminder Modals
    const reminderModal = document.getElementById('reminderModal');
    const addReminderBtn = document.getElementById('addReminderBtn');
    const addFirstReminderBtn = document.getElementById('addFirstReminderBtn');
    const closeModalBtn = document.getElementById('closeModal');
    const cancelReminderBtn = document.getElementById('cancelReminderBtn');
    
    const snoozeModal = document.getElementById('snoozeModal');
    const closeSnoozeModalBtn = document.getElementById('closeSnoozeModal');
    const cancelSnoozeBtn = document.getElementById('cancelSnoozeBtn');
    
    // Open add reminder modal
    [addReminderBtn, addFirstReminderBtn].forEach(btn => {
        btn.addEventListener('click', function() {
            reminderModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });
    
    // Close modals
    [closeModalBtn, cancelReminderBtn].forEach(btn => {
        btn.addEventListener('click', function() {
            reminderModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
    
    [closeSnoozeModalBtn, cancelSnoozeBtn].forEach(btn => {
        btn.addEventListener('click', function() {
            snoozeModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
    
    // Close modal when clicking outside
    [reminderModal, snoozeModal].forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });

    // Reminder Form Submission
    const reminderForm = document.getElementById('reminderForm');
    reminderForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('reminderTitle').value;
        const description = document.getElementById('reminderDescription').value;
        const category = document.getElementById('reminderCategory').value;
        const amount = document.getElementById('reminderAmount').value;
        const date = document.getElementById('reminderDate').value;
        const repeat = document.getElementById('reminderRepeat').value;
        const priority = document.getElementById('reminderPriority').value;
        const notification = document.getElementById('reminderNotification').checked;
        
        if (!title || !category || !date) {
            showToast('Please fill all required fields', 'error');
            return;
        }
        
        console.log('Reminder submitted:', { 
            title, 
            description, 
            category, 
            amount, 
            date, 
            repeat, 
            priority, 
            notification 
        });
        
        showToast('Reminder added successfully!', 'success');
        
        // In a real app, you would add the reminder to the list here
        reminderForm.reset();
        reminderModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Hide empty state if shown
        document.getElementById('emptyState').style.display = 'none';
    });

    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('reminderDate').valueAsDate = tomorrow;

    // Filter Reminders
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.textContent.toLowerCase();
            showToast(`Showing ${filter} reminders`, 'success');
            
            // In a real app, you would filter the reminders here
            // For demo purposes, we'll just show/hide the empty state for "Completed"
            if (filter === 'completed') {
                document.getElementById('remindersList').style.display = 'none';
                document.getElementById('emptyState').style.display = 'flex';
            } else {
                document.getElementById('remindersList').style.display = 'flex';
                document.getElementById('emptyState').style.display = 'none';
            }
        });
    });

    // Reminder Actions
    const completeButtons = document.querySelectorAll('.action-btn.complete:not([disabled])');
    const snoozeButtons = document.querySelectorAll('.action-btn.snooze:not([disabled])');
    const deleteButtons = document.querySelectorAll('.action-btn.delete');
    
    completeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.reminder-card');
            card.classList.add('completed');
            
            // Disable action buttons
            card.querySelectorAll('.action-btn:not(.delete)').forEach(btn => {
                btn.disabled = true;
            });
            
            showToast('Reminder marked as completed', 'success');
        });
    });
    
    snoozeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            snoozeModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });
    
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            if (confirm('Are you sure you want to delete this reminder?')) {
                const card = this.closest('.reminder-card');
                card.style.animation = 'fadeOut 0.3s forwards';
                
                setTimeout(() => {
                    card.remove();
                    showToast('Reminder deleted', 'success');
                    
                    // Check if all reminders are gone
                    if (document.querySelectorAll('.reminder-card').length === 0) {
                        document.getElementById('emptyState').style.display = 'flex';
                    }
                }, 300);
            }
        });
    });

    // Snooze Options
    const snoozeOptions = document.querySelectorAll('.snooze-option');
    snoozeOptions.forEach(option => {
        option.addEventListener('click', function() {
            const text = this.querySelector('span').textContent;
            snoozeModal.classList.remove('active');
            document.body.style.overflow = 'auto';
            showToast(`Reminder snoozed until ${text.toLowerCase()}`, 'success');
        });
    });

    // Menu Item Active State
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Toast Notification System
    function showToast(message, type) {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `
            <i class="fas ${icon} toast-icon"></i>
            <span class="toast-message">${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3500);
    }
});