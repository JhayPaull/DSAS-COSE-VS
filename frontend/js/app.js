/**
 * TCC-VMS Client Application Core
 * Tagoloan Community College Voting Management System
 * Single-Page Reactive Client with Multi-Role State Management
 */

const API_BASE = '/api/v1';

// Global State
const state = {
  user: null,
  token: localStorage.getItem('tcc_vms_token') || null,
  activeView: 'landing',
  activeElectionId: null,
  ballotData: null,
  selections: {}, // { positionId: candidateId | [candIds] | 'ABSTAIN' }
  batToken: null,
  latestReceipt: null
};

// Clean /page URL route map for every view
const ROUTE_PATHS = {
  'landing': '/',
  'login': '/login',
  'elections': '/elections',
  'ballot': '/ballot',
  'receipt': '/receipt',
  'verify': '/verify',
  'results': '/results',
  'privacy': '/privacy',
  'waiting-room': '/waiting-room',
  'ssc': '/ssc',
  'architecture': '/architecture',
  'integrity': '/integrity',
  'portals': '/portals',
  'admin': '/admin',
  'audit': '/audit',
  'cose': '/cose',
  'cose-turnout': '/cose/turnout',
  'cose-slates': '/cose/slates',
  'quil': '/quil',
  'quil-bulletin': '/quil/bulletin',
  'quil-factcheck': '/quil/factcheck'
};

const ROUTE_TITLES = {
  'landing': 'TCC-VMS | Tagoloan Community College Voting Management System',
  'login': 'Sign In | TCC-VMS',
  'elections': 'Elections | TCC-VMS',
  'ballot': 'Cast Ballot | TCC-VMS',
  'receipt': 'Ballot Receipt | TCC-VMS',
  'verify': 'Verify Receipt | TCC-VMS',
  'results': 'Live Results | TCC-VMS',
  'privacy': 'Privacy & RA 10173 | TCC-VMS',
  'waiting-room': 'High-Traffic Queue | TCC-VMS',
  'ssc': 'TCC Supreme Student Council | TCC-VMS',
  'architecture': 'E-Voting Architecture | TCC-VMS',
  'integrity': 'Verifiable Integrity | TCC-VMS',
  'portals': 'Campus Portals | TCC-VMS',
  'admin': 'COMELEC Admin Panel | TCC-VMS',
  'audit': 'Audit Ledger | TCC-VMS',
  'cose': 'COSE Executive Portal | TCC-VMS',
  'cose-turnout': 'BSIT Turnout Matrix | TCC-VMS',
  'cose-slates': 'COSE Candidate Slates | TCC-VMS',
  'quil': 'The Quill Press Bureau | TCC-VMS',
  'quil-bulletin': 'Live Election Wire | TCC-VMS',
  'quil-factcheck': 'Manifesto Fact-Checker | TCC-VMS'
};

function resolveViewFromPath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  for (const [view, path] of Object.entries(ROUTE_PATHS)) {
    if (path === clean) return view;
  }
  return 'landing';
}

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupNavigation();
  setupRoleSwitcher();
  setupHeroCarousel();
  setupSscMemberSlider();

  if (state.token) {
    await fetchCurrentUser();
  }

  // Resolve initial /page from URL path
  const initialView = resolveViewFromPath(window.location.pathname);
  navigateTo(initialView, { skipPushState: true });
  loadTelemetry();

  // Support browser Back / Forward buttons
  window.addEventListener('popstate', () => {
    const viewFromUrl = resolveViewFromPath(window.location.pathname);
    navigateTo(viewFromUrl, { skipPushState: true });
  });
});

// ==========================================
// NAVIGATION & ROUTING
// ==========================================

function setupNavigation() {
  document.querySelectorAll('[data-route]').forEach(el => {
    // Avoid double-binding
    if (el._hasRouteListener) return;
    el._hasRouteListener = true;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const route = el.getAttribute('data-route');
      navigateTo(route);
    });
  });

  // Logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn && !logoutBtn._hasLogoutListener) {
    logoutBtn._hasLogoutListener = true;
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
}

function navigateTo(viewName, params = {}) {
  // Role-based route authorization guards
  const adminRoutes = ['admin'];
  const coseRoutes = ['cose', 'cose-turnout', 'cose-slates'];
  const quilRoutes = ['quil', 'quil-bulletin', 'quil-factcheck'];

  if (adminRoutes.includes(viewName)) {
    if (!state.user || (state.user.role !== 'admin' && state.user.role !== 'super_admin' && state.user.role !== 'election_admin')) {
      showNotification('Access Denied: The COMELEC Admin Panel requires administrative privileges.', 'danger');
      return navigateTo(state.user ? (state.user.role === 'cose' ? 'cose' : (state.user.role === 'quil' ? 'quil' : 'elections')) : 'login');
    }
  }

  if (coseRoutes.includes(viewName)) {
    if (!state.user || (state.user.role !== 'cose' && state.user.role !== 'admin' && state.user.role !== 'super_admin')) {
      showNotification('Access Denied: The COSE Portal is reserved for COSE Executive Board members.', 'warning');
      return navigateTo(state.user ? (state.user.role === 'quil' ? 'quil' : 'elections') : 'login');
    }
  }

  if (quilRoutes.includes(viewName)) {
    if (!state.user || (state.user.role !== 'quil' && state.user.role !== 'admin' && state.user.role !== 'super_admin')) {
      showNotification('Access Denied: The Quill Media Hub is reserved for accredited press observers.', 'warning');
      return navigateTo(state.user ? (state.user.role === 'cose' ? 'cose' : 'elections') : 'login');
    }
  }

  state.activeView = viewName;

  // Hide all views
  document.querySelectorAll('.app-view').forEach(view => {
    view.style.display = 'none';
  });

  // Highlight active nav link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-route') === viewName) {
      link.classList.add('active');
    }
  });

  // Render target view
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.style.display = 'block';
  }

  // Sync clean /page URL with History API
  const targetPath = ROUTE_PATHS[viewName] || '/';
  if (!params.skipPushState && window.location.pathname !== targetPath) {
    try {
      window.history.pushState({ view: viewName }, '', targetPath);
    } catch (e) {
      // Ignore if running from file://
    }
  }
  if (ROUTE_TITLES[viewName]) {
    document.title = ROUTE_TITLES[viewName];
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Route specific hooks
  if (viewName === 'landing') {
    loadTelemetry();
  } else if (viewName === 'elections') {
    loadActiveElections();
  } else if (viewName === 'results') {
    loadResultsView(params.electionId);
  } else if (viewName === 'admin') {
    loadAdminDashboard();
  } else if (viewName === 'audit') {
    loadAuditLogs();
  }
}

// ==========================================
// ROLE SWITCHER & AUTHENTICATION (4 ROLES ONLY - INSTANT LOCAL SWITCH)
// ==========================================

