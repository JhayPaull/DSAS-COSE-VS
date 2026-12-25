// Profile JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// Check authentication (passwordless design mode)
function checkAuth() {
    let user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || !localStorage.getItem('token')) {
        user = {
            full_name: 'Juan Dela Cruz',
            firstName: 'Juan',
            lastName: 'Dela Cruz',
            email: 'juan.delacruz@tcc.edu.ph',
            student_id: '2025-0001',
            studentId: '2025-0001',
            grade_level: '3rd Year',
            gradeLevel: '3rd Year',
            section: 'BSIT-3A',
            role: 'voter',
            created_at: new Date().toISOString()
        };
        localStorage.setItem('token', 'design-mode-token');
        localStorage.setItem('user', JSON.stringify(user));
    }
    return true;
}

// Load user profile from localStorage
async function loadProfile() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const fullName = user.full_name || ((user.firstName || '') + ' ' + (user.lastName || '')).trim() || 'User';

    const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setEl('profileName', fullName);
    setEl('fullName', fullName);
    setEl('profileEmail', user.email || 'user@tcc.edu.ph');
    setEl('studentId', user.student_id || user.studentId || '2025-0001');
    setEl('yearLevel', user.grade_level || user.gradeLevel || '3rd Year');
    setEl('section', user.section || 'BSIT-3A');

    const roleBadge = document.getElementById('profileRole');
    if (roleBadge) {
        roleBadge.textContent = user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Voter';
    }

    if (user.created_at || user.createdAt) {
        const date = new Date(user.created_at || user.createdAt);
        setEl('memberSince', date.toLocaleDateString());
    }

    setEl('userName', fullName);
    const userRoleEl = document.getElementById('userRole');
    if (userRoleEl) {
        userRoleEl.textContent = user.role === 'admin' ? 'Administrator' :
                                 user.role === 'sub-admin' ? 'Sub-Administrator' : 'Voter';
    }

    const userAvatarEl = document.getElementById('userAvatar');
    if (userAvatarEl) {
        if (user.photoURL) {
            userAvatarEl.innerHTML = `<img src="${user.photoURL}" alt="User Avatar">`;
        } else {
            userAvatarEl.textContent = fullName.charAt(0).toUpperCase();
        }
    }

    return user;
}

// Populate edit profile modal with current user data
async function populateEditProfileModal() {
    try {
        const userData = await loadProfile();
        if (userData) {
            // Set the year level dropdown
            const yearLevelSelect = document.getElementById('editYearLevel');
            if (yearLevelSelect) {
                yearLevelSelect.value = userData.gradeLevel || '';
            }
            
            // Set the section dropdown
            const sectionSelect = document.getElementById('editSection');
            if (sectionSelect) {
                sectionSelect.value = userData.section || '';
            }
            
            // Set the email field
            const emailInput = document.getElementById('editEmail');
            if (emailInput) {
                emailInput.value = userData.email || '';
            }
        }
    } catch (error) {
        console.error('Error populating edit profile modal:', error);
    }
}

// Handle edit profile form submission (saved locally in browser)
document.addEventListener('DOMContentLoaded', function() {
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const yearLevel = document.getElementById('editYearLevel').value;
            const section = document.getElementById('editSection').value;
            const email = document.getElementById('editEmail').value;
            
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.gradeLevel = yearLevel;
            user.grade_level = yearLevel;
            user.section = section;
            user.email = email;
            localStorage.setItem('user', JSON.stringify(user));
            
            const modal = document.getElementById('editProfileModal');
            if (modal) modal.style.display = 'none';
            alert('Profile updated successfully!');
            loadProfile();
        });
    }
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

// Initialize profile
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkAuth()) {
            loadProfile();
        }
    });
} else {
    if (checkAuth()) {
        loadProfile();
    }
}

// Event listeners for modal controls
document.addEventListener('DOMContentLoaded', function() {
    // Edit profile button
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileModal = document.getElementById('editProfileModal');
    const closeEditProfile = document.getElementById('closeEditProfile');
    
    if (editProfileBtn && editProfileModal) {
        editProfileBtn.addEventListener('click', async function() {
            // Populate modal with current data
            await populateEditProfileModal();
            // Show modal
            editProfileModal.style.display = 'block';
        });
    }
    
    if (closeEditProfile && editProfileModal) {
        closeEditProfile.addEventListener('click', function() {
            editProfileModal.style.display = 'none';
        });
    }
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(event) {
        if (event.target === editProfileModal) {
            editProfileModal.style.display = 'none';
        }
    });
});
