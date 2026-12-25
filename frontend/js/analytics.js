// Analytics JavaScript

// Use shared API configuration
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3001/api';

// Check authentication (passwordless design mode)
function checkAuth() {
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

// Load analytics data (local demo data)
async function loadAnalytics() {
    const data = {
        totalVotes: 892,
        registeredVoters: 1248,
        voterTurnout: 71.5,
        electionStatus: 'Active',
        voteDistribution: [
            { candidate: 'Maria Santos', votes: 485 },
            { candidate: 'Carlos Reyes', votes: 407 },
            { candidate: 'Elena Mendoza', votes: 512 },
            { candidate: 'Mark Villanueva', votes: 380 }
        ],
        votingTrends: [
            { time: '8 AM', count: 120 },
            { time: '10 AM', count: 245 },
            { time: '12 PM', count: 190 },
            { time: '2 PM', count: 210 },
            { time: '4 PM', count: 127 }
        ],
        turnoutData: [
            { period: '1st Year', percentage: 68 },
            { period: '2nd Year', percentage: 74 },
            { period: '3rd Year', percentage: 79 },
            { period: '4th Year', percentage: 65 }
        ],
        candidates: [
            { name: 'Maria Santos', position: 'President', votes: 485 },
            { name: 'Carlos Reyes', position: 'President', votes: 407 },
            { name: 'Elena Mendoza', position: 'Vice President', votes: 512 },
            { name: 'Mark Villanueva', position: 'Vice President', votes: 380 }
        ]
    };

    const totalVotesEl = document.getElementById('totalVotes');
    const registeredVotersEl = document.getElementById('registeredVoters');
    const voterTurnoutEl = document.getElementById('voterTurnout');
    const electionStatusEl = document.getElementById('electionStatus');

    if (totalVotesEl) totalVotesEl.textContent = data.totalVotes;
    if (registeredVotersEl) registeredVotersEl.textContent = data.registeredVoters;
    if (voterTurnoutEl) voterTurnoutEl.textContent = `${data.voterTurnout}%`;
    if (electionStatusEl) electionStatusEl.textContent = data.electionStatus;

    renderVoteDistributionChart(data.voteDistribution);
    renderVotingTrendsChart(data.votingTrends);
    renderTurnoutChart(data.turnoutData);
    updateCandidateTable(data.candidates);
}

// Render vote distribution chart
function renderVoteDistributionChart(data) {
    const ctx = document.getElementById('voteDistributionChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.map(item => item.candidate),
            datasets: [{
                data: data.map(item => item.votes),
                backgroundColor: [
                    '#800020',
                    '#FFD700',
                    '#5a0017',
                    '#ccaa00',
                    '#a0002a',
                    '#ffed4e'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Render voting trends chart
function renderVotingTrendsChart(data) {
    const ctx = document.getElementById('votingTrendsChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(item => item.time),
            datasets: [{
                label: 'Votes',
                data: data.map(item => item.count),
                borderColor: '#800020',
                backgroundColor: 'rgba(128, 0, 32, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Render turnout chart
function renderTurnoutChart(data) {
    const ctx = document.getElementById('turnoutChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(item => item.period),
            datasets: [{
                label: 'Turnout',
                data: data.map(item => item.percentage),
                backgroundColor: '#FFD700',
                borderColor: '#ccaa00',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Update candidate table
function updateCandidateTable(candidates) {
    const tbody = document.getElementById('candidateTableBody');
    if (!tbody) return;
    
    if (candidates.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No data available</td></tr>';
        return;
    }
    
    const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
    
    tbody.innerHTML = candidates.map(candidate => `
        <tr>
            <td>${candidate.name}</td>
            <td>${candidate.position}</td>
            <td>${candidate.votes}</td>
            <td>${totalVotes > 0 ? ((candidate.votes / totalVotes) * 100).toFixed(2) : 0}%</td>
        </tr>
    `).join('');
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

// Export report
const exportBtn = document.getElementById('exportBtn');
if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        window.print();
    });
}

// Initialize analytics
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (checkAuth()) {
            loadAnalytics();
        }
    });
} else {
    if (checkAuth()) {
        loadAnalytics();
    }
}