const DEMO_ACCOUNTS = {
  student: {
    id: 'usr_student_01',
    email: 'student@tcc.edu.ph',
    student_id: '2024-00101',
    full_name: 'Datu Aldrin Macabale',
    department: 'College of Information Technology',
    year_level: '3rd Year',
    role: 'student',
    label: 'Student Voter'
  },
  admin: {
    id: 'usr_admin_01',
    email: 'admin@tcc.edu.ph',
    student_id: 'COMELEC-ADMIN-01',
    full_name: 'COMELEC Commissioner Admin',
    department: 'Student Electoral Commission',
    year_level: 'Faculty Advisor',
    role: 'admin',
    label: 'COMELEC Admin'
  },
  cose: {
    id: 'usr_cose_01',
    email: 'cose@tcc.edu.ph',
    student_id: '2023-00441',
    full_name: 'Christian Dave Gonzales',
    department: 'College of Information Technology',
    year_level: '3rd Year',
    role: 'cose',
    label: 'COSE Member'
  },
  quil: {
    id: 'usr_quil_01',
    email: 'quil@tcc.edu.ph',
    student_id: '2023-00812',
    full_name: 'Jhenica Marie Salvador',
    department: 'College of Arts and Sciences',
    year_level: '4th Year',
    role: 'quil',
    label: 'QUIL Member'
  }
};

function setupRoleSwitcher() {
  const toggleBtn = document.getElementById('roleSwitcherToggle');
  const closeBtn = document.getElementById('roleSwitcherClose');
  const popover = document.getElementById('roleSwitcherPopover');
  const widget = document.getElementById('roleQuickBar');

  const setOpen = (isOpen) => {
    if (!popover || !toggleBtn) return;
    popover.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  };

  if (toggleBtn && popover) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!popover.classList.contains('open'));
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => setOpen(false));
  }

  document.addEventListener('click', (e) => {
    if (popover && popover.classList.contains('open') && widget && !widget.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popover && popover.classList.contains('open')) {
      setOpen(false);
    }
  });

  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const roleKey = btn.getAttribute('data-role');
      loginAsRole(roleKey);
      setOpen(false);
    });
  });
}

function loginAsRole(roleKey) {
  const account = DEMO_ACCOUNTS[roleKey];
  if (!account) return;

  // Instant login with zero authentication barriers or network roundtrip
  state.token = 'mock_jwt_' + btoa(JSON.stringify(account));
  state.user = { ...account };
  localStorage.setItem('tcc_vms_token', state.token);

  // Update UI and active button highlight
  updateUserInterface();
  document.querySelectorAll('.role-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-role') === roleKey);
  });

  showNotification(`Logged in as ${account.label} (${account.email})`, 'success');

  // Immediately redirect to the specific view for this role
  if (roleKey === 'admin') {
    navigateTo('admin');
  } else if (roleKey === 'cose') {
    navigateTo('cose');
  } else if (roleKey === 'quil') {
    navigateTo('quil');
  } else {
    navigateTo('elections');
  }
}
window.loginAsRole = loginAsRole;

function fastLogin(email, password) {
  // If email matches one of the 4 demo roles, perform instant login
  for (const [key, acc] of Object.entries(DEMO_ACCOUNTS)) {
    if (acc.email.toLowerCase() === (email || '').toLowerCase() || key === email) {
      loginAsRole(key);
      return;
    }
  }

  // Fallback for custom manual input
  const role = (email || '').includes('admin') ? 'admin' : ((email || '').includes('cose') ? 'cose' : ((email || '').includes('quil') ? 'quil' : 'student'));
  const customUser = {
    id: 'usr_custom_' + Date.now(),
    email: email || 'student@tcc.edu.ph',
    student_id: '2024-' + Math.floor(10000 + Math.random() * 90000),
    full_name: (email || 'Student').split('@')[0].toUpperCase(),
    department: 'Tagoloan Community College',
    role: role,
    label: role.toUpperCase()
  };
  state.token = 'mock_jwt_' + btoa(JSON.stringify(customUser));
  state.user = customUser;
  localStorage.setItem('tcc_vms_token', state.token);
  updateUserInterface();
  showNotification(`Logged in as ${customUser.email}`, 'success');

  if (role === 'admin') navigateTo('admin');
  else if (role === 'cose') navigateTo('cose');
  else if (role === 'quil') navigateTo('quil');
  else navigateTo('elections');
}
window.fastLogin = fastLogin;

function fetchCurrentUser() {
  if (!state.token) return;
  try {
    if (state.token.startsWith('mock_jwt_')) {
      const decoded = JSON.parse(atob(state.token.replace('mock_jwt_', '')));
      state.user = decoded;
      updateUserInterface();
      return;
    }
  } catch (e) {
    console.warn('Failed to parse cached user token', e);
  }
}

