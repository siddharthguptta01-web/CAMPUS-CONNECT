/* ==========================================================================
   CampusSphere — Unified Student Community & Campus Collaboration Platform
   Modules:
     1. Society & Clubs Discovery Hub
     2. Peer Skill-Barter (Rule-Based Mutual Matching)
     3. Micro-Communities / Study Squads
     4. Campus Pulse (Reporting, Upvoting & Status Timeline)
   ========================================================================== */
(function () {
  const Data = window.CampusSphereData;

  let state = Data.loadState();
  let currentScreen = state.isAuthenticated ? (state.role === 'admin' ? 'admin' : 'home') : 'login';

  // Ephemeral UI state (kept separate from persistent domain data)
  const ui = {
    societySearch: '',
    societyCategory: 'All',
    selectedSocietyId: null,

    skillSearch: '',
    skillCategory: 'All',
    mutualOnly: false,
    skillsTab: 'discover', // 'discover' | 'requests'
    selectedStudentId: null,
    requestTargetId: null,

    communitySearch: '',
    communityCategory: 'All',
    selectedCommunityId: null,

    pulseSearch: '',
    pulseFilter: 'All',
    selectedReportId: null,
    draftPhotoDataUrl: null,

    adminStatusFilter: 'All'
  };

  const viewport = document.getElementById('screenViewport');
  const bottomNav = document.getElementById('bottomNav');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalSheet = document.getElementById('modalSheet');
  const toastContainer = document.getElementById('toastContainer');
  const appStage = document.getElementById('appStage');
  const toggleFrameBtn = document.getElementById('toggleFrameBtn');
  const quickAdminBtn = document.getElementById('quickAdminBtn');

  /* ------------------------------------------------------------------------
     Crisp Inline SVG Icon Library
     ------------------------------------------------------------------------ */
  const ICONS = {
    logo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
    home: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    compass: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>',
    repeat: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    users: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    pulse: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    user: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    bell: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    back: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    bookmark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFill: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    thumbUp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
    camera: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || ICONS.logo;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function persist() {
    Data.saveState(state);
  }

  function unreadNotifCount() {
    return state.notifications.filter(n => !n.read).length;
  }

  function showToast(msg, isError) {
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.innerHTML = `<span style="color:${isError ? '#FCA5A5' : 'var(--teal)'};display:flex;">${icon('check')}</span><span>${esc(msg)}</span>`;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  function openModal(html, onBind) {
    modalSheet.innerHTML = html;
    modalBackdrop.classList.remove('hidden');
    if (typeof onBind === 'function') onBind(modalSheet);
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
    modalSheet.innerHTML = '';
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function statusBadgeClass(status) {
    if (status === 'Submitted') return 'badge-submitted';
    if (status === 'Under Review' || status === 'Pending') return 'badge-review';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-resolved';
  }

  function categoryBadgeClass(cat) {
    if (['Technical', 'Coding Practice', 'Competitive Programming'].includes(cat)) return 'badge-navy';
    if (['Arts and Media', 'Design and Creativity', 'Literary'].includes(cat)) return 'badge-purple';
    if (['Social Service', 'Project Collaboration', 'Sports'].includes(cat)) return 'badge-resolved';
    return 'badge-review';
  }

  function resolveStudentName(id) {
    if (id === state.currentUser.id) return state.currentUser.name + ' (You)';
    const st = state.students.find(s => s.id === id);
    return st ? st.name : 'Campus Member';
  }

  /* ------------------------------------------------------------------------
     Navigation & Shell Chrome
     ------------------------------------------------------------------------ */
  function navigate(screen, opts) {
    if (opts) {
      if (opts.societyId) ui.selectedSocietyId = opts.societyId;
      if (opts.studentId) ui.selectedStudentId = opts.studentId;
      if (opts.requestTargetId) ui.requestTargetId = opts.requestTargetId;
      if (opts.communityId) ui.selectedCommunityId = opts.communityId;
      if (opts.reportId) ui.selectedReportId = opts.reportId;
      if (opts.skillsTab) ui.skillsTab = opts.skillsTab;
    }
    currentScreen = screen;
    render();
    viewport.scrollTop = 0;
  }

  function syncBottomNav() {
    const authScreens = ['login', 'register'];
    const shouldShow = state.isAuthenticated && !authScreens.includes(currentScreen);
    bottomNav.classList.toggle('hidden', !shouldShow);

    bottomNav.querySelectorAll('.nav-icon').forEach(el => {
      if (!el.innerHTML) el.innerHTML = icon(el.dataset.icon);
    });

    const tabMap = {
      home: 'home',
      notifications: 'home',
      societies: 'societies',
      'society-detail': 'societies',
      skills: 'skills',
      'student-profile': 'skills',
      'learning-request': 'skills',
      communities: 'communities',
      'community-detail': 'communities',
      'create-community': 'communities',
      pulse: 'pulse',
      'report-issue': 'pulse',
      'pulse-detail': 'pulse',
      profile: 'profile',
      admin: 'profile'
    };

    const activeTab = tabMap[currentScreen] || 'home';
    bottomNav.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
  }

  bottomNav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (tab === 'skills') ui.skillsTab = 'discover';
      navigate(tab);
    });
  });

  function applyDesktopFramePref() {
    if (state.uiPrefs.phoneFrame) {
      appStage.classList.add('phone-framed');
      appStage.classList.remove('full-width');
      toggleFrameBtn.textContent = 'Phone Frame: On';
    } else {
      appStage.classList.remove('phone-framed');
      appStage.classList.add('full-width');
      toggleFrameBtn.textContent = 'Phone Frame: Off';
    }
  }

  toggleFrameBtn.addEventListener('click', () => {
    state.uiPrefs.phoneFrame = !state.uiPrefs.phoneFrame;
    persist();
    applyDesktopFramePref();
  });

  quickAdminBtn.addEventListener('click', () => {
    state.isAuthenticated = true;
    state.role = 'admin';
    persist();
    navigate('admin');
    showToast('Switched to Staff Admin View (Demo)');
  });

  function topBarHtml({ title, subtitle, backTo, rightHtml }) {
    return `
      <header class="app-topbar">
        <div class="topbar-left">
          ${backTo ? `<button type="button" class="icon-btn" data-nav="${backTo}" aria-label="Back">${icon('back')}</button>` : ''}
          <div class="topbar-title-group">
            <h1 class="topbar-title">${esc(title)}</h1>
            ${subtitle ? `<p class="topbar-sub">${esc(subtitle)}</p>` : ''}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${rightHtml || ''}
        </div>
      </header>
    `;
  }

  /* ------------------------------------------------------------------------
     Screen Render Dispatcher
     ------------------------------------------------------------------------ */
  function render() {
    syncBottomNav();
    const screens = {
      login: renderLoginScreen,
      register: renderRegisterScreen,
      home: renderHomeScreen,
      societies: renderSocietiesScreen,
      'society-detail': renderSocietyDetailScreen,
      skills: renderSkillsScreen,
      'student-profile': renderStudentProfileScreen,
      'learning-request': renderLearningRequestScreen,
      communities: renderCommunitiesScreen,
      'community-detail': renderCommunityDetailScreen,
      'create-community': renderCreateCommunityScreen,
      pulse: renderPulseScreen,
      'report-issue': renderReportIssueScreen,
      'pulse-detail': renderPulseDetailScreen,
      notifications: renderNotificationsScreen,
      profile: renderProfileScreen,
      admin: renderAdminScreen
    };

    const fn = screens[currentScreen] || renderHomeScreen;
    viewport.innerHTML = fn();
    bindCommonNav(viewport);
    bindScreenEvents();
  }

  function bindCommonNav(root) {
    root.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });
  }

  /* ------------------------------------------------------------------------
     1. AUTH: Login & Registration Screens
     ------------------------------------------------------------------------ */
  function renderLoginScreen() {
    return `
      <div class="auth-screen">
        <div class="auth-hero">
          <div class="auth-logo-wrap">
            <img src="./assets/logo.png" alt="CampusSphere Logo" class="auth-logo-img" />
          </div>
          <p>Unified Student Community &amp; Campus Collaboration</p>
        </div>

        <div class="auth-card">
          <div class="alert-banner alert-info" style="margin-bottom:12px;">
            <strong>Local Prototype Mode:</strong> Client-side demo authentication persisted in <code>localStorage</code>. Not connected to a college SSO server.
          </div>

          <h2 style="margin:0 0 4px;font-size:17px;color:var(--navy);">Sign In</h2>
          <p style="margin:0 0 12px;font-size:12px;color:var(--text-muted);">Access societies, skill-barter partners, study squads, and Campus Pulse.</p>

          <form id="loginForm">
            <div class="form-group">
              <label class="form-label">College Email or Roll Number</label>
              <input class="form-control" id="loginEmail" type="text" value="${esc(state.currentUser.email)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input class="form-control" id="loginPassword" type="password" value="demo-pass" required />
            </div>
            <button type="submit" class="btn btn-primary btn-block">Sign In to CampusSphere</button>
          </form>

          <div style="text-align:center;margin:13px 0 6px;font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;">
            Quick Demo Access
          </div>
          <div class="demo-login-grid">
            <button type="button" id="demoStudentBtn" class="btn btn-secondary btn-sm">Demo as Student</button>
            <button type="button" id="demoAdminBtn" class="btn btn-outline btn-sm">Demo as Staff Admin</button>
          </div>

          <div style="text-align:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--border);font-size:13px;color:var(--text-muted);">
            New student on campus?
            <button type="button" data-nav="register" style="color:var(--teal-dark);font-weight:800;font-size:13px;">Create Profile</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderRegisterScreen() {
    return `
      <div class="auth-screen" style="padding-top:16px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;color:#fff;">
          <button type="button" data-nav="login" class="icon-btn" style="background:rgba(255,255,255,0.16);color:#fff;">${icon('back')}</button>
          <div>
            <h2 style="margin:0;font-size:18px;">Create Student Profile</h2>
            <p style="margin:0;font-size:12px;opacity:0.88;">Join CampusSphere (Local Demo)</p>
          </div>
        </div>

        <div class="auth-card">
          <form id="registerForm">
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input class="form-control" id="regName" required minlength="2" maxlength="60" placeholder="e.g. Priya Deshmukh" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label">Department</label>
                <select class="form-control" id="regDept">
                  <option>Computer Science (CSE)</option>
                  <option>AI &amp; Data Science</option>
                  <option>Electronics (ECE)</option>
                  <option>Mechanical (ME)</option>
                  <option>Civil Engineering (CE)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Year</label>
                <select class="form-control" id="regYear">
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:10px;">
              <div class="form-group">
                <label class="form-label">College Email *</label>
                <input class="form-control" id="regEmail" type="email" required placeholder="priya@campus.edu" />
              </div>
              <div class="form-group">
                <label class="form-label">Roll Number *</label>
                <input class="form-control" id="regRoll" required minlength="3" placeholder="25BCS1088" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Skill I Can Teach</label>
              <select class="form-control" id="regTeach">
                ${Data.SKILL_CATEGORIES.map(s => `<option>${esc(s)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Skill I Want to Learn</label>
              <select class="form-control" id="regLearn">
                ${Data.SKILL_CATEGORIES.slice().reverse().map(s => `<option>${esc(s)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Preferred Learning Mode</label>
              <select class="form-control" id="regPref">
                <option value="Both">Both (Online &amp; In-Person)</option>
                <option value="In-Person">In-Person on Campus</option>
                <option value="Online">Online Video Call</option>
              </select>
            </div>
            <button type="submit" class="btn btn-secondary btn-block">Complete Registration</button>
          </form>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     2. HOME DASHBOARD (4 Core Pillars + Collaboration Discovery Surface)
     ------------------------------------------------------------------------ */
  function renderHomeScreen() {
    const u = state.currentUser;
    const firstName = u.name.split(' ')[0] || 'Student';
    const unread = unreadNotifCount();

    const recSocieties = state.societies.slice(0, 3);
    const matches = Data.getMatchedPeers(state).filter(m => m.matchType === 'mutual' || m.matchType === 'teaches_you').slice(0, 2);
    const activeSquads = state.communities.slice(0, 2);
    const recentReports = state.reports.slice(0, 2);

    const upcomingEvents = [];
    state.societies.forEach(s => {
      (s.events || []).forEach(ev => upcomingEvents.push({ societyId: s.id, societyName: s.name, ...ev }));
    });

    const mySquadCount = state.communities.filter(c => c.memberIds.includes(u.id)).length;
    const mySocCount = state.societyRequests.filter(r => r.studentId === u.id && r.status === 'Approved').length;

    return `
      <header class="app-topbar">
        <div class="topbar-left">
          <div class="brand-mark">
            <img src="./assets/logo.png" alt="CampusSphere" class="brand-logo-img" />
            <div>
              <div class="brand-name">Campus<span>Sphere</span></div>
              <div style="font-size:11px;color:var(--text-muted);font-weight:600;">Campus Collaboration Hub</div>
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="icon-btn" data-nav="notifications" aria-label="Notifications">
            ${icon('bell')}
            ${unread > 0 ? `<span class="notif-badge">${unread}</span>` : ''}
          </button>
          <button type="button" class="avatar avatar-sm" data-nav="profile" style="background:${esc(u.avatarColor)};" title="Profile">
            ${esc(u.initials)}
          </button>
        </div>
      </header>

      <div class="screen-pad">
        <!-- Personalized Welcome & Profile Summary -->
        <div class="welcome-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
            <div>
              <div style="font-size:11px;opacity:0.85;font-weight:600;">${esc(u.department)} · ${esc(u.year)}</div>
              <h2 style="margin:2px 0 4px;font-size:19px;font-weight:800;">Welcome, ${esc(firstName)}</h2>
              <div style="font-size:12px;opacity:0.9;">
                ${mySocCount} societies joined · ${mySquadCount} study squads · ${(u.teaches || []).length} skills shared
              </div>
            </div>
            <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;" data-nav="profile">Profile</button>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions-row" style="margin-bottom:14px;">
          <button type="button" class="chip" data-nav="societies" style="white-space:nowrap;">${icon('compass')} Explore Societies</button>
          <button type="button" class="chip" data-nav="skills" style="white-space:nowrap;">${icon('repeat')} Skill Matches</button>
          <button type="button" class="chip" data-nav="create-community" style="white-space:nowrap;">${icon('plus')} New Study Squad</button>
          <button type="button" class="chip" data-nav="report-issue" style="white-space:nowrap;">${icon('pulse')} Report to Pulse</button>
        </div>

        <!-- Four Core Modules Entry Grid -->
        <div class="module-grid-4">
          <button type="button" class="module-tile" data-nav="societies">
            <span class="module-icon-pill" style="background:var(--navy-soft);color:var(--navy);">${icon('compass')}</span>
            <div>
              <div style="font-size:13.5px;font-weight:800;color:var(--navy);">Societies Hub</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${state.societies.length} campus clubs</div>
            </div>
          </button>

          <button type="button" class="module-tile" data-nav="skills">
            <span class="module-icon-pill" style="background:var(--teal-soft);color:var(--teal-dark);">${icon('repeat')}</span>
            <div>
              <div style="font-size:13.5px;font-weight:800;color:var(--navy);">Skill-Barter</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${matches.length} peer matches</div>
            </div>
          </button>

          <button type="button" class="module-tile" data-nav="communities">
            <span class="module-icon-pill" style="background:var(--purple-soft);color:var(--purple);">${icon('users')}</span>
            <div>
              <div style="font-size:13.5px;font-weight:800;color:var(--navy);">Study Squads</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${state.communities.length} active groups</div>
            </div>
          </button>

          <button type="button" class="module-tile" data-nav="pulse">
            <span class="module-icon-pill" style="background:var(--amber-soft);color:var(--amber);">${icon('pulse')}</span>
            <div>
              <div style="font-size:13.5px;font-weight:800;color:var(--navy);">Campus Pulse</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${state.reports.length} campus reports</div>
            </div>
          </button>
        </div>

        <!-- Suggested Skill Matches -->
        <div class="section-header">
          <h3 class="section-title">Suggested Skill-Barter Matches</h3>
          <button type="button" class="section-link" data-nav="skills">See All</button>
        </div>
        ${matches.length === 0 ? `
          <div class="card"><div style="font-size:12.5px;color:var(--text-muted);">Update your Teach &amp; Learn skills in Profile to discover peer matches.</div></div>
        ` : matches.map(m => `
          <div class="card card-interactive" data-open-student="${esc(m.student.id)}">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <span class="avatar avatar-sm" style="background:${esc(m.student.avatarColor)};">${esc(m.student.initials)}</span>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(m.student.name)}</div>
                <div style="font-size:11.5px;color:var(--text-muted);">${esc(m.student.department)} · ${esc(m.student.learningPreference)}</div>
              </div>
              <span class="badge ${m.matchType === 'mutual' ? 'badge-resolved' : 'badge-navy'}">${m.matchType === 'mutual' ? 'Mutual Match' : 'Skill Match'}</span>
            </div>
            <div style="font-size:12px;color:var(--text-muted);">${esc(m.explanation)}</div>
          </div>
        `).join('')}

        <!-- Recommended Societies -->
        <div class="section-header">
          <h3 class="section-title">Recommended Societies</h3>
          <button type="button" class="section-link" data-nav="societies">Directory</button>
        </div>
        <div class="h-scroll">
          ${recSocieties.map(soc => `
            <div class="card card-interactive" style="min-width:210px;max-width:210px;margin-top:0;" data-open-society="${esc(soc.id)}">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <span class="avatar avatar-sm" style="background:${esc(soc.accentColor)};">${esc(soc.logoCode)}</span>
                <span class="badge ${categoryBadgeClass(soc.category)}" style="font-size:10px;">${esc(soc.category)}</span>
              </div>
              <div style="font-size:13.5px;font-weight:700;color:var(--navy);margin-bottom:3px;">${esc(soc.name)}</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${soc.memberCount} members · Demo Org</div>
            </div>
          `).join('')}
        </div>

        <!-- Active Study Squads -->
        <div class="section-header">
          <h3 class="section-title">Active Study Squads</h3>
          <button type="button" class="section-link" data-nav="communities">Explore</button>
        </div>
        ${activeSquads.map(c => `
          <div class="card card-interactive" data-open-community="${esc(c.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span class="badge ${categoryBadgeClass(c.category)}">${esc(c.category)}</span>
              <span style="font-size:11px;font-weight:700;color:var(--text-muted);">${c.memberIds.length}/${c.maxMembers} members</span>
            </div>
            <div style="font-size:14px;font-weight:700;color:var(--navy);">${esc(c.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${esc(c.description)}</div>
          </div>
        `).join('')}

        <!-- Upcoming Campus Events -->
        <div class="section-header">
          <h3 class="section-title">Upcoming Campus Events</h3>
          <button type="button" class="section-link" data-nav="societies">Events</button>
        </div>
        <div class="card" style="padding:12px;">
          ${upcomingEvents.slice(0, 3).map((ev, idx) => `
            <div style="display:flex;align-items:flex-start;gap:10px;padding:7px 0;cursor:pointer;${idx < 2 ? 'border-bottom:1px solid var(--bg-secondary);' : ''}" data-open-society="${esc(ev.societyId)}">
              <span style="width:28px;height:28px;border-radius:8px;background:var(--navy-soft);color:var(--navy);display:flex;align-items:center;justify-content:center;flex-shrink:0;">${icon('calendar')}</span>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:700;color:var(--navy);">${esc(ev.title)}</div>
                <div style="font-size:11.5px;color:var(--text-muted);">${esc(ev.date)} · ${esc(ev.location)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Recent Campus Pulse Updates -->
        <div class="section-header">
          <h3 class="section-title">Recent Campus Pulse Updates</h3>
          <button type="button" class="section-link" data-nav="pulse">All Reports</button>
        </div>
        ${recentReports.map(rep => `
          <div class="card card-interactive" data-open-report="${esc(rep.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span class="complaint-id">${esc(rep.id)}</span>
              <span class="badge ${statusBadgeClass(rep.status)}">${esc(rep.status)}</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(rep.title)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;display:flex;justify-content:space-between;">
              <span>${esc(rep.location)}</span>
              <span>${Data.getReportVoteCount(state, rep.id)} upvotes</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     3. MODULE 1: Society & Clubs Discovery Hub
     ------------------------------------------------------------------------ */
  function renderSocietiesScreen() {
    const q = ui.societySearch.trim().toLowerCase();
    const cats = ['All', 'Saved', ...Data.SOCIETY_CATEGORIES];

    const filtered = state.societies.filter(s => {
      const catOk =
        ui.societyCategory === 'All' ? true :
        ui.societyCategory === 'Saved' ? state.savedSocietyIds.includes(s.id) :
        s.category === ui.societyCategory;
      const qOk = !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.activities.some(a => a.toLowerCase().includes(q));
      return catOk && qOk;
    });

    return `
      ${topBarHtml({ title: 'Society & Clubs Hub', subtitle: 'Discover campus organizations & events' })}
      <div class="screen-pad">
        <div class="alert-banner alert-info">
          <strong>Demonstration Directory:</strong> Listed clubs and events are sample campus organizations for exploration.
        </div>

        <div class="search-box">
          <span class="search-box-icon">${icon('search')}</span>
          <input type="text" id="societySearchInput" value="${esc(ui.societySearch)}" placeholder="Search societies, workshops, or interests..." />
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${cats.map(cat => `
            <button type="button" class="chip ${ui.societyCategory === cat ? 'active' : ''}" data-soccat="${esc(cat)}" style="white-space:nowrap;">
              ${esc(cat)}${cat === 'Saved' ? ` (${state.savedSocietyIds.length})` : ''}
            </button>
          `).join('')}
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div style="font-weight:700;color:var(--navy);">No societies found</div>
            <div style="font-size:12px;color:var(--text-muted);margin:4px 0 10px;">Try clearing your search or switching categories.</div>
            <button type="button" class="btn btn-outline btn-sm" id="resetSocFilterBtn">Show All Societies</button>
          </div>
        ` : filtered.map(soc => {
          const isSaved = state.savedSocietyIds.includes(soc.id);
          const mStatus = Data.getSocietyMembershipStatus(state, soc.id);
          return `
            <div class="card">
              <div style="display:flex;align-items:flex-start;gap:11px;margin-bottom:8px;">
                <span class="avatar" style="background:${esc(soc.accentColor)};">${esc(soc.logoCode)}</span>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <span class="badge ${categoryBadgeClass(soc.category)}">${esc(soc.category)}</span>
                    <button type="button" class="icon-btn" style="width:30px;height:30px;" data-toggle-save-soc="${esc(soc.id)}" aria-label="Bookmark Society">
                      ${icon(isSaved ? 'bookmarkFill' : 'bookmark')}
                    </button>
                  </div>
                  <h3 style="margin:4px 0 2px;font-size:15px;color:var(--navy);">${esc(soc.name)}</h3>
                  <div style="font-size:11.5px;color:var(--text-muted);">
                    Coordinator: ${esc(soc.coordinator.name)} · ${soc.memberCount} members
                  </div>
                </div>
              </div>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(soc.description)}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid var(--bg-secondary);">
                <div style="display:flex;gap:5px;align-items:center;">
                  ${soc.isDemo ? '<span class="badge badge-demo">Demo Org</span>' : ''}
                  ${mStatus !== 'None' ? `<span class="badge ${mStatus === 'Approved' ? 'badge-resolved' : 'badge-review'}">${esc(mStatus)}</span>` : ''}
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-open-society="${esc(soc.id)}">View Details</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderSocietyDetailScreen() {
    const soc = state.societies.find(s => s.id === ui.selectedSocietyId) || state.societies[0];
    if (!soc) return '';
    const isSaved = state.savedSocietyIds.includes(soc.id);
    const mStatus = Data.getSocietyMembershipStatus(state, soc.id);

    return `
      ${topBarHtml({
        title: soc.name,
        subtitle: soc.category + ' · Demo Organization',
        backTo: 'societies',
        rightHtml: `
          <button type="button" class="icon-btn" data-toggle-save-soc="${esc(soc.id)}" aria-label="Bookmark">
            ${icon(isSaved ? 'bookmarkFill' : 'bookmark')}
          </button>
        `
      })}
      <div class="screen-pad">
        <div class="card">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
            <span class="avatar avatar-lg" style="background:${esc(soc.accentColor)};">${esc(soc.logoCode)}</span>
            <div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="badge ${categoryBadgeClass(soc.category)}">${esc(soc.category)}</span>
                <span class="badge badge-demo">Demo Organization</span>
              </div>
              <div style="font-size:13px;font-weight:700;color:var(--navy);">${soc.memberCount} Student Members</div>
            </div>
          </div>
          <p style="margin:0 0 12px;font-size:13px;color:var(--text);">${esc(soc.description)}</p>

          <div style="background:var(--bg-secondary);padding:10px 12px;border-radius:10px;font-size:12.5px;">
            <div style="font-weight:700;color:var(--navy);margin-bottom:2px;">Student Coordinator</div>
            <div>${esc(soc.coordinator.name)} (${esc(soc.coordinator.role)})</div>
            <div style="color:var(--text-muted);font-size:12px;">${esc(soc.coordinator.email)}</div>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin:0 0 8px;">Core Activities</h3>
          <div class="chip-row">
            ${soc.activities.map(a => `<span class="chip chip-skill-learn">${esc(a)}</span>`).join('')}
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin:0 0 8px;">Upcoming Events &amp; Announcements</h3>
          ${soc.events.length === 0 ? `<div style="font-size:12.5px;color:var(--text-muted);">No upcoming events scheduled.</div>` : soc.events.map(ev => `
            <div style="padding:8px 0;border-bottom:1px solid var(--bg-secondary);">
              <div style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(ev.title)}</div>
              <div style="font-size:12px;color:var(--teal-dark);font-weight:600;">${esc(ev.date)} · ${esc(ev.location)}</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${esc(ev.summary)}</div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <h3 class="section-title" style="margin:0 0 8px;">Membership Status</h3>
          ${mStatus === 'Approved' ? `
            <div class="badge badge-resolved" style="margin-bottom:6px;">Active Member (Approved)</div>
            <div style="font-size:12.5px;color:var(--text-muted);">You are enrolled in ${esc(soc.name)} and will receive event updates.</div>
          ` : mStatus === 'Pending' ? `
            <div class="badge badge-review" style="margin-bottom:8px;">Membership Request Pending</div>
            <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-muted);">Your request is waiting for coordinator review in this local demo.</p>
            <button type="button" class="btn btn-outline btn-sm btn-block" id="simSocApproveBtn" data-soc-id="${esc(soc.id)}">
              Simulate Coordinator Approval (Demo)
            </button>
          ` : `
            <form id="socJoinForm" data-soc-id="${esc(soc.id)}">
              <div class="form-group">
                <label class="form-label">Why would you like to join? *</label>
                <textarea class="form-control" id="socJoinNote" required minlength="5" maxlength="240" placeholder="Share your interest, year, or what you'd like to contribute..."></textarea>
              </div>
              <button type="submit" class="btn btn-secondary btn-block">Request to Join Society</button>
            </form>
          `}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     4. MODULE 2: Peer Skill-Barter
     ------------------------------------------------------------------------ */
  function renderSkillsScreen() {
    const u = state.currentUser;
    const q = ui.skillSearch.trim().toLowerCase();
    const matchedPeers = Data.getMatchedPeers(state);

    const filtered = matchedPeers.filter(m => {
      const st = m.student;
      const mutualOk = !ui.mutualOnly || m.matchType === 'mutual';
      const catOk = ui.skillCategory === 'All' ||
        (st.teaches || []).includes(ui.skillCategory) ||
        (st.wants || []).includes(ui.skillCategory);
      const qOk = !q ||
        st.name.toLowerCase().includes(q) ||
        st.department.toLowerCase().includes(q) ||
        (st.teaches || []).some(t => t.toLowerCase().includes(q)) ||
        (st.wants || []).some(w => w.toLowerCase().includes(q));
      return mutualOk && catOk && qOk;
    });

    const incomingPending = state.skillRequests.filter(r => r.toId === u.id && r.status === 'Pending').length;

    return `
      ${topBarHtml({
        title: 'Peer Skill-Barter',
        subtitle: 'Teach ↔ Learn with transparent matching',
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" id="editMySkillsBtn">My Skills</button>`
      })}
      <div class="screen-pad">
        <div class="seg-tabs">
          <button type="button" class="seg-tab ${ui.skillsTab === 'discover' ? 'active' : ''}" data-stab="discover">Discover &amp; Matches</button>
          <button type="button" class="seg-tab ${ui.skillsTab === 'requests' ? 'active' : ''}" data-stab="requests">
            Requests ${incomingPending > 0 ? `(${incomingPending})` : ''}
          </button>
        </div>

        ${ui.skillsTab === 'requests' ? renderSkillRequestsSubView() : `
          <div class="card" style="padding:12px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:12px;font-weight:700;color:var(--navy);">Your Barter Profile</span>
              <span class="badge badge-navy">${esc(u.learningPreference)}</span>
            </div>
            <div style="font-size:11px;font-weight:700;color:var(--teal-dark);margin-bottom:4px;">Skills I Can Teach:</div>
            <div class="chip-row" style="margin-bottom:8px;">
              ${(u.teaches || []).map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
            </div>
            <div style="font-size:11px;font-weight:700;color:var(--navy);margin-bottom:4px;">Skills I Want to Learn:</div>
            <div class="chip-row">
              ${(u.wants || []).map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
            </div>
          </div>

          <div class="search-box">
            <span class="search-box-icon">${icon('search')}</span>
            <input type="text" id="skillSearchInput" value="${esc(ui.skillSearch)}" placeholder="Search Web Development, Graphic Design, or peer..." />
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--navy);cursor:pointer;">
              <input type="checkbox" id="mutualOnlyToggle" ${ui.mutualOnly ? 'checked' : ''} />
              Mutual Barter Matches Only
            </label>
            <span style="font-size:11px;color:var(--text-muted);">Rule-based match engine</span>
          </div>

          <div class="h-scroll" style="margin-bottom:12px;">
            <button type="button" class="chip ${ui.skillCategory === 'All' ? 'active' : ''}" data-scat="All" style="white-space:nowrap;">All Skills</button>
            ${Data.SKILL_CATEGORIES.map(cat => `
              <button type="button" class="chip ${ui.skillCategory === cat ? 'active' : ''}" data-scat="${esc(cat)}" style="white-space:nowrap;">
                ${esc(cat)}
              </button>
            `).join('')}
          </div>

          ${filtered.length === 0 ? `
            <div class="empty-state">
              <div style="font-weight:700;color:var(--navy);">No matching peers found</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Try turning off "Mutual Only" or clearing your search filter.</div>
            </div>
          ` : filtered.map(m => {
            const st = m.student;
            const badgeText = m.matchType === 'mutual' ? 'Mutual Barter Match' : (m.matchType === 'teaches_you' ? 'Teaches What You Want' : (m.matchType === 'wants_yours' ? 'Wants What You Teach' : 'Peer Profile'));
            const badgeCls = m.matchType === 'mutual' ? 'badge-resolved' : (m.matchType === 'teaches_you' ? 'badge-navy' : 'badge-submitted');
            return `
              <div class="card">
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                  <span class="avatar" style="background:${esc(st.avatarColor)};">${esc(st.initials)}</span>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:14.5px;font-weight:700;color:var(--navy);">${esc(st.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted);">${esc(st.department)} · ${esc(st.year)} · Prefers ${esc(st.learningPreference)}</div>
                  </div>
                  <span class="badge ${badgeCls}">${badgeText}</span>
                </div>

                <div class="match-explain-box">${esc(m.explanation)}</div>

                <div style="font-size:11px;font-weight:700;color:var(--teal-dark);margin-bottom:3px;">Can Teach:</div>
                <div class="chip-row" style="margin-bottom:7px;">
                  ${(st.teaches || []).map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
                </div>
                <div style="font-size:11px;font-weight:700;color:var(--navy);margin-bottom:3px;">Wants to Learn:</div>
                <div class="chip-row" style="margin-bottom:10px;">
                  ${(st.wants || []).map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
                </div>

                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline btn-sm" style="flex:1;" data-open-student="${esc(st.id)}">View Profile</button>
                  <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-request-student="${esc(st.id)}">Request Barter</button>
                </div>
              </div>
            `;
          }).join('')}
        `}
      </div>
    `;
  }

  function renderSkillRequestsSubView() {
    const uid = state.currentUser.id;
    const incoming = state.skillRequests.filter(r => r.toId === uid);
    const outgoing = state.skillRequests.filter(r => r.fromId === uid);

    return `
      <div class="section-header" style="margin-top:2px;">
        <h3 class="section-title">Incoming Skill Requests (${incoming.length})</h3>
      </div>
      ${incoming.length === 0 ? `<div class="empty-state"><div style="font-size:12.5px;color:var(--text-muted);">No incoming skill requests yet.</div></div>` : incoming.map(r => `
        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span class="avatar avatar-sm" style="background:${esc(r.fromColor || '#173B59')};">${esc(r.fromInitials || 'ST')}</span>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;color:var(--navy);">${esc(r.fromName)}</div>
              <div style="font-size:11px;color:var(--text-muted);">${esc(r.fromDept || '')} · ${esc(r.createdAt)}</div>
            </div>
            <span class="badge ${r.status === 'Accepted' ? 'badge-resolved' : r.status === 'Declined' ? 'badge-review' : 'badge-navy'}">${esc(r.status)}</span>
          </div>
          <div style="font-size:12px;margin-bottom:4px;"><strong>Wants:</strong> ${esc(r.skillRequested)} ↔ <strong>Offers:</strong> ${esc(r.skillOffered)}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;">${esc(r.preference)} · ${esc(r.locationOrLink)} · ${esc(r.slot)}</div>
          <p style="margin:0 0 9px;font-size:12.5px;background:var(--bg-secondary);padding:8px 10px;border-radius:8px;">"${esc(r.note)}"</p>
          ${r.status === 'Pending' ? `
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-req-action="accept" data-req-id="${esc(r.id)}">Accept</button>
              <button type="button" class="btn btn-danger-soft btn-sm" style="flex:1;" data-req-action="decline" data-req-id="${esc(r.id)}">Decline</button>
            </div>
          ` : ''}
        </div>
      `).join('')}

      <div class="section-header">
        <h3 class="section-title">Sent Requests (${outgoing.length})</h3>
      </div>
      ${outgoing.length === 0 ? `<div class="empty-state"><div style="font-size:12.5px;color:var(--text-muted);">You haven't sent any skill requests yet.</div></div>` : outgoing.map(r => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <div style="font-size:14px;font-weight:700;color:var(--navy);">To: ${esc(r.toName)}</div>
            <span class="badge ${r.status === 'Accepted' ? 'badge-resolved' : r.status === 'Declined' ? 'badge-review' : 'badge-progress'}">${esc(r.status)}</span>
          </div>
          <div style="font-size:12px;margin-bottom:4px;"><strong>Learning:</strong> ${esc(r.skillRequested)} ↔ <strong>Offering:</strong> ${esc(r.skillOffered)}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">${esc(r.preference)} · ${esc(r.locationOrLink)} · ${esc(r.slot)}</div>
          ${r.status === 'Pending' ? `
            <button type="button" class="btn btn-outline btn-sm btn-block" data-sim-skill-reply="${esc(r.id)}">
              Simulate Peer Acceptance (Demo)
            </button>
          ` : ''}
        </div>
      `).join('')}
    `;
  }

  function renderStudentProfileScreen() {
    const st = state.students.find(s => s.id === ui.selectedStudentId) || state.students[1];
    const match = Data.evaluateSkillMatch(state.currentUser, st);

    return `
      ${topBarHtml({ title: 'Peer Profile', subtitle: st.department, backTo: 'skills' })}
      <div class="screen-pad">
        <div class="card" style="text-align:center;padding:18px 14px;">
          <div class="avatar avatar-lg" style="margin:0 auto 10px;background:${esc(st.avatarColor)};">${esc(st.initials)}</div>
          <h2 style="margin:0 0 4px;font-size:19px;color:var(--navy);">${esc(st.name)}</h2>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">${esc(st.department)} · ${esc(st.year)}</div>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge badge-navy">Prefers ${esc(st.learningPreference)}</span>
            <span class="badge badge-resolved">${st.sessionsCompleted} exchanges</span>
          </div>
          <p style="margin:0;font-size:13px;color:var(--text);">${esc(st.bio)}</p>
        </div>

        ${match ? `<div class="match-explain-box" style="margin-top:10px;"><strong>Match Evaluation:</strong> ${esc(match.explanation)}</div>` : ''}

        <div class="card">
          <div style="font-size:12px;font-weight:700;color:var(--teal-dark);margin-bottom:6px;">Can Teach</div>
          <div class="chip-row" style="margin-bottom:12px;">
            ${(st.teaches || []).map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
          </div>
          <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:6px;">Wants to Learn</div>
          <div class="chip-row">
            ${(st.wants || []).map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
          </div>
        </div>

        <button type="button" class="btn btn-secondary btn-block" style="margin-top:12px;" data-request-student="${esc(st.id)}">
          Send Skill-Barter Request
        </button>
      </div>
    `;
  }

  function renderLearningRequestScreen() {
    const target = state.students.find(s => s.id === ui.requestTargetId) || state.students[1];
    const u = state.currentUser;

    return `
      ${topBarHtml({ title: 'Skill-Barter Request', subtitle: 'With ' + target.name, backTo: 'skills' })}
      <div class="screen-pad">
        <div class="card" style="display:flex;align-items:center;gap:11px;margin-bottom:12px;">
          <span class="avatar" style="background:${esc(target.avatarColor)};">${esc(target.initials)}</span>
          <div>
            <div style="font-size:14.5px;font-weight:700;color:var(--navy);">${esc(target.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">${esc(target.department)} · Prefers ${esc(target.learningPreference)}</div>
          </div>
        </div>

        <div class="card">
          <form id="learningRequestForm">
            <div class="form-group">
              <label class="form-label">Skill You Want to Learn *</label>
              <select class="form-control" id="reqSkillWant">
                ${(target.teaches || []).map(s => `<option>${esc(s)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Skill You Offer in Barter *</label>
              <select class="form-control" id="reqSkillOffer">
                ${(u.teaches || []).map(s => `<option>${esc(s)}</option>`).join('')}
                <option>Coursework Notes / Study Support</option>
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label">Learning Mode</label>
                <select class="form-control" id="reqPref">
                  <option value="In-Person">In-Person</option>
                  <option value="Online">Online</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Campus Spot / Link</label>
                <input class="form-control" id="reqSpot" value="Central Library Pod" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Preferred Day &amp; Time *</label>
              <input class="form-control" id="reqSlot" value="Tomorrow, 4:00 PM" required minlength="3" maxlength="60" />
            </div>
            <div class="form-group">
              <label class="form-label">Message *</label>
              <textarea class="form-control" id="reqNote" required minlength="5" maxlength="300">Hi ${esc(target.name.split(' ')[0])}! I'd like to learn ${esc((target.teaches || ['skills'])[0])} and can help you with ${esc((u.teaches || ['coding'])[0])} in exchange.</textarea>
            </div>
            <button type="submit" class="btn btn-secondary btn-block">Send Barter Request</button>
          </form>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     5. MODULE 3: Micro-Communities & Study Squads
     ------------------------------------------------------------------------ */
  function renderCommunitiesScreen() {
    const q = ui.communitySearch.trim().toLowerCase();
    const cats = ['All', 'My Squads', ...Data.COMMUNITY_CATEGORIES];

    const filtered = state.communities.filter(c => {
      const catOk =
        ui.communityCategory === 'All' ? true :
        ui.communityCategory === 'My Squads' ? c.memberIds.includes(state.currentUser.id) :
        c.category === ui.communityCategory;
      const qOk = !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      return catOk && qOk;
    });

    return `
      ${topBarHtml({
        title: 'Study Squads',
        subtitle: 'Micro-communities for focused collaboration',
        rightHtml: `<button type="button" class="btn btn-secondary btn-sm" data-nav="create-community">${icon('plus')} Create</button>`
      })}
      <div class="screen-pad">
        <div class="search-box">
          <span class="search-box-icon">${icon('search')}</span>
          <input type="text" id="communitySearchInput" value="${esc(ui.communitySearch)}" placeholder="Search exam prep, DSA, project teams..." />
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${cats.map(cat => `
            <button type="button" class="chip ${ui.communityCategory === cat ? 'active' : ''}" data-comcat="${esc(cat)}" style="white-space:nowrap;">
              ${esc(cat)}
            </button>
          `).join('')}
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div style="font-weight:700;color:var(--navy);">No study squads match that filter</div>
            <div style="font-size:12px;color:var(--text-muted);margin:4px 0 10px;">Start a new micro-community for your subject or project.</div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="create-community">Create Study Squad</button>
          </div>
        ` : filtered.map(c => {
          const access = Data.getCommunityAccessState(state, c.id);
          const pct = Math.min(100, Math.round((c.memberIds.length / c.maxMembers) * 100));
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <span class="badge ${categoryBadgeClass(c.category)}">${esc(c.category)}</span>
                <span class="badge ${c.visibility === 'Private' ? 'badge-review' : 'badge-resolved'}">
                  ${c.visibility === 'Private' ? icon('lock') : ''} ${esc(c.visibility)}
                </span>
              </div>
              <h3 style="margin:0 0 4px;font-size:15px;color:var(--navy);">${esc(c.name)}</h3>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(c.description)}</p>
              <div style="font-size:11.5px;color:var(--text-muted);display:flex;justify-content:space-between;">
                <span>Host: ${esc(c.creatorName)}</span>
                <span><strong>${c.memberIds.length}/${c.maxMembers}</strong> members</span>
              </div>
              <div class="capacity-bar"><div class="capacity-fill" style="width:${pct}%;"></div></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                <span class="badge ${access === 'member' ? 'badge-resolved' : access === 'pending' ? 'badge-review' : 'badge-submitted'}">
                  ${access === 'member' ? 'Joined' : access === 'pending' ? 'Request Pending' : 'Open'}
                </span>
                <button type="button" class="btn btn-primary btn-sm" data-open-community="${esc(c.id)}">Open Squad</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderCreateCommunityScreen() {
    return `
      ${topBarHtml({ title: 'Create Study Squad', subtitle: 'Form a focused student micro-community', backTo: 'communities' })}
      <div class="screen-pad">
        <div class="card">
          <form id="createCommunityForm">
            <div class="form-group">
              <label class="form-label">Squad Name *</label>
              <input class="form-control" id="comName" required minlength="4" maxlength="60" placeholder="e.g. Web Dev & React Beginners" />
            </div>
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-control" id="comCategory">
                ${Data.COMMUNITY_CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label">Visibility</label>
                <select class="form-control" id="comVisibility">
                  <option value="Public">Public (Instant Join)</option>
                  <option value="Private">Private (Request Access)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Max Capacity (2–100)</label>
                <input class="form-control" id="comMax" type="number" min="2" max="100" value="12" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Description &amp; Study Goals *</label>
              <textarea class="form-control" id="comDesc" required minlength="10" maxlength="260" placeholder="Describe meeting cadence, topics, and who should join..."></textarea>
            </div>
            <button type="submit" class="btn btn-secondary btn-block">Create Study Squad</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderCommunityDetailScreen() {
    const com = state.communities.find(c => c.id === ui.selectedCommunityId) || state.communities[0];
    if (!com) return '';
    const uid = state.currentUser.id;
    const access = Data.getCommunityAccessState(state, com.id);
    const isCreatorOrAdmin = com.creatorId === uid || state.role === 'admin';
    const pendingReqs = state.communityRequests.filter(r => r.communityId === com.id && r.status === 'Pending');
    const pct = Math.min(100, Math.round((com.memberIds.length / com.maxMembers) * 100));

    return `
      ${topBarHtml({ title: com.name, subtitle: `${com.category} · ${com.visibility}`, backTo: 'communities' })}
      <div class="screen-pad">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="badge ${categoryBadgeClass(com.category)}">${esc(com.category)}</span>
            <span class="badge ${com.visibility === 'Private' ? 'badge-review' : 'badge-resolved'}">${esc(com.visibility)}</span>
          </div>
          <p style="margin:0 0 10px;font-size:13px;color:var(--text);">${esc(com.description)}</p>
          <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;">
            <span>Created by ${esc(com.creatorName)}</span>
            <span><strong>${com.memberIds.length}/${com.maxMembers}</strong> members</span>
          </div>
          <div class="capacity-bar"><div class="capacity-fill" style="width:${pct}%;"></div></div>

          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            ${access === 'member' ? `
              <button type="button" class="btn btn-danger-soft btn-sm" id="leaveCommunityBtn" data-com-id="${esc(com.id)}">Leave Squad</button>
            ` : access === 'pending' ? `
              <span class="badge badge-review">Private Access Request Pending</span>
              <button type="button" class="btn btn-outline btn-sm" id="simComApproveSelfBtn" data-com-id="${esc(com.id)}">Simulate Host Approval (Demo)</button>
            ` : com.visibility === 'Public' ? `
              <button type="button" class="btn btn-secondary btn-block" id="joinPublicComBtn" data-com-id="${esc(com.id)}" ${com.memberIds.length >= com.maxMembers ? 'disabled' : ''}>
                ${com.memberIds.length >= com.maxMembers ? 'Squad Full' : 'Join Study Squad'}
              </button>
            ` : `
              <form id="privateComReqForm" data-com-id="${esc(com.id)}" style="width:100%;">
                <div class="form-group" style="margin-bottom:8px;">
                  <input class="form-control" id="privateComNote" required minlength="4" maxlength="200" placeholder="Add a short note for the squad host..." />
                </div>
                <button type="submit" class="btn btn-primary btn-block">Request Private Access</button>
              </form>
            `}
          </div>
        </div>

        <!-- Pending Membership Requests (Creator / Admin) -->
        ${isCreatorOrAdmin && pendingReqs.length > 0 ? `
          <div class="card">
            <h3 class="section-title" style="margin:0 0 8px;">Pending Membership Requests (${pendingReqs.length})</h3>
            ${pendingReqs.map(r => `
              <div style="padding:8px 0;border-bottom:1px solid var(--bg-secondary);">
                <div style="font-size:13px;font-weight:700;color:var(--navy);">${esc(r.studentName)}</div>
                <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">"${esc(r.note)}"</div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" data-creq-action="approve" data-creq-id="${esc(r.id)}">Approve</button>
                  <button type="button" class="btn btn-danger-soft btn-sm" data-creq-action="decline" data-creq-id="${esc(r.id)}">Decline</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Members List -->
        <div class="card">
          <h3 class="section-title" style="margin:0 0 8px;">Members (${com.memberIds.length})</h3>
          <div class="chip-row">
            ${com.memberIds.map(id => `<span class="chip">${esc(resolveStudentName(id))}</span>`).join('')}
          </div>
        </div>

        <!-- Announcements -->
        <div class="card">
          <h3 class="section-title" style="margin:0 0 8px;">Announcements</h3>
          ${com.announcements.length === 0 ? `<div style="font-size:12.5px;color:var(--text-muted);">No announcements yet.</div>` : com.announcements.map(a => `
            <div style="background:var(--navy-soft);padding:9px 11px;border-radius:9px;margin-bottom:7px;">
              <div style="font-size:12.5px;color:var(--navy);font-weight:600;">${esc(a.text)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(a.authorName)} · ${esc(a.time)}</div>
            </div>
          `).join('')}
          ${isCreatorOrAdmin && access === 'member' ? `
            <form id="comAnnForm" data-com-id="${esc(com.id)}" style="display:flex;gap:6px;margin-top:8px;">
              <input class="form-control" id="comAnnInput" placeholder="Post squad announcement..." required minlength="2" />
              <button type="submit" class="btn btn-primary btn-sm">Post</button>
            </form>
          ` : ''}
        </div>

        <!-- Local Discussion Feed -->
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 class="section-title" style="margin:0;">Squad Discussion Feed</h3>
            <span class="badge badge-demo">Local Feed</span>
          </div>
          ${access === 'member' ? `
            <form id="comMsgForm" data-com-id="${esc(com.id)}" style="display:flex;gap:6px;margin-bottom:10px;">
              <input class="form-control" id="comMsgInput" placeholder="Share a resource or message..." required minlength="2" />
              <button type="submit" class="btn btn-secondary btn-sm">Send</button>
            </form>
          ` : `<div class="alert-banner alert-info">Join this squad to post in the discussion feed.</div>`}

          ${com.discussions.length === 0 ? `<div style="font-size:12.5px;color:var(--text-muted);">No discussion messages yet. Start the conversation!</div>` : com.discussions.map(d => `
            <div style="padding:7px 0;border-bottom:1px solid var(--bg-secondary);">
              <div style="font-size:12px;font-weight:700;color:var(--navy);">${esc(d.authorName)} <span style="font-weight:500;color:var(--text-muted);">· ${esc(d.time)}</span></div>
              <div style="font-size:12.5px;color:var(--text);margin-top:2px;">${esc(d.text)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     6. MODULE 4: Campus Pulse (Issues, Upvotes & Timeline)
     ------------------------------------------------------------------------ */
  function renderPulseScreen() {
    const statuses = ['All', ...Data.PULSE_STATUSES, 'My Reports'];
    const q = ui.pulseSearch.trim().toLowerCase();

    const filtered = state.reports.filter(r => {
      const statusOk =
        ui.pulseFilter === 'All' ? true :
        ui.pulseFilter === 'My Reports' ? r.reporterId === state.currentUser.id :
        r.status === ui.pulseFilter;
      const qOk = !q ||
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      return statusOk && qOk;
    });

    return `
      ${topBarHtml({
        title: 'Campus Pulse',
        subtitle: 'Community-driven campus issue tracking',
        rightHtml: `<button type="button" class="btn btn-secondary btn-sm" data-nav="report-issue">${icon('plus')} Report</button>`
      })}
      <div class="screen-pad">
        <div class="alert-banner alert-info">
          <strong>Local Prototype:</strong> Reports and status updates are stored locally for campus demonstration and are not synced with external college authorities.
        </div>

        <div class="search-box">
          <span class="search-box-icon">${icon('search')}</span>
          <input type="text" id="pulseSearchInput" value="${esc(ui.pulseSearch)}" placeholder="Search by ID (CP-2026), location, or category..." />
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${statuses.map(st => `
            <button type="button" class="chip ${ui.pulseFilter === st ? 'active' : ''}" data-pfilter="${esc(st)}" style="white-space:nowrap;">
              ${esc(st)}
            </button>
          `).join('')}
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div style="font-weight:700;color:var(--navy);">No reports match this view</div>
            <div style="font-size:12px;color:var(--text-muted);margin:4px 0 10px;">Clear filters or submit a new Campus Pulse issue.</div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="report-issue">Submit Issue</button>
          </div>
        ` : filtered.map(rep => {
          const voted = Data.hasUserVotedReport(state, rep.id);
          const count = Data.getReportVoteCount(state, rep.id);
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="complaint-id">${esc(rep.id)}</span>
                <span class="badge ${statusBadgeClass(rep.status)}">${esc(rep.status)}</span>
              </div>
              <h3 style="margin:0 0 4px;font-size:14.5px;color:var(--navy);">${esc(rep.title)}</h3>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(rep.description)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--text-muted);margin-bottom:9px;">
                <span class="badge badge-navy">${esc(rep.category)}</span>
                <span>${esc(rep.location)}</span>
                <span>· ${esc(rep.createdAt)}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:9px;border-top:1px solid var(--bg-secondary);">
                <button type="button" class="support-btn ${voted ? 'supported' : ''}" data-vote-id="${esc(rep.id)}">
                  ${icon('thumbUp')} ${voted ? 'Upvoted' : 'Upvote'} (${count})
                </button>
                <button type="button" class="btn btn-outline btn-sm" data-open-report="${esc(rep.id)}">View Details</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderReportIssueScreen() {
    return `
      ${topBarHtml({ title: 'Submit Campus Issue', subtitle: 'Campus Pulse Report', backTo: 'pulse' })}
      <div class="screen-pad">
        <div class="card">
          <form id="reportIssueForm">
            <div class="form-group">
              <label class="form-label">Issue Title *</label>
              <input class="form-control" id="pulseTitle" required minlength="5" maxlength="110" placeholder="e.g. Projector flickering in Lecture Hall 3" />
              <div id="categoryHint" style="font-size:11px;color:var(--teal-dark);font-weight:600;margin-top:4px;"></div>
            </div>

            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-control" id="pulseCategory">
                ${Data.PULSE_CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Campus Location *</label>
              <select class="form-control" id="pulseLocation">
                ${Data.CAMPUS_LOCATIONS.map(l => `<option>${esc(l)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Description *</label>
              <textarea class="form-control" id="pulseDesc" required minlength="10" maxlength="500" placeholder="Explain the issue and exact room/spot..."></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Optional Image Attachment (JPG/PNG/WEBP, max 2 MB)</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                  ${icon('camera')} Attach Image
                  <input type="file" id="pulsePhotoInput" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none;" />
                </label>
                <button type="button" id="pulseClearPhotoBtn" class="btn btn-ghost btn-sm ${ui.draftPhotoDataUrl ? '' : 'hidden'}">Remove Photo</button>
              </div>
              <div id="pulsePhotoPreviewWrap">
                ${ui.draftPhotoDataUrl ? `<img src="${ui.draftPhotoDataUrl}" alt="Attachment preview" class="photo-preview" />` : ''}
              </div>
            </div>

            <div class="form-group">
              <label class="toggle-row">
                <div>
                  <div style="font-size:13px;font-weight:700;color:var(--navy);">Submit Anonymously</div>
                  <div style="font-size:11px;color:var(--text-muted);">Hide your name from public Campus Pulse feed</div>
                </div>
                <span class="switch">
                  <input type="checkbox" id="pulseAnon" />
                  <span class="switch-slider"></span>
                </span>
              </label>
            </div>

            <button type="submit" class="btn btn-secondary btn-block">Submit Campus Pulse Report</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderPulseDetailScreen() {
    const rep = state.reports.find(r => r.id === ui.selectedReportId) || state.reports[0];
    if (!rep) return '';
    const voted = Data.hasUserVotedReport(state, rep.id);
    const count = Data.getReportVoteCount(state, rep.id);

    return `
      ${topBarHtml({ title: rep.id, subtitle: rep.category, backTo: 'pulse' })}
      <div class="screen-pad">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="complaint-id">${esc(rep.id)}</span>
            <span class="badge ${statusBadgeClass(rep.status)}">${esc(rep.status)}</span>
          </div>
          <h2 style="margin:0 0 6px;font-size:18px;color:var(--navy);">${esc(rep.title)}</h2>
          <p style="margin:0 0 10px;font-size:13px;color:var(--text);">${esc(rep.description)}</p>
          ${rep.photoDataUrl ? `<img src="${rep.photoDataUrl}" alt="Attached campus evidence" class="photo-preview" style="margin-bottom:10px;" />` : ''}

          <div style="background:var(--bg-secondary);padding:10px 12px;border-radius:10px;font-size:12px;margin-bottom:12px;">
            <div><strong>Location:</strong> ${esc(rep.location)}</div>
            <div><strong>Submitted By:</strong> ${rep.anonymous ? 'Anonymous Student' : esc(rep.reporterName)} (${esc(rep.createdAt)})</div>
            <div><strong>Assigned Team:</strong> ${esc(rep.assignedTo || 'Unassigned')}</div>
            ${rep.staffNote ? `<div style="margin-top:4px;color:var(--navy);"><strong>Review Note:</strong> ${esc(rep.staffNote)}</div>` : ''}
          </div>

          <button type="button" class="support-btn ${voted ? 'supported' : ''}" data-vote-id="${esc(rep.id)}">
            ${icon('thumbUp')} ${voted ? 'Upvoted by You' : 'Upvote Issue'} (${count})
          </button>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin:0 0 6px;">Status History</h3>
          <div class="timeline">
            ${(rep.timeline || []).map(step => `
              <div class="timeline-step ${step.done ? 'done' : ''}">
                <span class="timeline-dot"></span>
                <div>
                  <div style="font-size:13px;font-weight:700;color:${step.done ? 'var(--navy)' : 'var(--text-muted)'};">${esc(step.label)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${esc(step.time)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. NOTIFICATIONS, PROFILE & SUPPORTING ADMIN
     ------------------------------------------------------------------------ */
  function renderNotificationsScreen() {
    return `
      ${topBarHtml({
        title: 'Notifications',
        subtitle: `${unreadNotifCount()} unread`,
        backTo: 'home',
        rightHtml: `<button type="button" class="btn btn-ghost btn-sm" id="markAllReadBtn">Mark all read</button>`
      })}
      <div class="screen-pad">
        ${state.notifications.length === 0 ? `
          <div class="empty-state"><div style="font-size:13px;color:var(--text-muted);">No notifications yet.</div></div>
        ` : state.notifications.map(n => `
          <div class="card card-interactive" style="${!n.read ? 'border-left:4px solid var(--teal);' : ''}" data-notif-id="${esc(n.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
              <span style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(n.title)}</span>
              <span style="font-size:11px;color:var(--text-muted);">${esc(n.time)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-muted);">${esc(n.body)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderProfileScreen() {
    const u = state.currentUser;
    const socJoined = state.societyRequests.filter(r => r.studentId === u.id && r.status === 'Approved').length;
    const squadsJoined = state.communities.filter(c => c.memberIds.includes(u.id)).length;
    const reportsFiled = state.reports.filter(r => r.reporterId === u.id).length;
    const acceptedBarters = state.skillRequests.filter(r => (r.fromId === u.id || r.toId === u.id) && r.status === 'Accepted').length;

    return `
      ${topBarHtml({
        title: 'Student Profile',
        subtitle: u.rollNo,
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" id="profileAdminSwitchBtn">Staff Admin</button>`
      })}
      <div class="screen-pad">
        <div class="card" style="text-align:center;padding:18px 14px;">
          <div class="avatar avatar-lg" style="margin:0 auto 10px;background:${esc(u.avatarColor)};">${esc(u.initials)}</div>
          <h2 style="margin:0 0 3px;font-size:19px;color:var(--navy);">${esc(u.name)}</h2>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">${esc(u.department)} · ${esc(u.year)}</div>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge badge-navy">${esc(u.email)}</span>
            <span class="badge badge-resolved">Prefers ${esc(u.learningPreference)}</span>
          </div>
          <p style="margin:0 0 10px;font-size:12.5px;color:var(--text);">${esc(u.bio)}</p>
          <button type="button" class="btn btn-outline btn-sm" id="editFullProfileBtn">Edit Profile Details</button>
        </div>

        <div class="stat-grid-2" style="margin-top:10px;">
          <div class="stat-box">
            <div class="stat-val">${socJoined}</div>
            <div class="stat-lbl">Societies Joined</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${squadsJoined}</div>
            <div class="stat-lbl">Active Study Squads</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--teal-dark);">${acceptedBarters}</div>
            <div class="stat-lbl">Skill Exchanges</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${reportsFiled}</div>
            <div class="stat-lbl">Campus Pulse Reports</div>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 class="section-title" style="margin:0;">My Skill-Barter Tags</h3>
            <button type="button" class="section-link" id="profileEditSkillsBtn">Edit Skills</button>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:var(--teal-dark);margin-bottom:4px;">Skills I Can Teach</div>
          <div class="chip-row" style="margin-bottom:10px;">
            ${(u.teaches || []).map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
          </div>
          <div style="font-size:11.5px;font-weight:700;color:var(--navy);margin-bottom:4px;">Skills I Want to Learn</div>
          <div class="chip-row">
            ${(u.wants || []).map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
          <button type="button" class="btn btn-outline btn-block" id="resetDemoBtn">Reset Demo Sample Data</button>
          <button type="button" class="btn btn-danger-soft btn-block" id="logoutBtn">Log Out</button>
        </div>
      </div>
    `;
  }

  function renderAdminScreen() {
    if (state.role !== 'admin') {
      return `
        ${topBarHtml({ title: 'Admin Access Required', backTo: 'home' })}
        <div class="screen-pad">
          <div class="alert-banner alert-warn">
            You are currently signed in as a <strong>Student</strong>. Switch to the Staff Admin demo role to manage Campus Pulse reports.
          </div>
          <button type="button" class="btn btn-primary btn-block" id="switchAdminRoleBtn">Enable Staff Admin Demo Role</button>
        </div>
      `;
    }

    const total = state.reports.length;
    const submitted = state.reports.filter(r => r.status === 'Submitted').length;
    const review = state.reports.filter(r => r.status === 'Under Review').length;
    const inProg = state.reports.filter(r => r.status === 'In Progress').length;
    const resolved = state.reports.filter(r => r.status === 'Resolved').length;

    const list = state.reports.filter(r => ui.adminStatusFilter === 'All' || r.status === ui.adminStatusFilter);
    const pendingSocReqs = state.societyRequests.filter(r => r.status === 'Pending');

    return `
      ${topBarHtml({
        title: 'Campus Pulse Admin',
        subtitle: 'Supporting Review Interface (Demo)',
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" id="exitAdminBtn">Student View</button>`
      })}
      <div class="screen-pad">
        <div class="alert-banner alert-warn">
          <strong>Prototype Notice:</strong> Role switching is client-side only for demonstration. Status changes update local browser state and do not notify real college maintenance teams.
        </div>

        <div class="stat-grid-2">
          <div class="stat-box">
            <div class="stat-val">${submitted + review}</div>
            <div class="stat-lbl">Submitted / Under Review</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--blue);">${inProg}</div>
            <div class="stat-lbl">In Progress</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--teal-dark);">${resolved}</div>
            <div class="stat-lbl">Resolved (${total} total)</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${pendingSocReqs.length}</div>
            <div class="stat-lbl">Pending Society Requests</div>
          </div>
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${['All', ...Data.PULSE_STATUSES].map(st => `
            <button type="button" class="chip ${ui.adminStatusFilter === st ? 'active' : ''}" data-afilter="${esc(st)}" style="white-space:nowrap;">${esc(st)}</button>
          `).join('')}
        </div>

        ${list.map(rep => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="complaint-id">${esc(rep.id)}</span>
              <span class="badge ${statusBadgeClass(rep.status)}">${esc(rep.status)}</span>
            </div>
            <div style="font-size:14px;font-weight:700;color:var(--navy);margin-bottom:3px;">${esc(rep.title)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
              ${esc(rep.location)} · ${Data.getReportVoteCount(state, rep.id)} upvotes
            </div>

            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label" style="font-size:11px;">Assign Responsibility</label>
              <select class="form-control" style="padding:8px 10px;font-size:12.5px;" data-assign-id="${esc(rep.id)}">
                ${Data.STAFF_TEAMS.map(team => `<option ${rep.assignedTo === team ? 'selected' : ''}>${esc(team)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:11px;">Update Campus Pulse Status</label>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
                ${Data.PULSE_STATUSES.map(st => `
                  <button type="button"
                    class="btn btn-sm ${rep.status === st ? (st === 'Resolved' ? 'btn-secondary' : 'btn-primary') : 'btn-outline'}"
                    data-admin-status="${esc(st)}" data-pid="${esc(rep.id)}">
                    ${esc(st)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Modals: Edit Profile & Edit Skills
     ------------------------------------------------------------------------ */
  function openEditSkillsModal() {
    const u = state.currentUser;
    openModal(`
      <h2 style="margin:0 0 4px;font-size:17px;color:var(--navy);">Edit Skill-Barter Tags</h2>
      <p style="margin:0 0 12px;font-size:12px;color:var(--text-muted);">Select skills you can teach and skills you want to learn.</p>

      <div style="font-size:12px;font-weight:700;color:var(--teal-dark);margin-bottom:6px;">Skills I Can Teach</div>
      <div class="chip-row" style="margin-bottom:12px;">
        ${Data.SKILL_CATEGORIES.map(s => `
          <button type="button" class="chip ${u.teaches.includes(s) ? 'active' : ''}" data-pick-teach="${esc(s)}">${esc(s)}</button>
        `).join('')}
      </div>

      <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:6px;">Skills I Want to Learn</div>
      <div class="chip-row" style="margin-bottom:14px;">
        ${Data.SKILL_CATEGORIES.map(s => `
          <button type="button" class="chip ${u.wants.includes(s) ? 'active' : ''}" data-pick-learn="${esc(s)}">${esc(s)}</button>
        `).join('')}
      </div>

      <button type="button" class="btn btn-primary btn-block" id="saveSkillsDoneBtn">Save Skills</button>
    `, (sheet) => {
      sheet.querySelectorAll('[data-pick-teach]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sk = btn.dataset.pickTeach;
          const idx = u.teaches.indexOf(sk);
          if (idx >= 0 && u.teaches.length > 1) u.teaches.splice(idx, 1);
          else if (idx < 0) u.teaches.push(sk);
          else showToast('Keep at least 1 skill you can teach', true);
          btn.classList.toggle('active', u.teaches.includes(sk));
        });
      });
      sheet.querySelectorAll('[data-pick-learn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sk = btn.dataset.pickLearn;
          const idx = u.wants.indexOf(sk);
          if (idx >= 0 && u.wants.length > 1) u.wants.splice(idx, 1);
          else if (idx < 0) u.wants.push(sk);
          else showToast('Keep at least 1 skill you want to learn', true);
          btn.classList.toggle('active', u.wants.includes(sk));
        });
      });
      sheet.querySelector('#saveSkillsDoneBtn').addEventListener('click', () => {
        persist();
        closeModal();
        showToast('Skill-barter profile updated!');
        render();
      });
    });
  }

  function openEditProfileModal() {
    const u = state.currentUser;
    openModal(`
      <h2 style="margin:0 0 10px;font-size:17px;color:var(--navy);">Edit Profile</h2>
      <form id="editProfileForm">
        <div class="form-group">
          <label class="form-label">Full Name *</label>
          <input class="form-control" id="epName" value="${esc(u.name)}" required minlength="2" maxlength="60" />
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="form-group">
            <label class="form-label">Department</label>
            <input class="form-control" id="epDept" value="${esc(u.department)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Year</label>
            <select class="form-control" id="epYear">
              ${['1st Year', '2nd Year', '3rd Year', '4th Year'].map(y => `<option ${u.year === y ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Learning Preference</label>
          <select class="form-control" id="epPref">
            ${['Both', 'In-Person', 'Online'].map(p => `<option ${u.learningPreference === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Bio *</label>
          <textarea class="form-control" id="epBio" required minlength="5" maxlength="220">${esc(u.bio)}</textarea>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="epCancelBtn" style="flex:1;">Cancel</button>
          <button type="submit" class="btn btn-secondary btn-sm" style="flex:1;">Save Profile</button>
        </div>
      </form>
    `, (sheet) => {
      sheet.querySelector('#epCancelBtn').addEventListener('click', closeModal);
      sheet.querySelector('#editProfileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameCheck = Data.validateText(sheet.querySelector('#epName').value, 2, 60, 'Full Name');
        if (!nameCheck.ok) return showToast(nameCheck.error, true);
        const bioCheck = Data.validateText(sheet.querySelector('#epBio').value, 5, 220, 'Bio');
        if (!bioCheck.ok) return showToast(bioCheck.error, true);

        u.name = nameCheck.value;
        u.initials = u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'ST';
        u.department = sheet.querySelector('#epDept').value.trim() || u.department;
        u.year = sheet.querySelector('#epYear').value;
        u.learningPreference = sheet.querySelector('#epPref').value;
        u.bio = bioCheck.value;

        const idx = state.students.findIndex(s => s.id === u.id);
        if (idx >= 0) state.students[idx] = Object.assign({}, state.students[idx], u);
        persist();
        closeModal();
        showToast('Profile saved!');
        render();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Screen Event Binding
     ------------------------------------------------------------------------ */
  function bindScreenEvents() {
    // Login
    const loginForm = viewport.querySelector('#loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailVal = viewport.querySelector('#loginEmail').value.trim();
        if (emailVal.length < 3) return showToast('Enter your college email or roll number.', true);
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast(`Welcome to CampusSphere, ${state.currentUser.name.split(' ')[0]}!`);
      });
      viewport.querySelector('#demoStudentBtn').addEventListener('click', () => {
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast('Signed in as Student Demo (Aarav Sharma)');
      });
      viewport.querySelector('#demoAdminBtn').addEventListener('click', () => {
        state.isAuthenticated = true;
        state.role = 'admin';
        persist();
        navigate('admin');
        showToast('Signed in as Staff Admin (Demo)');
      });
    }

    // Registration
    const regForm = viewport.querySelector('#registerForm');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameCheck = Data.validateText(viewport.querySelector('#regName').value, 2, 60, 'Full Name');
        if (!nameCheck.ok) return showToast(nameCheck.error, true);
        const emailCheck = Data.validateEmail(viewport.querySelector('#regEmail').value);
        if (!emailCheck.ok) return showToast(emailCheck.error, true);
        const rollCheck = Data.validateText(viewport.querySelector('#regRoll').value, 3, 24, 'Roll Number');
        if (!rollCheck.ok) return showToast(rollCheck.error, true);

        const name = nameCheck.value;
        const dept = viewport.querySelector('#regDept').value;
        const year = viewport.querySelector('#regYear').value;
        const teach = viewport.querySelector('#regTeach').value;
        const learn = viewport.querySelector('#regLearn').value;
        const pref = viewport.querySelector('#regPref').value;
        const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'ST';

        const newUser = {
          id: 'stu_' + Date.now(),
          name,
          email: emailCheck.value,
          rollNo: rollCheck.value,
          department: dept,
          year,
          avatarColor: '#173B59',
          initials,
          bio: `${year} ${dept} student exploring CampusSphere.`,
          teaches: [teach],
          wants: [learn],
          learningPreference: pref,
          sessionsCompleted: 0,
          availableNow: true,
          verified: true,
          role: 'student'
        };
        state.currentUser = newUser;
        state.students.push(newUser);
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast(`Welcome to CampusSphere, ${name.split(' ')[0]}!`);
      });
    }

    // Societies
    const socSearch = viewport.querySelector('#societySearchInput');
    if (socSearch) {
      socSearch.addEventListener('input', () => {
        ui.societySearch = socSearch.value;
        render();
        const el = viewport.querySelector('#societySearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    viewport.querySelectorAll('[data-soccat]').forEach(btn => {
      btn.addEventListener('click', () => { ui.societyCategory = btn.dataset.soccat; render(); });
    });
    const resetSocBtn = viewport.querySelector('#resetSocFilterBtn');
    if (resetSocBtn) {
      resetSocBtn.addEventListener('click', () => { ui.societySearch = ''; ui.societyCategory = 'All'; render(); });
    }
    viewport.querySelectorAll('[data-open-society]').forEach(el => {
      el.addEventListener('click', () => navigate('society-detail', { societyId: el.dataset.openSociety }));
    });
    viewport.querySelectorAll('[data-toggle-save-soc]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const res = Data.toggleSocietyBookmark(state, btn.dataset.toggleSaveSoc);
        showToast(res.saved ? 'Society bookmarked!' : 'Removed from saved societies');
        render();
      });
    });
    const socJoinForm = viewport.querySelector('#socJoinForm');
    if (socJoinForm) {
      socJoinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.requestSocietyMembership(state, socJoinForm.dataset.socId, viewport.querySelector('#socJoinNote').value);
        if (!res.ok) return showToast(res.error, true);
        showToast('Membership request submitted!');
        render();
      });
    }
    const simSocBtn = viewport.querySelector('#simSocApproveBtn');
    if (simSocBtn) {
      simSocBtn.addEventListener('click', () => {
        const res = Data.approveDemoSocietyRequest(state, simSocBtn.dataset.socId);
        if (!res.ok) return showToast(res.error, true);
        showToast('Demo coordinator approved your membership!');
        render();
      });
    }

    // Skill-Barter
    viewport.querySelectorAll('[data-stab]').forEach(btn => {
      btn.addEventListener('click', () => { ui.skillsTab = btn.dataset.stab; render(); });
    });
    viewport.querySelectorAll('[data-scat]').forEach(btn => {
      btn.addEventListener('click', () => { ui.skillCategory = btn.dataset.scat; render(); });
    });
    const mutualToggle = viewport.querySelector('#mutualOnlyToggle');
    if (mutualToggle) {
      mutualToggle.addEventListener('change', () => { ui.mutualOnly = mutualToggle.checked; render(); });
    }
    const skillSearch = viewport.querySelector('#skillSearchInput');
    if (skillSearch) {
      skillSearch.addEventListener('input', () => {
        ui.skillSearch = skillSearch.value;
        render();
        const el = viewport.querySelector('#skillSearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    const editSkillsBtn = viewport.querySelector('#editMySkillsBtn') || viewport.querySelector('#profileEditSkillsBtn');
    if (editSkillsBtn) editSkillsBtn.addEventListener('click', openEditSkillsModal);

    viewport.querySelectorAll('[data-open-student]').forEach(el => {
      el.addEventListener('click', () => navigate('student-profile', { studentId: el.dataset.openStudent }));
    });
    viewport.querySelectorAll('[data-request-student]').forEach(el => {
      el.addEventListener('click', () => navigate('learning-request', { requestTargetId: el.dataset.requestStudent }));
    });

    const lrForm = viewport.querySelector('#learningRequestForm');
    if (lrForm) {
      lrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.sendSkillRequest(state, {
          toId: ui.requestTargetId,
          skillRequested: viewport.querySelector('#reqSkillWant').value,
          skillOffered: viewport.querySelector('#reqSkillOffer').value,
          preference: viewport.querySelector('#reqPref').value,
          locationOrLink: viewport.querySelector('#reqSpot').value.trim(),
          slot: viewport.querySelector('#reqSlot').value,
          note: viewport.querySelector('#reqNote').value
        });
        if (!res.ok) return showToast(res.error, true);
        ui.skillsTab = 'requests';
        navigate('skills');
        showToast('Skill-barter request sent!');
      });
    }

    viewport.querySelectorAll('[data-req-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const accept = btn.dataset.reqAction === 'accept';
        const res = Data.respondSkillRequest(state, btn.dataset.reqId, accept);
        if (!res.ok) return showToast(res.error, true);
        showToast(accept ? 'Skill-barter request accepted!' : 'Request declined');
        render();
      });
    });

    viewport.querySelectorAll('[data-sim-skill-reply]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = Data.respondSkillRequest(state, btn.dataset.simSkillReply, true);
        if (!res.ok) return showToast(res.error, true);
        showToast('Simulated peer acceptance!');
        render();
      });
    });

    // Communities / Study Squads
    const comSearch = viewport.querySelector('#communitySearchInput');
    if (comSearch) {
      comSearch.addEventListener('input', () => {
        ui.communitySearch = comSearch.value;
        render();
        const el = viewport.querySelector('#communitySearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    viewport.querySelectorAll('[data-comcat]').forEach(btn => {
      btn.addEventListener('click', () => { ui.communityCategory = btn.dataset.comcat; render(); });
    });
    viewport.querySelectorAll('[data-open-community]').forEach(el => {
      el.addEventListener('click', () => navigate('community-detail', { communityId: el.dataset.openCommunity }));
    });

    const createComForm = viewport.querySelector('#createCommunityForm');
    if (createComForm) {
      createComForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.createCommunity(state, {
          name: viewport.querySelector('#comName').value,
          category: viewport.querySelector('#comCategory').value,
          visibility: viewport.querySelector('#comVisibility').value,
          maxMembers: viewport.querySelector('#comMax').value,
          description: viewport.querySelector('#comDesc').value
        });
        if (!res.ok) return showToast(res.error, true);
        showToast(`Created study squad "${res.community.name}"!`);
        navigate('community-detail', { communityId: res.community.id });
      });
    }

    const joinPublicBtn = viewport.querySelector('#joinPublicComBtn');
    if (joinPublicBtn) {
      joinPublicBtn.addEventListener('click', () => {
        const res = Data.joinOrRequestCommunity(state, joinPublicBtn.dataset.comId);
        if (!res.ok) return showToast(res.error, true);
        showToast('Joined study squad!');
        render();
      });
    }
    const privComForm = viewport.querySelector('#privateComReqForm');
    if (privComForm) {
      privComForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.joinOrRequestCommunity(state, privComForm.dataset.comId, viewport.querySelector('#privateComNote').value);
        if (!res.ok) return showToast(res.error, true);
        showToast('Private join request sent!');
        render();
      });
    }
    const simComBtn = viewport.querySelector('#simComApproveSelfBtn');
    if (simComBtn) {
      simComBtn.addEventListener('click', () => {
        const req = state.communityRequests.find(r => r.communityId === simComBtn.dataset.comId && r.studentId === state.currentUser.id && r.status === 'Pending');
        if (!req) return;
        const res = Data.approveCommunityRequest(state, req.id, true);
        if (!res.ok) return showToast(res.error, true);
        showToast('Demo host approved access!');
        render();
      });
    }
    const leaveComBtn = viewport.querySelector('#leaveCommunityBtn');
    if (leaveComBtn) {
      leaveComBtn.addEventListener('click', () => {
        const res = Data.leaveCommunity(state, leaveComBtn.dataset.comId);
        if (!res.ok) return showToast(res.error, true);
        showToast('Left study squad');
        render();
      });
    }
    viewport.querySelectorAll('[data-creq-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = Data.approveCommunityRequest(state, btn.dataset.creqId, btn.dataset.creqAction === 'approve');
        if (!res.ok) return showToast(res.error, true);
        showToast('Membership request updated');
        render();
      });
    });
    const comAnnForm = viewport.querySelector('#comAnnForm');
    if (comAnnForm) {
      comAnnForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.postCommunityMessage(state, comAnnForm.dataset.comId, viewport.querySelector('#comAnnInput').value, true);
        if (!res.ok) return showToast(res.error, true);
        showToast('Announcement posted');
        render();
      });
    }
    const comMsgForm = viewport.querySelector('#comMsgForm');
    if (comMsgForm) {
      comMsgForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.postCommunityMessage(state, comMsgForm.dataset.comId, viewport.querySelector('#comMsgInput').value, false);
        if (!res.ok) return showToast(res.error, true);
        render();
      });
    }

    // Campus Pulse
    const pulseSearch = viewport.querySelector('#pulseSearchInput');
    if (pulseSearch) {
      pulseSearch.addEventListener('input', () => {
        ui.pulseSearch = pulseSearch.value;
        render();
        const el = viewport.querySelector('#pulseSearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    viewport.querySelectorAll('[data-pfilter]').forEach(btn => {
      btn.addEventListener('click', () => { ui.pulseFilter = btn.dataset.pfilter; render(); });
    });
    viewport.querySelectorAll('[data-open-report]').forEach(el => {
      el.addEventListener('click', () => navigate('pulse-detail', { reportId: el.dataset.openReport }));
    });
    viewport.querySelectorAll('[data-vote-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = Data.toggleReportVote(state, btn.dataset.voteId);
        if (!res.ok) return showToast(res.error, true);
        showToast(res.voted ? `Upvoted (${res.count})` : `Removed upvote (${res.count})`);
        render();
      });
    });

    const reportForm = viewport.querySelector('#reportIssueForm');
    if (reportForm) {
      const titleInput = viewport.querySelector('#pulseTitle');
      const catSelect = viewport.querySelector('#pulseCategory');
      const catHint = viewport.querySelector('#categoryHint');
      const photoInput = viewport.querySelector('#pulsePhotoInput');
      const clearPhotoBtn = viewport.querySelector('#pulseClearPhotoBtn');

      titleInput.addEventListener('input', () => {
        const sug = Data.suggestPulseCategory(titleInput.value);
        if (sug) {
          catSelect.value = sug;
          catHint.textContent = `Suggested category: ${sug}`;
        } else {
          catHint.textContent = '';
        }
      });

      photoInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const v = Data.validateImageFile(file);
        if (!v.ok) {
          photoInput.value = '';
          return showToast(v.error, true);
        }
        const reader = new FileReader();
        reader.onload = () => {
          ui.draftPhotoDataUrl = reader.result;
          viewport.querySelector('#pulsePhotoPreviewWrap').innerHTML = `<img src="${ui.draftPhotoDataUrl}" alt="Attachment preview" class="photo-preview" />`;
          clearPhotoBtn.classList.remove('hidden');
          showToast('Image validated and attached');
        };
        reader.readAsDataURL(file);
      });

      clearPhotoBtn.addEventListener('click', () => {
        ui.draftPhotoDataUrl = null;
        photoInput.value = '';
        viewport.querySelector('#pulsePhotoPreviewWrap').innerHTML = '';
        clearPhotoBtn.classList.add('hidden');
      });

      reportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const res = Data.submitCampusReport(state, {
          title: titleInput.value,
          category: catSelect.value,
          location: viewport.querySelector('#pulseLocation').value,
          description: viewport.querySelector('#pulseDesc').value,
          anonymous: viewport.querySelector('#pulseAnon').checked,
          photoDataUrl: ui.draftPhotoDataUrl
        });
        if (!res.ok) return showToast(res.error, true);
        ui.draftPhotoDataUrl = null;
        showToast(`Submitted ${res.report.id}!`);
        navigate('pulse-detail', { reportId: res.report.id });
      });
    }

    // Notifications
    const markAllBtn = viewport.querySelector('#markAllReadBtn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', () => {
        state.notifications.forEach(n => { n.read = true; });
        persist();
        showToast('All notifications marked as read');
        render();
      });
    }
    viewport.querySelectorAll('[data-notif-id]').forEach(card => {
      card.addEventListener('click', () => {
        const n = state.notifications.find(x => x.id === card.dataset.notifId);
        if (!n) return;
        n.read = true;
        persist();
        if (n.targetScreen === 'society-detail' && n.targetId) navigate('society-detail', { societyId: n.targetId });
        else if (n.targetScreen === 'community-detail' && n.targetId) navigate('community-detail', { communityId: n.targetId });
        else if (n.targetScreen === 'pulse-detail' && n.targetId) navigate('pulse-detail', { reportId: n.targetId });
        else navigate(n.targetScreen || 'home');
      });
    });

    // Profile
    const editProfileBtn = viewport.querySelector('#editFullProfileBtn');
    if (editProfileBtn) editProfileBtn.addEventListener('click', openEditProfileModal);

    const profileAdminBtn = viewport.querySelector('#profileAdminSwitchBtn');
    if (profileAdminBtn) {
      profileAdminBtn.addEventListener('click', () => {
        state.role = 'admin';
        persist();
        navigate('admin');
      });
    }
    const logoutBtn = viewport.querySelector('#logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        state.isAuthenticated = false;
        state.role = 'student';
        persist();
        navigate('login');
      });
    }
    const resetDemoBtn = viewport.querySelector('#resetDemoBtn');
    if (resetDemoBtn) {
      resetDemoBtn.addEventListener('click', () => {
        state = Data.resetState();
        state.isAuthenticated = true;
        persist();
        navigate('home');
        showToast('Demo data reset');
      });
    }

    // Admin
    const switchAdminBtn = viewport.querySelector('#switchAdminRoleBtn');
    if (switchAdminBtn) {
      switchAdminBtn.addEventListener('click', () => {
        state.role = 'admin';
        persist();
        render();
      });
    }
    const exitAdminBtn = viewport.querySelector('#exitAdminBtn');
    if (exitAdminBtn) {
      exitAdminBtn.addEventListener('click', () => {
        state.role = 'student';
        persist();
        navigate('home');
      });
    }
    viewport.querySelectorAll('[data-afilter]').forEach(btn => {
      btn.addEventListener('click', () => { ui.adminStatusFilter = btn.dataset.afilter; render(); });
    });
    viewport.querySelectorAll('[data-assign-id]').forEach(sel => {
      sel.addEventListener('change', () => {
        const res = Data.adminUpdateReport(state, sel.dataset.assignId, { assignedTo: sel.value });
        if (!res.ok) return showToast(res.error, true);
        showToast(`Assigned ${res.report.id} to ${sel.value}`);
      });
    });
    viewport.querySelectorAll('[data-admin-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = Data.adminUpdateReport(state, btn.dataset.pid, { status: btn.dataset.adminStatus });
        if (!res.ok) return showToast(res.error, true);
        showToast(`${res.report.id} updated to ${res.report.status}`);
        render();
      });
    });
  }

  // Boot
  applyDesktopFramePref();
  render();
})();
