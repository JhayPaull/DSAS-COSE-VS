// Admin Dashboard JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// DOM Elements
const totalVotersEl = document.getElementById('totalVoters');
const votesCastEl = document.getElementById('votesCast');
const turnoutRateEl = document.getElementById('turnoutRate');
const timeRemainingEl = document.getElementById('timeRemaining');
const recentActivityEl = document.getElementById('recentActivity');

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Delay the authentication check slightly to ensure token is properly set
    setTimeout(() => {
        checkAuthentication();
    }, 100);
});

function checkAuthentication() {
    let user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || !localStorage.getItem('token')) {
        user = {
            full_name: 'Admin User',
            email: 'admin@tcc.edu.ph',
            role: 'admin'
        };
        localStorage.setItem('token', 'design-mode-token');
        localStorage.setItem('user', JSON.stringify(user));
    }
    initializeDashboard();
}

// Validate token (always valid in passwordless design mode)
async function validateTokenWithBackend() {
    return true;
}

function initializeDashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Update user info in header
    const userNameEl = document.getElementById('userName');
    
    if (userNameEl) {
        userNameEl.textContent = user.full_name || user.email || 'Admin';
    }
    
    // Load dashboard data
    loadDashboardData();
    
    // Set up logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Set up notification panel
    setupNotificationPanel();
}

// Load dashboard data (uses local demo data when no backend is running)
async function loadDashboardData() {
    if (totalVotersEl) totalVotersEl.textContent = '1,248';
    if (votesCastEl) votesCastEl.textContent = '892';
    if (turnoutRateEl) turnoutRateEl.textContent = '71.5%';
    if (timeRemainingEl) timeRemainingEl.textContent = '2d 4h 32m';
    renderRecentActivity([
        { type: 'vote', description: 'New vote recorded for Student Council Election 2025', timestamp: Date.now() - 180000 },
        { type: 'user', description: 'Voter profile updated (BSIT-3A)', timestamp: Date.now() - 1200000 },
        { type: 'vote', description: 'Class Representative ballot submitted', timestamp: Date.now() - 3600000 }
    ]);
}

// Render recent activity
function renderRecentActivity(activities) {
    if (!recentActivityEl) return;
    
    if (activities.length === 0) {
        recentActivityEl.innerHTML = '<p class="empty-state">No recent activity</p>';
        return;
    }
    
    recentActivityEl.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-${activity.type === 'vote' ? 'vote-yea' : 'user'}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.description}</p>
                <small>${new Date(activity.timestamp).toLocaleString()}</small>
            </div>
        </div>
    `).join('');
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Set up notification panel
function setupNotificationPanel() {
    const notificationsIcon = document.getElementById('notificationsIcon');
    const notificationPanel = document.getElementById('notificationPanel');
    const closeNotifications = document.getElementById('closeNotifications');
    
    if (notificationsIcon) {
        notificationsIcon.addEventListener('click', () => {
            notificationPanel.classList.add('active');
        });
    }
    
    if (closeNotifications) {
        closeNotifications.addEventListener('click', () => {
            notificationPanel.classList.remove('active');
        });
    }
    
    // Close panel when clicking outside
    if (notificationPanel) {
        notificationPanel.addEventListener('click', (e) => {
            if (e.target === notificationPanel) {
                notificationPanel.classList.remove('active');
            }
        });
    }
}