function updateUserInterface() {
  const userBadge = document.getElementById('userBadge');
  const userEmail = document.getElementById('userEmail');
  const userRole = document.getElementById('userRole');
  const loginNavBtn = document.getElementById('loginNavBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const roleQuickBar = document.getElementById('roleQuickBar');
  const mainNavLinks = document.getElementById('mainNavLinks');

  if (state.user) {
    if (userBadge) userBadge.style.display = 'flex';
    if (userEmail) userEmail.textContent = state.user.email;
    
    // Friendly role tag styling
    if (userRole) {
      const r = state.user.role;
      if (r === 'admin' || r === 'super_admin' || r === 'election_admin') {
        userRole.textContent = 'ADMIN';
        userRole.style.background = '#08519C';
      } else if (r === 'cose') {
        userRole.textContent = 'COSE OFFICER';
        userRole.style.background = '#3182BD';
      } else if (r === 'quil') {
        userRole.textContent = 'QUIL JOURNALIST';
        userRole.style.background = '#6BAED6';
      } else {
        userRole.textContent = 'STUDENT';
        userRole.style.background = '#3182BD';
      }
    }

    if (loginNavBtn) loginNavBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';

    // REQUIREMENT: Role quick switcher bar will appear for officers/admins or when in frontend mock/preview mode
    const isOfficerOrAdmin = (
      state.user.role === 'admin' ||
      state.user.role === 'cose' ||
      state.user.role === 'super_admin' ||
      state.user.role === 'election_admin'
    );
    if (roleQuickBar) {
      roleQuickBar.style.display = (window.FRONTEND_MOCK_MODE || isOfficerOrAdmin) ? 'block' : 'none';
    }

    // Highlight active role pill in the switcher
    document.querySelectorAll('.role-btn').forEach(btn => {
      btn.classList.remove('active');
      const bRole = btn.getAttribute('data-role');
      const uRole = state.user.role;
      if (
        bRole === uRole ||
        (bRole === 'student' && uRole === 'voter') ||
        (bRole === 'admin' && (uRole === 'super_admin' || uRole === 'election_admin'))
      ) {
        btn.classList.add('active');
      }
    });

    // REQUIREMENT: Make sure each role will have different pages to see for their own role
    if (mainNavLinks) {
      const uRole = state.user.role;
      if (uRole === 'admin' || uRole === 'super_admin' || uRole === 'election_admin') {
        mainNavLinks.innerHTML = `
          <a href="/admin" class="nav-link" data-route="admin"><i class="fas fa-cogs"></i> COMELEC Panel</a>
          <a href="/audit" class="nav-link" data-route="audit"><i class="fas fa-history"></i> Audit Ledger</a>
          <a href="/results" class="nav-link" data-route="results"><i class="fas fa-chart-bar"></i> Live Results</a>
          <a href="/verify" class="nav-link" data-route="verify"><i class="fas fa-receipt"></i> Hash Verifier</a>
          <a href="/waiting-room" class="nav-link" data-route="waiting-room"><i class="fas fa-hourglass-half"></i> Contingency Sim</a>
          <a href="/privacy" class="nav-link" data-route="privacy"><i class="fas fa-shield-alt"></i> Governance</a>
        `;
      } else if (uRole === 'cose') {
        mainNavLinks.innerHTML = `
          <a href="/cose" class="nav-link" data-route="cose"><i class="fas fa-users-cog"></i> COSE Command</a>
          <a href="/cose/turnout" class="nav-link" data-route="cose-turnout"><i class="fas fa-chart-pie"></i> BSIT Turnout</a>
          <a href="/cose/slates" class="nav-link" data-route="cose-slates"><i class="fas fa-file-signature"></i> Slates &amp; Platform</a>
          <a href="/elections" class="nav-link" data-route="elections"><i class="fas fa-poll"></i> Cast Ballot</a>
          <a href="/results" class="nav-link" data-route="results"><i class="fas fa-chart-bar"></i> Results</a>
        `;
      } else if (uRole === 'quil') {
        mainNavLinks.innerHTML = `
          <a href="/quil" class="nav-link" data-route="quil"><i class="fas fa-feather-alt"></i> Press Bureau</a>
          <a href="/quil/bulletin" class="nav-link" data-route="quil-bulletin"><i class="fas fa-newspaper"></i> Live Wire</a>
          <a href="/quil/factcheck" class="nav-link" data-route="quil-factcheck"><i class="fas fa-check-double"></i> Fact-Check</a>
          <a href="/audit" class="nav-link" data-route="audit"><i class="fas fa-shield-alt"></i> Observer Ledger</a>
          <a href="/results" class="nav-link" data-route="results"><i class="fas fa-chart-bar"></i> Certified Tallies</a>
        `;
      } else {
        // Standard Student Voter
        mainNavLinks.innerHTML = `
          <a href="/" class="nav-link" data-route="landing"><i class="fas fa-home"></i> Home</a>
          <a href="/elections" class="nav-link" data-route="elections"><i class="fas fa-poll"></i> Cast Ballot</a>
          <a href="/ssc" class="nav-link" data-route="ssc"><i class="fas fa-landmark"></i> TCC SSC</a>
          <a href="/verify" class="nav-link" data-route="verify"><i class="fas fa-receipt"></i> Verify</a>
          <a href="/results" class="nav-link" data-route="results"><i class="fas fa-chart-bar"></i> Results</a>
          <a href="/privacy" class="nav-link" data-route="privacy"><i class="fas fa-shield-alt"></i> Privacy</a>
        `;
      }
      setupNavigation();
    }
  } else {
    // Unauthenticated state
    if (userBadge) userBadge.style.display = 'none';
    if (loginNavBtn) loginNavBtn.style.display = 'inline-flex';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (roleQuickBar) roleQuickBar.style.display = window.FRONTEND_MOCK_MODE ? 'block' : 'none';

    if (mainNavLinks) {
      mainNavLinks.innerHTML = `
        <a href="/" class="nav-link active" data-route="landing"><i class="fas fa-home"></i> Home</a>
        <a href="/elections" class="nav-link" data-route="elections"><i class="fas fa-poll"></i> Elections</a>
        <a href="/ssc" class="nav-link" data-route="ssc"><i class="fas fa-landmark"></i> TCC SSC</a>
        <a href="/results" class="nav-link" data-route="results"><i class="fas fa-chart-bar"></i> Results</a>
        <a href="/verify" class="nav-link" data-route="verify"><i class="fas fa-receipt"></i> Verify</a>
        <a href="/privacy" class="nav-link" data-route="privacy"><i class="fas fa-shield-alt"></i> Privacy</a>
      `;
      setupNavigation();
    }
  }

  // Ensure active class on link matching current activeView
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-route') === state.activeView) {
      link.classList.add('active');
    }
  });
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('tcc_vms_token');
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  updateUserInterface();
  showNotification('Logged out successfully.', 'info');
  navigateTo('landing');
}

// ==========================================
// TELEMETRY & HERO STATS
// ==========================================

async function loadTelemetry() {
  try {
    const res = await fetch(`${API_BASE}/admin/telemetry`, {
      headers: state.token ? { 'Authorization': `Bearer ${state.token}` } : {}
    });
    if (res.ok) {
      const data = await res.json();
      const registeredEl = document.getElementById('telemetryRegistered');
      const ballotsEl = document.getElementById('telemetryBallots');
      const electionsEl = document.getElementById('telemetryElections');
      const turnoutEl = document.getElementById('telemetryTurnout');

      if (registeredEl) registeredEl.textContent = Number(data.total_registered_students).toLocaleString();
      if (ballotsEl) ballotsEl.textContent = Number(data.total_ballots_cast).toLocaleString(); // EXACT INTEGER
      if (electionsEl) electionsEl.textContent = data.active_elections;
      if (turnoutEl) turnoutEl.textContent = `${data.turnout_percentage}%`;
    }
  } catch (err) {
    console.error('Failed to load telemetry:', err);
  }
}

// ==========================================
// ELECTIONS LIST & BALLOT ACCESS
// ==========================================

