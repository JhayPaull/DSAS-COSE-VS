// Main JavaScript file for the landing page (local-only mode)
document.addEventListener('DOMContentLoaded', function() {
    checkUserAuthentication();
});

// Mobile menu functionality
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const menuOverlay = document.getElementById('menuOverlay');
    const header = document.querySelector('header');
    
    if (mobileMenuBtn && menuOverlay) {
        mobileMenuBtn.addEventListener('click', () => {
            header.classList.toggle('mobile-menu-open');
            menuOverlay.classList.toggle('active');
        });
        
        menuOverlay.addEventListener('click', () => {
            header.classList.remove('mobile-menu-open');
            menuOverlay.classList.remove('active');
        });
    }
});

function checkUserAuthentication() {
    let token = localStorage.getItem('token');
    let user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (!token || !user) {
        user = {
            full_name: 'Admin User',
            email: 'admin@tcc.edu.ph',
            role: 'admin'
        };
        localStorage.setItem('token', 'design-mode-token');
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    updateUserDisplay(user);
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

function updateUserDisplay(user) {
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
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}