document.addEventListener('DOMContentLoaded', function() {
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateChartsForTheme(newTheme);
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

    // Time Period Selector
    const periodButtons = document.querySelectorAll('.period-btn');
    periodButtons.forEach(button => {
        button.addEventListener('click', function() {
            periodButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            updateChartsForPeriod(this.textContent.toLowerCase());
        });
    });

    // Initialize Charts
    const chartTextColor = getComputedStyle(document.documentElement).getPropertyValue('--text');
    const gridLineColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary');
    
    // Income vs Expenses Chart
    const incomeExpenseCtx = document.getElementById('incomeExpenseChart').getContext('2d');
    const incomeExpenseChart = new Chart(incomeExpenseCtx, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [
                {
                    label: 'Income',
                    data: [1200, 800, 1500, 750],
                    backgroundColor: '#00b894',
                    borderRadius: 6
                },
                {
                    label: 'Expenses',
                    data: [850, 600, 1200, 500],
                    backgroundColor: '#d63031',
                    borderRadius: 6
                }
            ]
        },
        options: getChartOptions('Weekly Comparison ($)')
    });

    // Expense Breakdown Chart
    const expenseCtx = document.getElementById('expenseChart').getContext('2d');
    const expenseChart = new Chart(expenseCtx, {
        type: 'doughnut',
        data: {
            labels: ['Housing', 'Food', 'Transportation', 'Entertainment', 'Health', 'Shopping', 'Other'],
            datasets: [{
                data: [1200, 450, 180, 320, 150, 220, 350.5],
                backgroundColor: [
                    '#6c5ce7',
                    '#00cec9',
                    '#a29bfe',
                    '#fd79a8',
                    '#55efc4',
                    '#ffeaa7',
                    '#fab1a0'
                ],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: chartTextColor,
                        font: {
                            size: 12
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            let value = context.raw || 0;
                            let total = context.dataset.data.reduce((a, b) => a + b, 0);
                            let percentage = Math.round((value / total) * 100);
                            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '70%',
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });

    // Income Sources Chart
    const incomeCtx = document.getElementById('incomeChart').getContext('2d');
    const incomeChart = new Chart(incomeCtx, {
        type: 'pie',
        data: {
            labels: ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'],
            datasets: [{
                data: [3000, 800, 250, 100, 100],
                backgroundColor: [
                    '#6c5ce7',
                    '#00cec9',
                    '#a29bfe',
                    '#fd79a8',
                    '#55efc4'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: chartTextColor,
                        font: {
                            size: 12
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            let value = context.raw || 0;
                            let total = context.dataset.data.reduce((a, b) => a + b, 0);
                            let percentage = Math.round((value / total) * 100);
                            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });

    // Monthly Trend Chart
    const monthlyTrendCtx = document.getElementById('monthlyTrendChart').getContext('2d');
    const monthlyTrendChart = new Chart(monthlyTrendCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Income',
                    data: [3800, 4200, 4000, 4300, 4100, 4250],
                    borderColor: '#00b894',
                    backgroundColor: 'rgba(0, 184, 148, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Expenses',
                    data: [2800, 3000, 2900, 3100, 2950, 2870],
                    borderColor: '#d63031',
                    backgroundColor: 'rgba(214, 48, 49, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Savings',
                    data: [1000, 1200, 1100, 1200, 1150, 1380],
                    borderColor: '#6c5ce7',
                    backgroundColor: 'rgba(108, 92, 231, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: getChartOptions('Monthly Trend ($)')
    });

    // Helper function for chart options
    function getChartOptions(title) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: chartTextColor
                    }
                },
                title: {
                    display: true,
                    text: title,
                    color: chartTextColor,
                    font: {
                        size: 14
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: $${context.raw.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: gridLineColor,
                        borderColor: gridLineColor
                    },
                    ticks: {
                        color: chartTextColor
                    }
                },
                y: {
                    grid: {
                        color: gridLineColor,
                        borderColor: gridLineColor
                    },
                    ticks: {
                        color: chartTextColor,
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        };
    }

    // Update charts when theme changes
    function updateChartsForTheme(theme) {
        const textColor = theme === 'dark' ? '#f5f6fa' : '#2d3436';
        const gridColor = theme === 'dark' ? '#a29bfe' : '#dfe6e9';
        
        // Update all charts
        [incomeExpenseChart, expenseChart, incomeChart, monthlyTrendChart].forEach(chart => {
            if (chart.options.plugins.legend) {
                chart.options.plugins.legend.labels.color = textColor;
            }
            if (chart.options.plugins.title) {
                chart.options.plugins.title.color = textColor;
            }
            if (chart.options.scales) {
                if (chart.options.scales.x) {
                    chart.options.scales.x.ticks.color = textColor;
                    chart.options.scales.x.grid.color = gridColor;
                    chart.options.scales.x.grid.borderColor = gridColor;
                }
                if (chart.options.scales.y) {
                    chart.options.scales.y.ticks.color = textColor;
                    chart.options.scales.y.grid.color = gridColor;
                    chart.options.scales.y.grid.borderColor = gridColor;
                }
            }
            chart.update();
        });
    }

    // Simulate data update when period changes
    function updateChartsForPeriod(period) {
        showToast(`Showing data for ${period}`, 'success');
        
        // In a real app, you would fetch new data based on the period
        // This is just a simulation
        let labels, incomeData, expenseData;
        
        switch(period) {
            case 'today':
                labels = ['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'];
                incomeData = [0, 0, 0, 150, 300, 200, 50, 0];
                expenseData = [0, 0, 0, 30, 80, 120, 60, 40];
                break;
            case 'week':
                labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                incomeData = [800, 600, 700, 900, 500, 300, 450];
                expenseData = [400, 350, 500, 300, 450, 600, 350];
                break;
            case 'month':
                labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
                incomeData = [1200, 800, 1500, 750];
                expenseData = [850, 600, 1200, 500];
                break;
            case 'quarter':
                labels = ['Month 1', 'Month 2', 'Month 3'];
                incomeData = [4250, 4100, 4400];
                expenseData = [2870, 2950, 3100];
                break;
            case 'year':
                labels = ['Q1', 'Q2', 'Q3', 'Q4'];
                incomeData = [12500, 13000, 12800, 13500];
                expenseData = [8900, 9200, 9000, 9500];
                break;
        }
        
        // Update charts with new data
        incomeExpenseChart.data.labels = labels;
        incomeExpenseChart.data.datasets[0].data = incomeData;
        incomeExpenseChart.data.datasets[1].data = expenseData;
        incomeExpenseChart.update();
        
        // Update the title to reflect the period
        incomeExpenseChart.options.plugins.title.text = `${period.charAt(0).toUpperCase() + period.slice(1)}ly Comparison ($)`;
        incomeExpenseChart.update();
    }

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