async function loadActiveElections() {
  if (!state.token) {
    showNotification('Please sign in or select a demo role first.', 'warning');
    navigateTo('login');
    return;
  }

  const container = document.getElementById('electionsContainer');
  if (!container) return;
  container.innerHTML = '<div style="text-align:center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x"></i><p>Loading authorized campus elections...</p></div>';

  try {
    const res = await fetch(`${API_BASE}/elections/active`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();

    if (!data.elections || data.elections.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align: center; padding: 48px;">
          <i class="fas fa-calendar-times fa-3x" style="color: var(--text-light); margin-bottom: 16px;"></i>
          <h3>No Active Elections Found</h3>
          <p style="color: var(--text-muted);">There are no open elections matching your academic department at this time.</p>
        </div>`;
      return;
    }

    container.innerHTML = data.elections.map(elec => `
      <div class="card" style="border-left: 6px solid var(--primary-maroon);">
        <div class="card-header">
          <div>
            <span class="status-pill status-${elec.status.toLowerCase()}">${elec.status}</span>
            <span class="party-badge" style="margin-left: 8px;">${elec.election_type}</span>
            ${elec.department ? `<span class="party-badge" style="background: var(--gold-light); color: var(--maroon-dark);">${elec.department}</span>` : ''}
          </div>
          <span style="font-size: 0.85rem; color: var(--text-muted);">
            <i class="far fa-clock"></i> Closes: ${elec.end_time}
          </span>
        </div>
        <h3 style="font-size: 1.3rem; margin-bottom: 8px; color: var(--primary-maroon);">${elec.title}</h3>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 20px;">
          Tagoloan Community College Official Student Council Electoral Exercise. Cryptographically decoupled ballot secrecy enforced.
        </p>
        <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
          ${elec.has_voted ? `
            <span class="btn btn-secondary" style="background: var(--success-bg); color: var(--success); cursor: default;">
              <i class="fas fa-check-circle"></i> Ballot Submitted & Counted
            </span>
            <button class="btn btn-outline btn-sm" onclick="viewElectionResults('${elec.id}')">
              <i class="fas fa-chart-bar"></i> View Live Tallies
            </button>
          ` : `
            <button class="btn btn-gold" onclick="openBallot('${elec.id}')">
              <i class="fas fa-vote-yea"></i> Vote in this Election
            </button>
            <button class="btn btn-outline btn-sm" onclick="viewElectionResults('${elec.id}')">
              <i class="fas fa-chart-bar"></i> View Live Tallies
            </button>
          `}
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="card" style="color: var(--danger);">Failed to load elections: ${err.message}</div>`;
  }
}

// ==========================================
// INTERACTIVE BALLOT ENGINE (DECOUPLED)
// ==========================================

async function openBallot(electionId) {
  if (state.user && state.user.role !== 'voter' && state.user.role !== 'student') {
    showNotification('Only student voters can cast official ballots. Switch to "Student Voter" role.', 'warning');
    return;
  }

  state.activeElectionId = electionId;
  state.selections = {};
  state.batToken = null;

  navigateTo('ballot');
  const ballotContainer = document.getElementById('ballotCardContainer');
  if (!ballotContainer) return;
  ballotContainer.innerHTML = '<div style="text-align:center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x"></i><p>Verifying eligibility & generating single-use Ballot Authorization Token (BAT)...</p></div>';

  try {
    const res = await fetch(`${API_BASE}/elections/${electionId}/ballot`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();

    if (!res.ok) {
      ballotContainer.innerHTML = `
        <div class="card" style="text-align:center; padding: 40px; color: var(--danger);">
          <i class="fas fa-exclamation-triangle fa-3x" style="margin-bottom: 16px;"></i>
          <h3>Ballot Access Restricted</h3>
          <p>${data.message}</p>
          <button class="btn btn-primary" style="margin-top: 16px;" onclick="navigateTo('elections')">Back to Elections</button>
        </div>`;
      return;
    }

    state.ballotData = data;
    state.batToken = data.bat_token; // Ephemeral Single-Use Token
    renderInteractiveBallot(data);
  } catch (err) {
    ballotContainer.innerHTML = `<div class="card" style="color: var(--danger);">Error loading ballot: ${err.message}</div>`;
  }
}

function renderInteractiveBallot(data) {
  const container = document.getElementById('ballotCardContainer');
  const titleEl = document.getElementById('ballotElectionTitle');
  if (titleEl) titleEl.textContent = data.election.title;

  container.innerHTML = data.positions.map(pos => `
    <div class="card" style="margin-bottom: 24px;" id="pos-card-${pos.id}">
      <div class="card-header" style="background: var(--bg-alt); padding: 12px 18px; margin: -24px -24px 20px -24px; border-radius: var(--radius-md) var(--radius-md) 0 0;">
        <div>
          <h3 style="font-size: 1.15rem; color: var(--primary-maroon); font-weight: 700;">${pos.title}</h3>
          <span style="font-size: 0.8rem; color: var(--text-muted);">
            Selection Limit: <strong>Maximum of ${pos.max_selections} candidate(s)</strong>
          </span>
        </div>
        <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary-maroon);" id="quota-badge-${pos.id}">
          0 / ${pos.max_selections} Selected
        </div>
      </div>

      <div class="candidate-grid">
        ${pos.candidates.map(cand => `
          <div class="candidate-card" id="cand-card-${cand.id}" onclick="selectCandidate('${pos.id}', '${cand.id}', ${pos.max_selections})">
            <div class="candidate-header">
              <img src="${cand.photo_url || './images/logo1.png'}" alt="${cand.full_name}" class="candidate-photo" onerror="this.src='./images/logo1.png'">
              <div class="candidate-meta">
                <h4>${cand.full_name}</h4>
                <span class="party-badge">${cand.party_name}</span>
              </div>
            </div>
            <div class="candidate-platform">
              "${cand.platform || 'Platform statement filed with COMELEC.'}"
            </div>
            <button class="btn btn-secondary btn-sm card-select-btn" id="btn-select-${cand.id}">
              <i class="far fa-circle"></i> Select
            </button>
          </div>
        `).join('')}

        ${data.election.allow_abstain ? `
          <div class="candidate-card" id="abstain-card-${pos.id}" onclick="selectAbstain('${pos.id}')" style="background: #f8fafc; border-style: dashed;">
            <div class="candidate-header">
              <div style="width: 50px; height: 50px; border-radius: 50%; background: #e2e8f0; display:flex; align-items:center; justify-content:center; color: var(--text-muted);">
                <i class="fas fa-ban fa-lg"></i>
              </div>
              <div class="candidate-meta">
                <h4>Abstain from Position</h4>
                <span class="party-badge" style="background: #e2e8f0; color: var(--text-muted);">Neutral Option</span>
              </div>
            </div>
            <p class="candidate-platform">Cast an explicit non-vote for this position. Your vote count will increment total turnout without backing a candidate.</p>
            <button class="btn btn-secondary btn-sm card-select-btn" id="btn-abstain-${pos.id}">
              <i class="far fa-circle"></i> Abstain
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');
}

function selectCandidate(posId, candId, maxSelections) {
  // Clear abstain if active
  const abstainCard = document.getElementById(`abstain-card-${posId}`);
  const abstainBtn = document.getElementById(`btn-abstain-${posId}`);
  if (abstainCard) abstainCard.classList.remove('selected');
  if (abstainBtn) abstainBtn.innerHTML = '<i class="far fa-circle"></i> Abstain';

  if (maxSelections === 1) {
    // Single choice position
    const current = state.selections[posId];
    if (current === candId) {
      delete state.selections[posId]; // Deselect
    } else {
      state.selections[posId] = candId;
    }
  } else {
    // Multi-seat position
    let currentList = state.selections[posId];
    if (!Array.isArray(currentList)) {
      currentList = [];
    }
    const idx = currentList.indexOf(candId);
    if (idx > -1) {
      currentList.splice(idx, 1);
    } else {
      if (currentList.length >= maxSelections) {
        showNotification(`Maximum of ${maxSelections} candidate(s) for this position.`, 'warning');
        return;
      }
      currentList.push(candId);
    }
    state.selections[posId] = currentList;
  }

  updateBallotVisuals(posId, maxSelections);
}

function selectAbstain(posId) {
  state.selections[posId] = 'ABSTAIN';
  updateBallotVisuals(posId, 1);
}

function updateBallotVisuals(posId, maxSelections) {
  const chosen = state.selections[posId];
  const quotaBadge = document.getElementById(`quota-badge-${posId}`);

  // Reset candidate cards in position
  const posCard = document.getElementById(`pos-card-${posId}`);
  if (!posCard) return;

  posCard.querySelectorAll('.candidate-card').forEach(card => {
    card.classList.remove('selected');
    const btn = card.querySelector('.card-select-btn');
    if (btn && !btn.id.includes('abstain')) {
      btn.innerHTML = '<i class="far fa-circle"></i> Select';
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-secondary');
    }
  });

  const abstainCard = document.getElementById(`abstain-card-${posId}`);
  const abstainBtn = document.getElementById(`btn-abstain-${posId}`);

  if (chosen === 'ABSTAIN') {
    if (abstainCard) abstainCard.classList.add('selected');
    if (abstainBtn) {
      abstainBtn.innerHTML = '<i class="fas fa-check-circle"></i> Abstained';
      abstainBtn.classList.remove('btn-secondary');
      abstainBtn.classList.add('btn-primary');
    }
    if (quotaBadge) quotaBadge.textContent = 'Abstained';
  } else if (Array.isArray(chosen)) {
    chosen.forEach(cId => {
      const cCard = document.getElementById(`cand-card-${cId}`);
      const cBtn = document.getElementById(`btn-select-${cId}`);
      if (cCard) cCard.classList.add('selected');
      if (cBtn) {
        cBtn.innerHTML = '<i class="fas fa-check-circle"></i> Selected';
        cBtn.classList.remove('btn-secondary');
        cBtn.classList.add('btn-primary');
      }
    });
    if (quotaBadge) quotaBadge.textContent = `${chosen.length} / ${maxSelections} Selected`;
  } else if (chosen) {
    const cCard = document.getElementById(`cand-card-${chosen}`);
    const cBtn = document.getElementById(`btn-select-${chosen}`);
    if (cCard) cCard.classList.add('selected');
    if (cBtn) {
      cBtn.innerHTML = '<i class="fas fa-check-circle"></i> Selected';
      cBtn.classList.remove('btn-secondary');
      cBtn.classList.add('btn-primary');
    }
    if (quotaBadge) quotaBadge.textContent = `1 / ${maxSelections} Selected`;
  } else {
    if (quotaBadge) quotaBadge.textContent = `0 / ${maxSelections} Selected`;
  }
}

// ==========================================
// BALLOT CONFIRMATION & DECOUPLED CASTING
// ==========================================

function openReviewModal() {
  if (!state.ballotData) return;

  const reviewList = document.getElementById('reviewSelectionList');
  if (!reviewList) return;

  let summaryHtml = '<ul style="list-style:none; padding:0;">';

  state.ballotData.positions.forEach(pos => {
    const chosen = state.selections[pos.id];
    let choiceText = '<span style="color:var(--text-light);">No selection made</span>';

    if (chosen === 'ABSTAIN') {
      choiceText = '<span class="status-pill status-paused">ABSTAINED</span>';
    } else if (Array.isArray(chosen) && chosen.length > 0) {
      const names = chosen.map(cId => {
        const c = pos.candidates.find(cand => cand.id === cId);
        return c ? `<strong>${c.full_name}</strong> (${c.party_name})` : '';
      }).join(', ');
      choiceText = names;
    } else if (chosen) {
      const c = pos.candidates.find(cand => cand.id === chosen);
      if (c) choiceText = `<strong>${c.full_name}</strong> (${c.party_name})`;
    }

    summaryHtml += `
      <li style="padding: 12px 0; border-bottom: 1px solid var(--border-light);">
        <div style="font-weight: 700; color: var(--primary-maroon); font-size: 0.95rem;">${pos.title}</div>
        <div style="margin-top: 4px; font-size: 0.9rem;">${choiceText}</div>
      </li>
    `;
  });

  summaryHtml += '</ul>';
  reviewList.innerHTML = summaryHtml;

  const modal = document.getElementById('ballotReviewModal');
  if (modal) modal.style.display = 'flex';
}

function closeReviewModal() {
  const modal = document.getElementById('ballotReviewModal');
  if (modal) modal.style.display = 'none';
}

async function submitDecoupledBallot() {
  closeReviewModal();
  showNotification('Executing decoupled atomic submission to college ledger...', 'info');

  try {
    const res = await fetch(`${API_BASE}/ballots/cast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({
        election_id: state.activeElectionId,
        selections: state.selections,
        bat_token: state.batToken
      })
    });

    const data = await res.json();
    if (!res.ok) {
      showNotification(data.message || 'Error submitting ballot', 'danger');
      return;
    }

    state.latestReceipt = data;
    renderReceiptView(data);
    navigateTo('receipt');
    showNotification('Ballot atomically recorded with decoupled privacy!', 'success');
  } catch (err) {
    showNotification(`Network error: ${err.message}`, 'danger');
  }
}

