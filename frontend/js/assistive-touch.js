/**
 * iPhone AssistiveTouch-Style Floating Menu
 * Works on every page: switch roles (Student, COSE, Admin, Quill) live on any page
 * and jump to any page in the app with one tap.
 */
(function () {
    if (window.__assistiveTouchInitialized) return;
    window.__assistiveTouchInitialized = true;

    const ROLES = [
        {
            id: 'student',
            label: 'Student',
            roleDisplay: 'Student (Voter)',
            accent: '#34C759',
            route: '/page/dashboard/',
            user: {
                full_name: 'Juan Dela Cruz',
                firstName: 'Juan',
                lastName: 'Dela Cruz',
                email: 'student@tcc.edu.ph',
                student_id: '2025-0001',
                studentId: '2025-0001',
                grade_level: '3rd Year',
                gradeLevel: '3rd Year',
                section: 'BSIT-3A',
                role: 'voter',
                userType: 'student',
                created_at: new Date().toISOString()
            },
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'
        },
        {
            id: 'cose',
            label: 'COSE',
            roleDisplay: 'COSE Officer',
            accent: '#FFD700',
            route: '/pages/dashboard/',
            user: {
                full_name: 'COSE Officer',
                firstName: 'COSE',
                lastName: 'Officer',
                email: 'cose@tcc.edu.ph',
                student_id: 'COSE-001',
                studentId: 'COSE-001',
                grade_level: 'Commission',
                gradeLevel: 'Commission',
                section: 'COSE',
                role: 'sub-admin',
                userType: 'cose',
                created_at: new Date().toISOString()
            },
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
        },
        {
            id: 'admin',
            label: 'Admin',
            roleDisplay: 'Administrator',
            accent: '#FF453A',
            route: '/pages/dashboard/',
            user: {
                full_name: 'Admin User',
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@tcc.edu.ph',
                student_id: 'ADMIN-001',
                studentId: 'ADMIN-001',
                grade_level: 'Staff',
                gradeLevel: 'Staff',
                section: 'Administration',
                role: 'admin',
                userType: 'admin',
                created_at: new Date().toISOString()
            },
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/><path d="m17 11 2 2 4-4"/></svg>'
        },
        {
            id: 'quill',
            label: 'Quill',
            roleDisplay: 'Quill Editor',
            accent: '#64D2FF',
            route: '/pages/dashboard/',
            user: {
                full_name: 'Quill Editor',
                firstName: 'Quill',
                lastName: 'Editor',
                email: 'quill@tcc.edu.ph',
                student_id: 'QUILL-001',
                studentId: 'QUILL-001',
                grade_level: 'Editorial',
                gradeLevel: 'Editorial',
                section: 'The Quill',
                role: 'quill',
                userType: 'quill',
                created_at: new Date().toISOString()
            },
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>'
        }
    ];

    const QUICK_PAGES = [
        { label: 'Home', path: '/' },
        { label: 'Admin Dashboard', path: '/pages/dashboard/' },
        { label: 'Student Dashboard', path: '/page/dashboard/' },
        { label: 'Voting', path: '/pages/voting/' },
        { label: 'Analytics', path: '/pages/analytics/' },
        { label: 'Notifications', path: '/pages/notifications/' },
        { label: 'Profile', path: '/pages/profile/' },
        { label: 'Manage Elections', path: '/pages/admin/manage-elections/' },
        { label: 'Voting History', path: '/pages/admin/voting-history/' },
        { label: 'Sub-Admins', path: '/pages/admin/sub-admins/' },
        { label: 'Edit Slider', path: '/pages/admin/edit-slider/' },
        { label: 'Account Settings', path: '/pages/admin/acc-setting/' },
        { label: 'Login UI', path: '/auth/login/' },
        { label: 'Register UI', path: '/auth/register/' }
    ];

    function getActiveRoleId() {
        const stored = localStorage.getItem('activeRole');
        if (stored && ROLES.some(r => r.id === stored)) return stored;
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.userType && ROLES.some(r => r.id === user.userType)) return user.userType;
        if (user.role === 'voter') return 'student';
        if (user.role === 'sub-admin') return 'cose';
        if (user.role === 'quill') return 'quill';
        return 'admin';
    }

    function getActiveRoleObj() {
        const id = getActiveRoleId();
        return ROLES.find(r => r.id === id) || ROLES[0];
    }

    function applyRoleToCurrentPage(roleObj) {
        const u = roleObj.user;
        const setText = (id, val) => {
            const el = document.getElementById(id);
            if (!el) return;
            const tag = el.tagName;
            if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
            el.textContent = val;
        };

        setText('userName', u.full_name);
        setText('userRole', roleObj.roleDisplay);
        setText('profileName', u.full_name);
        setText('fullName', u.full_name);
        setText('profileEmail', u.email);
        setText('profileRole', roleObj.label);
        setText('studentId', u.student_id);
        setText('yearLevel', u.grade_level);
        setText('section', u.section);

        const avatarEl = document.getElementById('userAvatar');
        if (avatarEl && !avatarEl.querySelector('img')) {
            avatarEl.textContent = u.full_name.charAt(0).toUpperCase();
        }

        document.querySelectorAll('.user-panel .info a').forEach(a => {
            a.textContent = u.full_name;
        });

        document.body.setAttribute('data-active-role', roleObj.id);

        if (typeof window.showDashboardForRole === 'function') {
            window.showDashboardForRole(u.role);
        }

        // Update AssistiveTouch UI indicators
        const activeLabel = document.getElementById('at-active-label');
        if (activeLabel) activeLabel.textContent = `Current: ${roleObj.label}`;

        const orbDot = document.getElementById('at-orb-dot');
        if (orbDot) orbDot.style.background = roleObj.accent;

        document.querySelectorAll('#at-menu .at-item').forEach(btn => {
            btn.classList.toggle('at-active', btn.dataset.role === roleObj.id);
        });

        window.dispatchEvent(new CustomEvent('assistiveRoleChanged', { detail: roleObj }));
    }

    function switchRole(roleObj) {
        localStorage.setItem('token', 'design-mode-token');
        localStorage.setItem('user', JSON.stringify(roleObj.user));
        localStorage.setItem('activeRole', roleObj.id);

        applyRoleToCurrentPage(roleObj);
        showToast(`Switched to ${roleObj.label}`);

        // If on Student vs Admin dashboard, switch to the matching dashboard view;
        // on every other page, stay on the current page with the updated role!
        const path = window.location.pathname;
        const isStudentDash = path === '/page/dashboard/' || path === '/page/dashboard/index.html';
        const isAdminDash = path === '/pages/dashboard/' || path === '/pages/dashboard/index.html';

        if (isStudentDash && roleObj.id !== 'student') {
            window.location.href = '/pages/dashboard/';
        } else if (isAdminDash && roleObj.id === 'student') {
            window.location.href = '/page/dashboard/';
        }
    }

    function showToast(text) {
        let toast = document.getElementById('at-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'at-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = text;
        toast.classList.add('at-toast-visible');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('at-toast-visible'), 1800);
    }

    function injectStyles() {
        if (document.getElementById('assistive-touch-styles')) return;
        const style = document.createElement('style');
        style.id = 'assistive-touch-styles';
        style.textContent = `
            #at-orb {
                position: fixed;
                width: 58px;
                height: 58px;
                border-radius: 16px;
                background: rgba(28, 28, 30, 0.74);
                -webkit-backdrop-filter: blur(18px);
                backdrop-filter: blur(18px);
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.16);
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: grab;
                z-index: 2147483000;
                user-select: none;
                touch-action: none;
                transition: opacity 0.35s ease, transform 0.2s ease, left 0.28s cubic-bezier(0.22, 1, 0.36, 1), top 0.28s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #at-orb.at-dragging {
                cursor: grabbing;
                transition: opacity 0.15s ease, transform 0.15s ease;
                transform: scale(1.06);
                opacity: 1 !important;
            }
            #at-orb.at-idle {
                opacity: 0.5;
            }
            #at-orb:hover {
                opacity: 1;
                transform: scale(1.05);
            }
            .at-ring-outer {
                width: 42px;
                height: 42px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.18);
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .at-ring-mid {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.32);
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .at-ring-core {
                width: 22px;
                height: 22px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.94);
                box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
            }
            #at-orb-dot {
                position: absolute;
                top: 6px;
                right: 6px;
                width: 9px;
                height: 9px;
                border-radius: 50%;
                border: 1.5px solid rgba(28, 28, 30, 0.9);
            }

            #at-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(0, 0, 0, 0.24);
                z-index: 2147483001;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.22s ease;
            }
            #at-backdrop.at-open {
                opacity: 1;
                pointer-events: auto;
            }

            #at-menu {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0.84);
                width: 300px;
                max-width: calc(100vw - 28px);
                padding: 16px 16px 14px;
                border-radius: 30px;
                background: rgba(28, 28, 30, 0.88);
                -webkit-backdrop-filter: blur(26px);
                backdrop-filter: blur(26px);
                box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.16);
                color: #fff;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
                z-index: 2147483002;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #at-menu.at-open {
                opacity: 1;
                pointer-events: auto;
                transform: translate(-50%, -50%) scale(1);
            }
            .at-menu-header {
                text-align: center;
                margin-bottom: 12px;
            }
            .at-menu-title {
                font-size: 11px;
                letter-spacing: 0.08em;
                text-transform: uppercase;
                color: rgba(255, 255, 255, 0.58);
                margin: 0;
            }
            .at-menu-active {
                font-size: 14px;
                font-weight: 600;
                color: #fff;
                margin-top: 2px;
            }
            .at-tabs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
                background: rgba(255, 255, 255, 0.08);
                padding: 4px;
                border-radius: 14px;
                margin-bottom: 12px;
            }
            .at-tab {
                appearance: none;
                border: none;
                background: transparent;
                color: rgba(255, 255, 255, 0.72);
                font-size: 12px;
                font-weight: 600;
                padding: 6px 8px;
                border-radius: 10px;
                cursor: pointer;
                transition: background 0.16s ease, color 0.16s ease;
            }
            .at-tab.at-tab-active {
                background: rgba(255, 255, 255, 0.2);
                color: #fff;
            }
            .at-panel { display: none; }
            .at-panel.at-panel-active { display: block; }

            .at-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
            }
            .at-item {
                appearance: none;
                border: none;
                background: rgba(255, 255, 255, 0.08);
                border-radius: 18px;
                padding: 13px 10px 11px;
                color: #fff;
                cursor: pointer;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 7px;
                transition: background 0.18s ease, transform 0.15s ease, box-shadow 0.18s ease;
            }
            .at-item:hover {
                background: rgba(255, 255, 255, 0.16);
                transform: translateY(-1px);
            }
            .at-item:active {
                transform: scale(0.96);
            }
            .at-item.at-active {
                background: rgba(255, 255, 255, 0.18);
                box-shadow: inset 0 0 0 2px var(--at-accent, #FFD700);
            }
            .at-icon-circle {
                width: 42px;
                height: 42px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.12);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--at-accent, #fff);
            }
            .at-icon-circle svg {
                width: 21px;
                height: 21px;
            }
            .at-item-label {
                font-size: 13px;
                font-weight: 600;
                color: #fff;
            }

            .at-pages-list {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 7px;
                max-height: 220px;
                overflow-y: auto;
                padding-right: 2px;
            }
            .at-page-btn {
                appearance: none;
                border: none;
                background: rgba(255, 255, 255, 0.09);
                color: rgba(255, 255, 255, 0.92);
                font-size: 12px;
                font-weight: 500;
                padding: 9px 8px;
                border-radius: 12px;
                cursor: pointer;
                text-align: center;
                transition: background 0.16s ease;
            }
            .at-page-btn:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            .at-page-btn.at-current-page {
                background: rgba(255, 215, 0, 0.22);
                color: #FFD700;
                box-shadow: inset 0 0 0 1px rgba(255, 215, 0, 0.55);
            }

            .at-footer {
                margin-top: 12px;
                padding-top: 10px;
                border-top: 1px solid rgba(255, 255, 255, 0.12);
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
            }
            .at-footer-btn {
                appearance: none;
                border: none;
                background: rgba(255, 255, 255, 0.1);
                color: rgba(255, 255, 255, 0.92);
                font-size: 12px;
                font-weight: 600;
                padding: 7px 10px;
                border-radius: 12px;
                cursor: pointer;
                transition: background 0.16s ease;
            }
            .at-footer-btn:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            #at-toast {
                position: fixed;
                bottom: 24px;
                left: 50%;
                transform: translateX(-50%) translateY(12px);
                background: rgba(28, 28, 30, 0.94);
                color: #fff;
                padding: 10px 18px;
                border-radius: 20px;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                font-size: 13px;
                font-weight: 500;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
                z-index: 2147483003;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.2s ease;
            }
            #at-toast.at-toast-visible {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
        `;
        document.head.appendChild(style);
    }

    function init() {
        injectStyles();

        const activeRole = getActiveRoleObj();
        const currentPath = window.location.pathname;

        const orb = document.createElement('div');
        orb.id = 'at-orb';
        orb.setAttribute('role', 'button');
        orb.setAttribute('aria-label', 'AssistiveTouch Role & Page Menu');
        orb.title = 'AssistiveTouch: Switch Role or Page';
        orb.innerHTML = `
            <div class="at-ring-outer"><div class="at-ring-mid"><div class="at-ring-core"></div></div></div>
            <span id="at-orb-dot" style="background: ${activeRole.accent};"></span>
        `;

        const backdrop = document.createElement('div');
        backdrop.id = 'at-backdrop';

        const menu = document.createElement('div');
        menu.id = 'at-menu';

        menu.innerHTML = `
            <div class="at-menu-header">
                <p class="at-menu-title">AssistiveTouch</p>
                <div class="at-menu-active" id="at-active-label">Current: ${activeRole.label}</div>
            </div>
            <div class="at-tabs">
                <button type="button" class="at-tab at-tab-active" data-tab="roles">Roles</button>
                <button type="button" class="at-tab" data-tab="pages">All Pages</button>
            </div>
            <div class="at-panel at-panel-active" id="at-panel-roles">
                <div class="at-grid">
                    ${ROLES.map(r => `
                        <button type="button" class="at-item ${r.id === activeRole.id ? 'at-active' : ''}" data-role="${r.id}" style="--at-accent: ${r.accent};">
                            <div class="at-icon-circle">${r.icon}</div>
                            <span class="at-item-label">${r.label}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="at-panel" id="at-panel-pages">
                <div class="at-pages-list">
                    ${QUICK_PAGES.map(p => `
                        <button type="button" class="at-page-btn ${currentPath === p.path ? 'at-current-page' : ''}" data-path="${p.path}">${p.label}</button>
                    `).join('')}
                </div>
            </div>
            <div class="at-footer">
                <button type="button" class="at-footer-btn" id="at-home-btn">Home</button>
                <button type="button" class="at-footer-btn" id="at-close-btn">Close</button>
            </div>
        `;

        document.body.appendChild(orb);
        document.body.appendChild(backdrop);
        document.body.appendChild(menu);

        // Apply active role to page elements immediately
        applyRoleToCurrentPage(activeRole);

        // Helper for CSS zoom-aware viewport dimensions and pointer coordinates
        function getZoom() {
            const z = parseFloat(getComputedStyle(document.documentElement).zoom);
            return (!isNaN(z) && z > 0) ? z : 1;
        }
        function vw() { return window.innerWidth / getZoom(); }
        function vh() { return window.innerHeight / getZoom(); }

        // Restore saved position or place bottom-right
        const margin = 18;
        const orbSize = 58;
        const savedPos = JSON.parse(localStorage.getItem('assistiveTouchPos') || 'null');
        let posX = savedPos ? Math.min(Math.max(savedPos.x, margin), vw() - orbSize - margin) : vw() - orbSize - margin;
        let posY = savedPos ? Math.min(Math.max(savedPos.y, margin), vh() - orbSize - margin) : vh() - orbSize - 110;
        orb.style.left = `${posX}px`;
        orb.style.top = `${posY}px`;

        let idleTimer = null;
        function resetIdle() {
            orb.classList.remove('at-idle');
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                if (!menu.classList.contains('at-open')) {
                    orb.classList.add('at-idle');
                }
            }, 3000);
        }
        resetIdle();

        function openMenu() {
            backdrop.classList.add('at-open');
            menu.classList.add('at-open');
            orb.style.opacity = '0';
            orb.style.pointerEvents = 'none';
        }

        function closeMenu() {
            backdrop.classList.remove('at-open');
            menu.classList.remove('at-open');
            orb.style.opacity = '';
            orb.style.pointerEvents = '';
            resetIdle();
        }

        // Draggable pointer logic (click vs drag detection)
        let isDragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        orb.addEventListener('pointerdown', (e) => {
            isDragging = true;
            moved = false;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = orb.offsetLeft;
            startTop = orb.offsetTop;
            orb.classList.add('at-dragging');
            orb.setPointerCapture(e.pointerId);
            resetIdle();
        });

        orb.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            const z = getZoom();
            const dx = (e.clientX - startX) / z;
            const dy = (e.clientY - startY) / z;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
            if (!moved) return;

            const nextX = Math.min(Math.max(startLeft + dx, margin), vw() - orbSize - margin);
            const nextY = Math.min(Math.max(startTop + dy, margin), vh() - orbSize - margin);
            orb.style.left = `${nextX}px`;
            orb.style.top = `${nextY}px`;
        });

        orb.addEventListener('pointerup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            orb.classList.remove('at-dragging');
            try { orb.releasePointerCapture(e.pointerId); } catch (_) {}

            if (!moved) {
                openMenu();
                return;
            }

            const currentCenter = orb.offsetLeft + orbSize / 2;
            const snapX = currentCenter < vw() / 2
                ? margin
                : vw() - orbSize - margin;
            const snapY = Math.min(Math.max(orb.offsetTop, margin), vh() - orbSize - margin);
            orb.style.left = `${snapX}px`;
            orb.style.top = `${snapY}px`;
            localStorage.setItem('assistiveTouchPos', JSON.stringify({ x: snapX, y: snapY }));
            resetIdle();
        });

        // Tabs
        menu.querySelectorAll('.at-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                menu.querySelectorAll('.at-tab').forEach(t => t.classList.remove('at-tab-active'));
                menu.querySelectorAll('.at-panel').forEach(p => p.classList.remove('at-panel-active'));
                tab.classList.add('at-tab-active');
                const panel = menu.querySelector(`#at-panel-${tab.dataset.tab}`);
                if (panel) panel.classList.add('at-panel-active');
            });
        });

        // Role buttons
        menu.querySelectorAll('.at-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const roleObj = ROLES.find(r => r.id === btn.dataset.role);
                if (roleObj) {
                    closeMenu();
                    switchRole(roleObj);
                }
            });
        });

        // Page jump buttons
        menu.querySelectorAll('.at-page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPath = btn.dataset.path;
                if (targetPath) {
                    closeMenu();
                    window.location.href = targetPath;
                }
            });
        });

        backdrop.addEventListener('click', closeMenu);
        menu.querySelector('#at-close-btn').addEventListener('click', closeMenu);
        menu.querySelector('#at-home-btn').addEventListener('click', () => {
            window.location.href = '/';
        });

        window.addEventListener('resize', () => {
            const clampedX = Math.min(Math.max(orb.offsetLeft, margin), vw() - orbSize - margin);
            const clampedY = Math.min(Math.max(orb.offsetTop, margin), vh() - orbSize - margin);
            orb.style.left = `${clampedX}px`;
            orb.style.top = `${clampedY}px`;
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('at-open')) {
                closeMenu();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
