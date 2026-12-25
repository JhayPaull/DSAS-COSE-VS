// Dashboard JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// DOM Elements
const totalVotersEl = document.getElementById('totalVoters');
const votesCastEl = document.getElementById('votesCast');
const turnoutRateEl = document.getElementById('turnoutRate');
const timeRemainingEl = document.getElementById('timeRemaining');
const recentActivityEl = document.getElementById('recentActivity');

// Check authentication on page load (matching DEV folder pattern)
document.addEventListener('DOMContentLoaded', function() {
    // Set up dark mode toggle
    setupDarkModeToggle();
    
    // Set up logout functionality
    setupLogout();
    
    // Delay the authentication check slightly to ensure token is properly set
    setTimeout(() => {
        checkAuthentication();
    }, 100);
});

function setupDarkModeToggle() {
    const darkModeToggle = document.getElementById('toogleDark');
    const darkModeIcon = document.getElementById('conToogleDark');
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', function(e) {
            e.preventDefault();
            // Toggle dark mode functionality would go here
            // For now, we'll just toggle the icon as an example
            if (darkModeIcon) {
                if (darkModeIcon.classList.contains('fa-moon')) {
                    darkModeIcon.classList.remove('fa-moon');
                    darkModeIcon.classList.add('fa-sun');
                } else {
                    darkModeIcon.classList.remove('fa-sun');
                    darkModeIcon.classList.add('fa-moon');
                }
            }
        });
    }
}

function setupLogout() {
    const logoutLink = document.getElementById('logout');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}

function checkAuthentication() {
    let user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || !localStorage.getItem('token')) {
        user = {
            full_name: 'Juan Dela Cruz',
            email: 'juan.delacruz@tcc.edu.ph',
            role: 'voter'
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
        // If user has a photo URL, use it; otherwise use initials
        if (user.photoURL) {
            userAvatarEl.innerHTML = `<img src="${user.photoURL}" alt="User Avatar">`;
        } else {
            const initials = (user.full_name || user.email || 'U').charAt(0).toUpperCase();
            userAvatarEl.textContent = initials;
        }
    }
    
    // Load dashboard data
    loadDashboardData();
    
    // Set up logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Set up mobile menu
    setupMobileMenu();
    
    // Add admin panel link for admin/sub-admin users
    if (user.role === 'admin' || user.role === 'sub-admin') {
        const adminLink = document.getElementById('adminLink');
        if (adminLink) {
            adminLink.style.display = 'flex';
        }
    }
}

// Load dashboard data (uses local demo data)
async function loadDashboardData() {
    if (totalVotersEl) totalVotersEl.textContent = '1,248';
    if (votesCastEl) votesCastEl.textContent = '892';
    if (turnoutRateEl) turnoutRateEl.textContent = '71.5%';
    if (timeRemainingEl) timeRemainingEl.textContent = '2d 4h 32m';
    renderRecentActivity([
        { type: 'vote', description: 'Student Council Election 2025 is now open', timestamp: Date.now() - 300000 },
        { type: 'user', description: 'Welcome to the TCC E-Voting System', timestamp: Date.now() - 1800000 }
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

// Set up mobile menu
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    const sidebar = document.querySelector('.sidebar');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            menuOverlay.classList.toggle('active');
        });
    }
    
    if (menuOverlay) {
        menuOverlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            menuOverlay.classList.remove('active');
        });
    }
}