function renderReceiptView(data) {
  const receiptHashEl = document.getElementById('receiptHashDisplay');
  const timestampEl = document.getElementById('receiptTimestampDisplay');

  if (receiptHashEl) receiptHashEl.textContent = data.receipt_hash;
  if (timestampEl) timestampEl.textContent = new Date(data.issued_at).toLocaleString();
}

function copyReceiptHash() {
  if (state.latestReceipt && state.latestReceipt.receipt_hash) {
    navigator.clipboard.writeText(state.latestReceipt.receipt_hash);
    showNotification('SHA-256 Receipt Hash copied to clipboard!', 'success');
  }
}

// ==========================================
// RECEIPT VERIFICATION PORTAL
// ==========================================

async function verifyReceiptHash() {
  const input = document.getElementById('verifyHashInput');
  const resultContainer = document.getElementById('verifyResultContainer');
  if (!input || !resultContainer) return;

  const hash = input.value.trim();
  if (!hash) {
    showNotification('Please enter a valid SHA-256 receipt hash.', 'warning');
    return;
  }

  resultContainer.innerHTML = '<div style="text-align:center; padding: 20px;"><i class="fas fa-spinner fa-spin"></i> Checking ledger integrity...</div>';

  try {
    const res = await fetch(`${API_BASE}/ballots/verify/${hash}`);
    const data = await res.json();

    if (data.verified) {
      resultContainer.innerHTML = `
        <div style="background: var(--success-bg); color: var(--success); padding: 18px; border-radius: var(--radius-md); border: 1.5px solid var(--success);">
          <h4 style="font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">
            <i class="fas fa-check-circle"></i> ${data.integrity_status}
          </h4>
          <p style="margin: 8px 0; font-size: 0.95rem; color: #166534;">${data.message}</p>
          <div style="font-size: 0.85rem; color: #166534; margin-top: 10px; font-family: monospace;">
            Election: <strong>${data.election}</strong><br>
            Ledger Timestamp: <strong>${new Date(data.recorded_at).toLocaleString()}</strong>
          </div>
        </div>
      `;
    } else {
      resultContainer.innerHTML = `
        <div style="background: var(--danger-bg); color: var(--danger); padding: 18px; border-radius: var(--radius-md); border: 1.5px solid var(--danger);">
          <h4 style="font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">
            <i class="fas fa-times-circle"></i> Verification Failed
          </h4>
          <p style="margin-top: 6px; font-size: 0.9rem;">${data.message}</p>
        </div>
      `;
    }
  } catch (err) {
    resultContainer.innerHTML = `<div style="color:var(--danger); padding:16px;">Network error verifying receipt.</div>`;
  }
}

