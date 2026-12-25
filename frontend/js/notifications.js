// Notifications JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// Default demo notifications stored in localStorage
function getLocalNotifications() {
    const saved = localStorage.getItem('demoNotifications');
    if (saved) return JSON.parse(saved);
    const defaults = [
        { id: '1', type: 'election', title: 'Student Council Election 2025 Open', message: 'Voting is now open. Cast your ballot before the deadline.', read: false, createdAt: Date.now() - 300000 },
        { id: '2', type: 'info', title: 'Design Mode Active', message: 'Frontend is running in passwordless local mode.', read: false, createdAt: Date.now() - 3600000 },
        { id: '3', type: 'success', title: 'Candidate Profiles Updated', message: 'View all candidates in the Voting page.', read: true, createdAt: Date.now() - 86400000 }
    ];
    localStorage.setItem('demoNotifications', JSON.stringify(defaults));
    return defaults;
}

// Check authentication (passwordless design mode)
function checkAuth() {
    let user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || !localStorage.getItem('token')) {
        user = { full_name: 'Admin User', email: 'admin@tcc.edu.ph', role: 'admin' };
        localStorage.setItem('token', 'design-mode-token');
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');
    const userAvatarEl = document.getElementById('userAvatar');
    
    if (userNameEl) {
        userNameEl.textContent = user.full_name || user.email || 'User';
    }
    
    if (userRoleEl) {
        const roleText = user.role === 'admin' ? 'Administrator' : 
                        user.role === 'sub-admin' ? 'Sub-Administrator' : 
                        'Voter';
        userRoleEl.textContent = roleText;
    }
    
    if (userAvatarEl) {
        if (user.photoURL) {
            userAvatarEl.innerHTML = `<img src="${user.photoURL}" alt="User Avatar">`;
        } else {
            const initials = (user.full_name || user.email || 'U').charAt(0).toUpperCase();
            userAvatarEl.textContent = initials;
        }
    }
    
    return true;
}

// Load notifications from localStorage
async function loadNotifications(filter = 'all') {
    const all = getLocalNotifications();
    const filtered = filter === 'unread' ? all.filter(n => !n.read)
                   : filter === 'read' ? all.filter(n => n.read)
                   : all;
    const unreadCount = all.filter(n => !n.read).length;
    updateNotificationBadge(unreadCount);
    
    if (window.location.pathname.includes('notifications')) {
        renderNotifications(filtered);
    } else {
        renderNotificationPanel(filtered);
    }
}

// Update notification badge
function updateNotificationBadge(count) {
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// Render notifications in panel
function renderNotificationPanel(notifications) {
    const notificationList = document.getElementById('notificationList');
    if (!notificationList) return;
    
    if (notifications.length === 0) {
        notificationList.innerHTML = '<p class="empty-state">No notifications</p>';
        return;
    }
    
    notificationList.innerHTML = notifications.slice(0, 10).map(notification => `
        <div class="notification-item ${notification.read ? '' : 'unread'}" data-id="${notification.id}">
            <div class="notification-icon">
                <i class="fas fa-${getNotificationIcon(notification.type)}"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${formatTime(notification.createdAt)}</span>
            </div>
        </div>
    `).join('');
}

// Render notifications in page
function renderNotifications(notifications) {
    const container = document.getElementById('notificationsContainer');
    const emptyState = document.getElementById('emptyNotifications');
    
    if (!container) return;
    
    if (notifications.length === 0) {
        container.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    
    container.style.display = 'block';
    if (emptyState) emptyState.style.display = 'none';
    
    container.innerHTML = notifications.map(notification => `
        <div class="notification-item ${notification.read ? '' : 'unread'}" data-id="${notification.id}">
            <div class="notification-icon">
                <i class="fas fa-${getNotificationIcon(notification.type)}"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${formatTime(notification.createdAt)}</span>
            </div>
            <div class="notification-actions">
                ${!notification.read ? `
                    <button class="icon-btn mark-read-btn" title="Mark as read">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
                <button class="icon-btn delete-btn" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners
    container.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const item = e.target.closest('.notification-item');
            markAsRead(item.dataset.id);
        });
    });
    
    container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const item = e.target.closest('.notification-item');
            deleteNotification(item.dataset.id);
        });
    });
}

// Get notification icon based on type
function getNotificationIcon(type) {
    const icons = {
        'info': 'info-circle',
        'success': 'check-circle',
        'warning': 'exclamation-triangle',
        'error': 'times-circle',
        'vote': 'vote-yea',
        'election': 'calendar-alt'
    };
    return icons[type] || 'bell';
}

// Format time
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    return date.toLocaleDateString();
}

// Mark notification as read
async function markAsRead(notificationId) {
    const list = getLocalNotifications().map(n => String(n.id) === String(notificationId) ? { ...n, read: true } : n);
    localStorage.setItem('demoNotifications', JSON.stringify(list));
    loadNotifications();
}

// Delete notification
async function deleteNotification(notificationId) {
    const list = getLocalNotifications().filter(n => String(n.id) !== String(notificationId));
    localStorage.setItem('demoNotifications', JSON.stringify(list));
    loadNotifications();
}

// Mark all as read
const markAllReadBtn = document.getElementById('markAllReadBtn');
if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
        const list = getLocalNotifications().map(n => ({ ...n, read: true }));
        localStorage.setItem('demoNotifications', JSON.stringify(list));
        loadNotifications();
    });
}

// Clear all notifications
const clearAllBtn = document.getElementById('clearAllBtn');
if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
        if (!confirm('Are you sure you want to clear all notifications?')) return;
        localStorage.setItem('demoNotifications', JSON.stringify([]));
        loadNotifications();
    });
}

// Notification panel toggle
const notificationsIcon = document.getElementById('notificationsIcon');
const notificationPanel = document.getElementById('notificationPanel');
const closeNotifications = document.getElementById('closeNotifications');

if (notificationsIcon && notificationPanel) {
    notificationsIcon.addEventListener('click', () => {
        notificationPanel.classList.toggle('open');
        if (notificationPanel.classList.contains('open')) {
            loadNotifications();
        }
    });
}

if (closeNotifications) {
    closeNotifications.addEventListener('click', () => {
        notificationPanel.classList.remove('open');
    });
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        loadNotifications(filter);
    });
});

// Logout handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    });
}

// Initialize notifications
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkAuth()) {
            loadNotifications();
            // Refresh notifications every 30 seconds
            setInterval(loadNotifications, 30000);
        }
    });
} else {
    if (checkAuth()) {
        loadNotifications();
        setInterval(loadNotifications, 30000);
    }
}