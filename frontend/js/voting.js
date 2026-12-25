// Voting JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// DOM Elements
const voteForm = document.getElementById('voteForm');
const candidatesContainer = document.getElementById('candidatesContainer');
const timerElement = document.getElementById('timer');
const votingMessage = document.getElementById('votingMessage');

// Check authentication (passwordless design mode)
function checkAuth() {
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

function loadUserInfo() {
    // Handled by checkAuth()
}

// Load active elections and candidates (local demo data)
async function loadVotingData() {
    const demoData = {
        elections: [
            {
                id: 1,
                title: 'Student Council Election 2025',
                description: 'Cast your vote for the upcoming academic year student leaders.',
                start_date: new Date().toISOString(),
                end_date: new Date(Date.now() + 7 * 86400000).toISOString()
            }
        ],
        candidates: [
            { id: 1, name: 'Maria Santos', position: 'President', party: 'Unity Party', bio: 'Dedicated to student welfare and transparent governance.' },
            { id: 2, name: 'Carlos Reyes', position: 'President', party: 'Progress Party', bio: 'Focused on modernizing campus facilities and events.' },
            { id: 3, name: 'Elena Mendoza', position: 'Vice President', party: 'Unity Party', bio: 'Promoting academic excellence and inclusive programs.' },
            { id: 4, name: 'Mark Villanueva', position: 'Vice President', party: 'Progress Party', bio: 'Building stronger student organizations.' },
            { id: 5, name: 'Sofia Bautista', position: 'Secretary', party: 'Unity Party', bio: 'Clear communication and organized student records.' },
            { id: 6, name: 'Daniel Cruz', position: 'Secretary', party: 'Independent', bio: 'Committed to open access to council updates.' }
        ]
    };
    renderVotingInterface(demoData);
}

// Render voting interface
function renderVotingInterface(data) {
    const container = document.getElementById('votingContainer');
    
    if (!data.elections || data.elections.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-vote-yea"></i>
                <p>No active elections at this time</p>
            </div>
        `;
        return;
    }
    
    const election = data.elections[0];
    const candidates = data.candidates || [];
    
    // Group candidates by position
    const candidatesByPosition = {};
    candidates.forEach(candidate => {
        if (!candidatesByPosition[candidate.position]) {
            candidatesByPosition[candidate.position] = [];
        }
        candidatesByPosition[candidate.position].push(candidate);
    });
    
    let html = `
        <div class="election-info">
            <h3>${election.title}</h3>
            <p>${election.description || ''}</p>
            <p class="election-dates">
                <i class="fas fa-calendar"></i> 
                ${new Date(election.start_date).toLocaleDateString()} - 
                ${new Date(election.end_date).toLocaleDateString()}
            </p>
        </div>
        
        <form id="voteForm">
    `;
    
    // Render candidates by position
    Object.keys(candidatesByPosition).forEach(position => {
        html += `
            <div class="position-section">
                <h4>${position}</h4>
                <div class="candidates-grid">
        `;
        
        candidatesByPosition[position].forEach(candidate => {
            html += `
                <div class="candidate-card-enhanced">
                    <input type="radio" 
                           name="position_${position}" 
                           value="${candidate.id}" 
                           id="candidate_${candidate.id}"
                           required>
                    <label for="candidate_${candidate.id}">
                        <div class="selected-indicator">
                            <i class="fas fa-check"></i>
                        </div>
                        <div class="candidate-photo-enhanced">
                            ${candidate.photo_url ? 
                                `<img src="${candidate.photo_url}" alt="${candidate.name}">` : 
                                `<i class="fas fa-user"></i>`
                            }
                        </div>
                        <div class="candidate-info-enhanced">
                            <h5>${candidate.name}</h5>
                            ${candidate.party ? `<p class="party">${candidate.party}</p>` : ''}
                            ${candidate.bio ? `<p class="bio">${candidate.bio}</p>` : ''}
                        </div>
                    </label>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += `
            <input type="hidden" name="electionId" value="${election.id}">
            <button type="submit" class="btn btn-primary btn-block btn-large">
                <i class="fas fa-check-circle"></i> Submit Vote
            </button>
        </form>
        <div id="voteMessage" class="message"></div>
    `;
    
    container.innerHTML = html;
    
    // Add form submit handler
    const voteForm = document.getElementById('voteForm');
    if (voteForm) {
        voteForm.addEventListener('submit', handleVoteSubmit);
    }
}

// Handle vote submission (saved locally in browser)
async function handleVoteSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const electionId = formData.get('electionId');
    const votes = {};
    
    formData.forEach((value, key) => {
        if (key.startsWith('position_')) {
            const position = key.replace('position_', '');
            votes[position] = parseInt(value);
        }
    });
    
    const submittedVotes = JSON.parse(localStorage.getItem('submittedVotes') || '[]');
    submittedVotes.push({
        electionId: parseInt(electionId),
        votes: votes,
        submittedAt: new Date().toISOString()
    });
    localStorage.setItem('submittedVotes', JSON.stringify(submittedVotes));
    
    showMessage('voteMessage', 'Vote submitted successfully!', 'success');
    setTimeout(() => {
        window.location.href = '/pages/dashboard/';
    }, 1500);
}

// Show message
function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = `message ${type}`;
    }
}

// Logout handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    });
}

// Mobile menu toggle
function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('menuOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    }
}

// Close mobile menu when clicking overlay
function closeMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('menuOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    }
}

// Initialize voting page
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkAuth()) {
            loadUserInfo();
            loadVotingData();
            
            // Mobile menu event listeners
            const mobileMenuBtn = document.getElementById('mobileMenuBtn');
            const menuOverlay = document.getElementById('menuOverlay');
            
            if (mobileMenuBtn) {
                mobileMenuBtn.addEventListener('click', toggleMobileMenu);
            }
            
            if (menuOverlay) {
                menuOverlay.addEventListener('click', closeMobileMenu);
            }
        }
    });
} else {
    if (checkAuth()) {
        loadUserInfo();
        loadVotingData();
        
        // Mobile menu event listeners
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const menuOverlay = document.getElementById('menuOverlay');
        
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', toggleMobileMenu);
        }
        
        if (menuOverlay) {
            menuOverlay.addEventListener('click', closeMobileMenu);
        }
    }
}