// ==========================================
// RESULTS & INTEGER TABULATION VIEW
// ==========================================

async function viewElectionResults(electionId) {
  navigateTo('results', { electionId });
}

async function loadResultsView(electionId) {
  const container = document.getElementById('resultsContainer');
  const selector = document.getElementById('resultsElectionSelect');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center; padding: 40px;"><i class="fas fa-spinner fa-spin fa-2x"></i><p>Executing atomic integer aggregation on read replica...</p></div>';

  try {
    // Load list of elections for dropdown
    const elecRes = await fetch(`${API_BASE}/admin/elections`, {
      headers: state.token ? { 'Authorization': `Bearer ${state.token}` } : {}
    });
    const elecData = await elecRes.json();

    if (selector && elecData.elections) {
      selector.innerHTML = elecData.elections.map(e => `
        <option value="${e.id}" ${electionId === e.id ? 'selected' : ''}>${e.title}</option>
      `).join('');
      if (!electionId && elecData.elections.length > 0) {
        electionId = elecData.elections[0].id;
      }
    }

    if (!electionId) {
      container.innerHTML = '<p>No election selected.</p>';
      return;
    }

    const res = await fetch(`${API_BASE}/results/${electionId}`);
    const data = await res.json();

    const titleEl = document.getElementById('resultsTitle');
    const totalEl = document.getElementById('resultsTotalBallots');
    if (titleEl) titleEl.textContent = data.election.title;
    if (totalEl) totalEl.textContent = Number(data.total_ballots_cast).toLocaleString(); // STRICT INTEGER

    container.innerHTML = data.positions.map(pos => `
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <h3 style="font-size: 1.15rem; color: var(--primary-maroon); font-weight: 700;">${pos.position_title}</h3>
          ${pos.has_tie ? '<span class="status-pill status-paused"><i class="fas fa-balance-scale"></i> TIE DETECTED</span>' : ''}
        </div>

        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${pos.candidates.map((cand, idx) => `
            <div style="border: 1px solid var(--border-light); padding: 14px 18px; border-radius: var(--radius-md); background: ${idx === 0 && cand.votes > 0 ? '#fffdf0' : 'var(--bg-surface)'};">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  ${idx === 0 && cand.votes > 0 ? '<span style="color: var(--primary-gold); font-size: 1.1rem;"><i class="fas fa-crown"></i></span>' : ''}
                  <strong>${cand.full_name}</strong>
                  <span class="party-badge">${cand.party_name}</span>
                </div>
                <div style="font-weight: 800; font-size: 1.05rem; color: var(--primary-maroon);">
                  ${cand.votes.toLocaleString()} Votes <span style="font-weight: 500; font-size: 0.85rem; color: var(--text-muted);">(${cand.percentage}%)</span>
                </div>
              </div>
              <div class="progress-bar-container">
                <div class="progress-fill" style="width: ${cand.percentage}%;"></div>
              </div>
            </div>
          `).join('')}

          ${pos.abstain_votes > 0 ? `
            <div style="font-size: 0.85rem; color: var(--text-muted); text-align: right; padding-top: 4px;">
              Abstained Ballots: <strong>${pos.abstain_votes.toLocaleString()}</strong>
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="card" style="color: var(--danger);">Error loading results: ${err.message}</div>`;
  }
}

// ==========================================
// ADMIN DASHBOARD & COMELEC OPERATIONS
// ==========================================

async function loadAdminDashboard() {
  if (!state.token || !['admin', 'election_admin', 'super_admin', 'auditor'].includes(state.user.role)) {
    showNotification('Access denied to Election Administration Panel.', 'danger');
    navigateTo('landing');
    return;
  }

  loadAdminElectionsList();
  loadAdminOfficersList();
  loadTelemetry();
}

async function loadAdminElectionsList() {
  const tableBody = document.getElementById('adminElectionsTable');
  if (!tableBody) return;

  try {
    const res = await fetch(`${API_BASE}/admin/elections`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();

    tableBody.innerHTML = data.elections.map(e => `
      <tr>
        <td style="font-weight: 600;">${e.title}</td>
        <td><span class="party-badge">${e.election_type}</span></td>
        <td><span class="status-pill status-${e.status.toLowerCase()}">${e.status}</span></td>
        <td style="font-size: 0.8rem; color: var(--text-muted);">${e.start_time} to ${e.end_time}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            ${e.status === 'ACTIVE' ? `
              <button class="btn btn-secondary btn-sm" onclick="changeElectionState('${e.id}', 'PAUSED')">
                <i class="fas fa-pause"></i> Pause
              </button>
              <button class="btn btn-danger btn-sm" onclick="changeElectionState('${e.id}', 'CLOSED')">
                <i class="fas fa-stop"></i> Close Polls
              </button>
            ` : e.status === 'PAUSED' ? `
              <button class="btn btn-gold btn-sm" onclick="changeElectionState('${e.id}', 'ACTIVE')">
                <i class="fas fa-play"></i> Resume
              </button>
            ` : `
              <button class="btn btn-primary btn-sm" onclick="changeElectionState('${e.id}', 'ACTIVE')">
                <i class="fas fa-check"></i> Activate
              </button>
            `}
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tableBody.innerHTML = `<tr><td colspan="5" style="color: var(--danger);">Failed to load elections list.</td></tr>`;
  }
}

async function changeElectionState(electionId, newStatus) {
  try {
    const res = await fetch(`${API_BASE}/admin/elections/${electionId}/state`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ status: newStatus })
    });
    const data = await res.json();
    if (res.ok) {
      showNotification(data.message, 'success');
      loadAdminElectionsList();
    } else {
      showNotification(data.message || 'Failed to update election state', 'danger');
    }
  } catch (err) {
    showNotification('Network communication error', 'danger');
  }
}

// Sample Registrar CSV Roster Ingestion
async function importSampleRoster() {
  const sampleRoster = [
    { student_id: '2024-00101', first_name: 'Datu Aldrin', last_name: 'Macabale', department: 'College of Information Technology', year_level: '1st Year' },
    { student_id: '2024-00102', first_name: 'Charmaine', last_name: 'Guinto', department: 'College of Business Administration', year_level: '2nd Year' },
    { student_id: '2024-00103', first_name: 'Kimberly', last_name: 'Dela Cruz', department: 'College of Education', year_level: '3rd Year' },
    { student_id: '2024-00104', first_name: 'Ramon', last_name: 'Bongcas', department: 'College of Criminology', year_level: '4th Year' }
  ];

  try {
    showNotification('Staging certified registrar roster batch...', 'info');
    const res = await fetch(`${API_BASE}/admin/voters/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ roster: sampleRoster })
    });
    const data = await res.json();
    if (res.ok) {
      showNotification(`Imported ${data.imported} student records (${data.duplicates} duplicates skipped).`, 'success');
      loadTelemetry();
    } else {
      showNotification(data.message, 'danger');
    }
  } catch (e) {
    showNotification('Error importing student roster', 'danger');
  }
}

// ==========================================
// ADMIN EXCLUSIVE: COSE & QUIL ACCOUNT REGISTRATION
// ==========================================

async function loadAdminOfficersList() {
  const tableBody = document.getElementById('adminOfficersTable');
  if (!tableBody) return;

  try {
    const res = await fetch(`${API_BASE}/admin/officers`);
    const data = await res.json();

    if (!data.officers || data.officers.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted);"><i class="fas fa-info-circle"></i> No COSE or QUIL accounts created yet. Click "Register New Officer" above.</td></tr>`;
      return;
    }

    tableBody.innerHTML = data.officers.map(officer => {
      const isCose = officer.role === 'cose';
      const roleBadge = isCose
        ? `<span class="party-badge" style="background:#1e3a8a; color:#fff; font-size:0.75rem;"><i class="fas fa-users-cog"></i> COSE MEMBER</span>`
        : `<span class="party-badge" style="background:#065f46; color:#fff; font-size:0.75rem;"><i class="fas fa-feather-alt"></i> QUIL MEMBER</span>`;

      const isDefault = (officer.email === 'cose@tcc.edu.ph' || officer.email === 'quil@tcc.edu.ph');

      return `
        <tr>
          <td>
            <div style="font-weight:700; color:var(--text-main); font-size:0.95rem;">${officer.full_name}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${officer.designation || (isCose ? 'COSE Executive Officer' : 'The Quill Press Observer')}</div>
          </td>
          <td>${roleBadge}</td>
          <td><code style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:0.8rem; color:var(--primary-maroon);">${officer.email}</code></td>
          <td style="font-size:0.85rem; font-family:monospace; color:var(--text-muted);">${officer.student_id}</td>
          <td style="font-size:0.85rem;">${officer.department}</td>
          <td><span class="status-pill status-active">ACTIVE</span></td>
          <td>
            <div style="display:flex; gap:6px; align-items:center;">
              <button class="btn btn-gold btn-sm" style="padding:4px 8px; font-size:0.75rem;" onclick="loginAsCreatedOfficer('${officer.email}')" title="Instant 1-Click Login As This Account">
                <i class="fas fa-sign-in-alt"></i> Login
              </button>
              ${!isDefault ? `
                <button class="btn btn-outline btn-sm" style="padding:4px 8px; font-size:0.75rem; color:var(--danger); border-color:var(--danger);" onclick="deleteOfficerAccount('${officer.email}')" title="Revoke Account">
                  <i class="fas fa-trash"></i>
                </button>
              ` : `
                <span class="party-badge" style="background:#f1f5f9; color:var(--text-muted); font-size:0.7rem;">Default</span>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tableBody.innerHTML = `<tr><td colspan="7" style="color:var(--danger); text-align:center; padding:16px;">Failed to load registered officers.</td></tr>`;
  }
}
window.loadAdminOfficersList = loadAdminOfficersList;

function openAdminCreateOfficerModal() {
  const modal = document.getElementById('adminCreateOfficerModal');
  if (modal) modal.style.display = 'flex';
}
window.openAdminCreateOfficerModal = openAdminCreateOfficerModal;

function closeAdminCreateOfficerModal() {
  const modal = document.getElementById('adminCreateOfficerModal');
  if (modal) modal.style.display = 'none';
}
window.closeAdminCreateOfficerModal = closeAdminCreateOfficerModal;

function handleRoleSelectionChange(role) {
  const deptInput = document.getElementById('officerDepartment');
  const titleInput = document.getElementById('officerDesignation');
  if (role === 'cose') {
    if (deptInput) deptInput.value = 'College of Information Technology';
    if (titleInput && (!titleInput.value || titleInput.value.includes('Quill'))) titleInput.value = 'COSE Executive Officer';
  } else if (role === 'quil') {
    if (deptInput && deptInput.value === 'College of Information Technology') deptInput.value = 'College of Arts and Sciences';
    if (titleInput && (!titleInput.value || titleInput.value.includes('COSE'))) titleInput.value = 'The Quill Senior Press Correspondent';
  }
}
window.handleRoleSelectionChange = handleRoleSelectionChange;

async function handleAdminCreateOfficerSubmit() {
  const roleEl = document.querySelector('input[name="officerRole"]:checked');
  const role = roleEl ? roleEl.value : 'cose';
  const full_name = (document.getElementById('officerFullName')?.value || '').trim();
  const student_id = (document.getElementById('officerStudentId')?.value || '').trim();
  const email = (document.getElementById('officerEmail')?.value || '').trim();
  const department = (document.getElementById('officerDepartment')?.value || '').trim();
  const designation = (document.getElementById('officerDesignation')?.value || '').trim();
  const password = (document.getElementById('officerPassword')?.value || '').trim();

  if (!full_name || !email || !student_id) {
    showNotification('Full Name, Student/Officer ID, and Institutional Email are required.', 'warning');
    return;
  }

  if (role !== 'cose' && role !== 'quil') {
    showNotification('Registration restricted: Admin can only create accounts for COSE Member or QUIL Member.', 'danger');
    return;
  }

  try {
    showNotification('Provisioning official credentials...', 'info');
    const res = await fetch(`${API_BASE}/admin/officers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({ role, full_name, student_id, email, department, designation, password })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      showNotification(data.message, 'success');
      closeAdminCreateOfficerModal();
      loadAdminOfficersList();

      // Reset form
      if (document.getElementById('officerFullName')) document.getElementById('officerFullName').value = '';
      if (document.getElementById('officerStudentId')) document.getElementById('officerStudentId').value = '';
      if (document.getElementById('officerEmail')) document.getElementById('officerEmail').value = '';
      if (document.getElementById('officerDesignation')) document.getElementById('officerDesignation').value = '';
    } else {
      showNotification(data.message || 'Failed to create officer account.', 'danger');
    }
  } catch (err) {
    showNotification('Error creating officer account', 'danger');
  }
}
window.handleAdminCreateOfficerSubmit = handleAdminCreateOfficerSubmit;

async function loginAsCreatedOfficer(email) {
  try {
    const res = await fetch(`${API_BASE}/admin/officers`);
    const data = await res.json();
    const officer = (data.officers || []).find(o => o.email.toLowerCase() === email.toLowerCase());
    if (officer) {
      state.token = 'mock_jwt_' + btoa(JSON.stringify(officer));
      state.user = {
        id: officer.id,
        email: officer.email,
        full_name: officer.full_name,
        student_id: officer.student_id,
        role: officer.role,
        department: officer.department,
        designation: officer.designation,
        label: officer.role === 'cose' ? 'COSE Officer' : 'QUIL Observer'
      };
      localStorage.setItem('tcc_vms_token', state.token);
      updateUserInterface();
      showNotification(`Logged in as ${officer.full_name} (${officer.role.toUpperCase()})`, 'success');
      if (officer.role === 'cose') {
        navigateTo('cose');
      } else if (officer.role === 'quil') {
        navigateTo('quil');
      } else {
        navigateTo('elections');
      }
      return;
    }
  } catch (e) {}

  fastLogin(email);
}
window.loginAsCreatedOfficer = loginAsCreatedOfficer;

async function deleteOfficerAccount(email) {
  if (!confirm(`Are you sure you want to revoke and delete credentials for: ${email}?`)) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/admin/officers/${encodeURIComponent(email)}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (res.ok) {
      showNotification(data.message || 'Officer account revoked.', 'info');
      loadAdminOfficersList();
    } else {
      showNotification(data.message || 'Failed to delete account', 'danger');
    }
  } catch (e) {
    showNotification('Error deleting officer account', 'danger');
  }
}
window.deleteOfficerAccount = deleteOfficerAccount;

// ==========================================
// AUDIT LOG LEDGER VIEW (TAMPER-EVIDENT)
// ==========================================

async function loadAuditLogs() {
  if (!state.token || !['admin', 'super_admin', 'auditor', 'quil'].includes(state.user.role)) {
    showNotification('Access restricted to Super Administrator, Auditor, and Accredited Press.', 'danger');
    navigateTo('landing');
    return;
  }

  const container = document.getElementById('auditLogTableBody');
  if (!container) return;
  container.innerHTML = '<tr><td colspan="5" style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> Loading append-only ledger...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/admin/audit-logs`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();

    container.innerHTML = data.logs.map(log => {
      let metaStr = '';
      try {
        metaStr = JSON.stringify(JSON.parse(log.metadata), null, 2);
      } catch (e) {
        metaStr = log.metadata || '';
      }

      return `
        <tr>
          <td style="font-size: 0.8rem; font-family: monospace;">${log.created_at}</td>
          <td><span class="party-badge" style="background:#e0f2fe; color:#0369a1;">${log.action}</span></td>
          <td style="font-weight:600;">${log.entity_name}</td>
          <td style="font-size: 0.85rem; font-family: monospace;">${log.ip_address}</td>
          <td style="font-size: 0.75rem; font-family: monospace; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${metaStr}">
            ${metaStr}
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    container.innerHTML = `<tr><td colspan="5" style="color:var(--danger);">Error loading audit logs: ${err.message}</td></tr>`;
  }
}

// ==========================================
// NOTIFICATION TOAST UTILITY
// ==========================================

function showNotification(message, type = 'info') {
  const toast = document.getElementById('appNotificationToast');
  if (!toast) return;

  toast.textContent = message;
  toast.className = `notification-toast toast-${type}`;
  toast.style.display = 'block';

  setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}

// ==========================================
// HERO AUTOPLAY CAROUSEL CONTROLLER
// ==========================================

function setupHeroCarousel() {
  const carousel = document.getElementById('heroAutoplayCarousel');
  const track = document.getElementById('heroCarouselTrack');
  const pauseBtn = document.getElementById('heroCarouselPause');
  const pauseIcon = document.getElementById('heroCarouselPauseIcon');
  const progressRing = document.getElementById('heroCarouselProgress');
  const prevBtn = document.getElementById('heroCarouselPrev');
  const nextBtn = document.getElementById('heroCarouselNext');
  const dots = Array.from(document.querySelectorAll('#heroCarouselDots .hero-carousel-dot'));

  if (!carousel || !track || dots.length === 0) return;

  const totalSlides = dots.length;
  const SLIDE_DELAY_MS = 5000;
  let currentSlide = 0;
  let isPaused = false;
  let startTime = performance.now();
  let rafId = null;

  function goToSlide(index) {
    currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
    startTime = performance.now();
    if (progressRing) progressRing.style.setProperty('--progress', '0');
  }

  function tick(now) {
    if (!isPaused) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / SLIDE_DELAY_MS, 1);
      if (progressRing) progressRing.style.setProperty('--progress', progress.toFixed(4));
      if (elapsed >= SLIDE_DELAY_MS) {
        goToSlide(currentSlide + 1);
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  function togglePause() {
    isPaused = !isPaused;
    if (!isPaused) {
      startTime = performance.now();
    }
    if (pauseIcon) {
      pauseIcon.innerHTML = isPaused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>';
    }
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-label', isPaused ? 'Resume carousel autoplay' : 'Pause carousel autoplay');
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  if (pauseBtn) pauseBtn.addEventListener('click', togglePause);

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-slide'));
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  goToSlide(0);
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
}

// ==========================================
// SSC MEMBERS SLIDER (SLIDES 2-4, LEFT TO RIGHT)
// ==========================================

function setupSscMemberSlider() {
  const track = document.getElementById('sscMemberTrack');
  const prevBtn = document.getElementById('sscSliderPrev');
  const nextBtn = document.getElementById('sscSliderNext');
  const dots = Array.from(document.querySelectorAll('#sscSliderDots .ssc-slider-dot'));
  if (!track || track.children.length === 0) return;

  // Track DOM order is [slide4 (idx 0), slide3 (idx 1), slide2 (idx 2)]
  // Logical order is slide2 (step 0 -> domIdx 2) -> slide3 (step 1 -> domIdx 1) -> slide4 (step 2 -> domIdx 0)
  // Decreasing translateX offset (-200% -> -100% -> 0%) makes the slide glide LEFT TO RIGHT!
  const total = track.children.length;
  let step = 0;
  let timer = null;

  function renderStep(nextStep) {
    step = ((nextStep % total) + total) % total;
    const domIndex = (total - 1) - step;
    track.style.transform = `translateX(-${domIndex * 100}%)`;
    dots.forEach((dot, i) => {
      const active = i === step;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  function startAuto() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => renderStep(step + 1), 5000);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderStep(step - 1);
      startAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderStep(step + 1);
      startAuto();
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-ssc-slide'));
      if (!Number.isNaN(idx)) {
        renderStep(idx);
        startAuto();
      }
    });
  });

  renderStep(0);
  startAuto();
}
