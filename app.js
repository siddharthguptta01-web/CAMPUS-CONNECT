/* ==========================================================================
   CampusCircle — Complete Mobile Application Controller & Screen Renderer
   14 Connected Screens + 3 End-to-End Interactive Journeys + Admin Portal
   ========================================================================== */
(function () {
  const Data = window.CampusData;
  const Games = window.CampusGames;

  let state = Data.loadState();
  let currentScreen = state.isAuthenticated ? (state.role === 'admin' ? 'admin' : 'home') : 'login';

  // Ephemeral UI filters / selection state
  const ui = {
    problemFilter: 'All',
    problemSearch: '',
    selectedProblemId: null,
    skillSearch: '',
    skillCategory: 'All',
    skillsTab: 'discover', // 'discover' | 'requests'
    selectedStudentId: null,
    requestTargetId: null,
    activeGameId: '2048',
    lbTimeframe: 'weekly', // 'weekly' | 'alltime'
    lbGame: 'overall',
    adminStatusFilter: 'All',
    draftPhotoDataUrl: null,
    draftPhotoName: ''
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
     Crisp Inline SVG Icon Library (Zero External Asset Dependencies)
     ------------------------------------------------------------------------ */
  const ICONS = {
    logo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12a4 4 0 0 1 8 0"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    sparkles: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="M5 19l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z"/></svg>',
    gamepad: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4"/><path d="M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    trophy: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v4"/><path d="M8 20h8"/></svg>',
    wrench: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>',
    thumbUp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
    camera: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    bird: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="M20 7l2 .5-2 .5"/></svg>',
    crown: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"/><path d="M4 17l2-11 6 5 6-5 2 11z"/></svg>',
    grid: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    hash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>',
    layers: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    zap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    brain: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M9 12h6"/><path d="M12 9v6"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || ICONS.sparkles;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function persist() {
    Data.saveState(state);
  }

  function unreadNotifCount() {
    return state.notifications.filter(n => !n.read).length;
  }

  function addNotification(type, title, body, targetScreen) {
    state.notifications.unshift({
      id: 'notif_' + Date.now(),
      type,
      title,
      body,
      time: 'Just now',
      read: false,
      targetScreen: targetScreen || 'home'
    });
  }

  function addActivity(ic, color, text) {
    state.activities.unshift({
      id: 'act_' + Date.now(),
      icon: ic,
      color,
      text,
      time: 'Just now'
    });
    if (state.activities.length > 10) state.activities.length = 10;
  }

  function unlockBadge(badgeId) {
    if (!state.userGameStats.badges.includes(badgeId)) {
      state.userGameStats.badges.push(badgeId);
      const b = Data.ACHIEVEMENTS_CATALOG.find(x => x.id === badgeId);
      if (b) showToast(`Achievement Unlocked: ${b.name}!`);
    }
  }

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span style="color:var(--green);display:flex;">${icon('check')}</span><span>${esc(msg)}</span>`;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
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

  /* ------------------------------------------------------------------------
     Navigation & Chrome Management
     ------------------------------------------------------------------------ */
  function navigate(screen, opts) {
    Games.unmount();
    if (opts && opts.problemId) ui.selectedProblemId = opts.problemId;
    if (opts && opts.studentId) ui.selectedStudentId = opts.studentId;
    if (opts && opts.requestTargetId) ui.requestTargetId = opts.requestTargetId;
    if (opts && opts.gameId) ui.activeGameId = opts.gameId;
    if (opts && opts.skillsTab) ui.skillsTab = opts.skillsTab;

    currentScreen = screen;
    render();
    viewport.scrollTop = 0;
  }

  function syncBottomNav() {
    const showNavScreens = ['home', 'problems', 'skills', 'games', 'profile', 'leaderboard', 'notifications', 'student-profile'];
    const shouldShow = state.isAuthenticated && showNavScreens.includes(currentScreen);
    bottomNav.classList.toggle('hidden', !shouldShow);

    // Populate bottom nav icons once
    bottomNav.querySelectorAll('.nav-icon').forEach(el => {
      if (!el.innerHTML) el.innerHTML = icon(el.dataset.icon);
    });

    const tabMap = {
      home: 'home',
      notifications: 'home',
      problems: 'problems',
      'report-problem': 'problems',
      skills: 'skills',
      'student-profile': 'skills',
      'learning-request': 'skills',
      games: 'games',
      leaderboard: 'games',
      'play-game': 'games',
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
    showToast('Switched to Staff Administration Dashboard');
  });

  /* ------------------------------------------------------------------------
     Shared Topbar Helper
     ------------------------------------------------------------------------ */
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

  function statusBadgeClass(status) {
    if (status === 'Pending') return 'badge-pending';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-resolved';
  }

  /* ------------------------------------------------------------------------
     Main Render Dispatcher (14 Screens)
     ------------------------------------------------------------------------ */
  function render() {
    Games.unmount();
    syncBottomNav();
    const screens = {
      login: renderLoginScreen,
      register: renderRegisterScreen,
      home: renderHomeScreen,
      'report-problem': renderReportProblemScreen,
      problems: renderProblemsScreen,
      skills: renderSkillsScreen,
      'student-profile': renderStudentProfileScreen,
      'learning-request': renderLearningRequestScreen,
      games: renderGameZoneScreen,
      'play-game': renderPlayGameScreen,
      leaderboard: renderLeaderboardScreen,
      notifications: renderNotificationsScreen,
      profile: renderProfileScreen,
      admin: renderAdminScreen
    };

    const fn = screens[currentScreen] || renderHomeScreen;
    viewport.innerHTML = `<div class="screen-enter">${fn()}</div>`;
    bindCommonNav(viewport);
    bindScreenEvents();
  }

  function bindCommonNav(root) {
    root.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => {
        navigate(el.dataset.nav);
      });
    });
  }

  /* ------------------------------------------------------------------------
     SCREEN 1: Welcome & Login Screen
     ------------------------------------------------------------------------ */
  function renderLoginScreen() {
    return `
      <div class="auth-screen">
        <div class="auth-hero">
          <div class="auth-logo-circle">${icon('logo')}</div>
          <h1>CampusCircle</h1>
          <p>One Campus. One Community. Everyone Contributes.</p>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;">Solve Problems</span>
            <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;">Exchange Skills</span>
            <span class="badge" style="background:rgba(255,255,255,0.16);color:#fff;">Play Together</span>
          </div>
        </div>

        <div class="auth-card">
          <h2 style="margin:0 0 4px;font-size:18px;color:var(--navy);">Welcome Back</h2>
          <p style="margin:0 0 14px;font-size:12px;color:var(--text-muted);">Sign in with your college credentials or try instant demo access.</p>

          <form id="loginForm">
            <div class="form-group">
              <label class="form-label">College Email or Roll Number</label>
              <input class="form-control" id="loginEmail" type="text" value="${esc(state.currentUser.email)}" placeholder="e.g. aarav.sharma@campus.edu" required />
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input class="form-control" id="loginPassword" type="password" value="campus123" placeholder="Enter password" required />
            </div>
            <button type="submit" class="btn btn-primary btn-block">Sign In to CampusCircle</button>
          </form>

          <div style="text-align:center;margin:14px 0 8px;font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">
            Instant Lab Demo Access
          </div>
          <div class="demo-login-grid">
            <button type="button" id="demoStudentBtn" class="btn btn-secondary btn-sm">Demo as Student</button>
            <button type="button" id="demoAdminBtn" class="btn btn-outline btn-sm">Staff Admin Portal</button>
          </div>

          <div style="text-align:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);font-size:13px;color:var(--text-muted);">
            New to CampusCircle?
            <button type="button" data-nav="register" style="color:var(--green-dark);font-weight:800;font-size:13px;">Create Student Account</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 2: Student Registration Screen
     ------------------------------------------------------------------------ */
  function renderRegisterScreen() {
    return `
      <div class="auth-screen" style="padding-top:18px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;color:#fff;">
          <button type="button" data-nav="login" class="icon-btn" style="background:rgba(255,255,255,0.16);color:#fff;">${icon('back')}</button>
          <div>
            <h2 style="margin:0;font-size:19px;">Student Registration</h2>
            <p style="margin:0;font-size:12px;opacity:0.85;">Join your campus community in 30 seconds</p>
          </div>
        </div>

        <div class="auth-card">
          <form id="registerForm">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-control" id="regName" required placeholder="e.g. Priya Deshmukh" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label">Department</label>
                <select class="form-control" id="regDept">
                  <option>Computer Science (CSE)</option>
                  <option>AI & Data Science</option>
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
            <div class="form-group">
              <label class="form-label">College Email</label>
              <input class="form-control" id="regEmail" type="email" required placeholder="priya@campus.edu" />
            </div>
            <div class="form-group">
              <label class="form-label">Roll Number</label>
              <input class="form-control" id="regRoll" required placeholder="25BCS1088" />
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
            <button type="submit" class="btn btn-secondary btn-block">Create Account & Enter</button>
          </form>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 3: Home Dashboard
     ------------------------------------------------------------------------ */
  function renderHomeScreen() {
    const u = state.currentUser;
    const firstName = u.name.split(' ')[0] || 'Student';
    const unread = unreadNotifCount();
    const teachers = state.students.filter(s => s.id !== u.id && s.teaches.length > 0);
    const topPlayers = Data.getCombinedLeaderboard(state, 'weekly', 'overall').slice(0, 3);
    const trendingSkills = ['Programming and Coding', 'Graphic Designing', 'Web Development', 'Communication and Public Speaking', 'Photography'];

    return `
      <header class="app-topbar">
        <div class="topbar-left">
          <div class="brand-mark">
            <span class="brand-icon">${icon('logo')}</span>
            <div>
              <div class="brand-name">Campus<span>Circle</span></div>
              <div style="font-size:11px;color:var(--text-muted);font-weight:600;">Hey, ${esc(firstName)}! Ready to contribute?</div>
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="icon-btn" data-nav="notifications" aria-label="Notifications">
            ${icon('bell')}
            ${unread > 0 ? `<span class="notif-badge">${unread}</span>` : ''}
          </button>
          <button type="button" class="avatar avatar-sm" data-nav="profile" style="background:${esc(u.avatarColor)};" title="Your Profile">
            ${esc(u.initials)}
          </button>
        </div>
      </header>

      <div class="screen-pad">
        <!-- Three Large Interactive Cards -->
        <div class="hero-stack">
          <div class="pillar-card pillar-problems">
            <div class="pillar-top">
              <div>
                <span class="pillar-eyebrow">1 · Problem Resolution</span>
                <h2 class="pillar-title">Facing a Problem?</h2>
                <p class="pillar-desc">Report it, track it and help make your campus better.</p>
              </div>
              <div class="pillar-icon-box">${icon('shield')}</div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <button type="button" class="pillar-cta" data-nav="report-problem">
                Report Now ${icon('arrowRight')}
              </button>
              <button type="button" data-nav="problems" style="color:#fff;font-size:12px;font-weight:700;opacity:0.9;">
                Track ${state.problems.length} Reports →
              </button>
            </div>
          </div>

          <div class="pillar-card pillar-skills">
            <div class="pillar-top">
              <div>
                <span class="pillar-eyebrow">2 · Skill Exchange</span>
                <h2 class="pillar-title">Learn Something New.</h2>
                <p class="pillar-desc">Share your knowledge and discover skills from fellow students.</p>
              </div>
              <div class="pillar-icon-box">${icon('sparkles')}</div>
            </div>
            <button type="button" class="pillar-cta" data-nav="skills">
              Explore Skills ${icon('arrowRight')}
            </button>
          </div>

          <div class="pillar-card pillar-games">
            <div class="pillar-top">
              <div>
                <span class="pillar-eyebrow">3 · Game Zone</span>
                <h2 class="pillar-title">Take a Break!</h2>
                <p class="pillar-desc">Play fun games, challenge your classmates and climb the leaderboard.</p>
              </div>
              <div class="pillar-icon-box">${icon('gamepad')}</div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <button type="button" class="pillar-cta" data-nav="games">
                Play Now ${icon('arrowRight')}
              </button>
              <button type="button" data-nav="leaderboard" style="color:#fff;font-size:12px;font-weight:700;opacity:0.9;">
                Leaderboard →
              </button>
            </div>
          </div>
        </div>

        <!-- Recent Campus Reports -->
        <div class="section-header">
          <h3 class="section-title">Recent Campus Reports</h3>
          <button type="button" class="section-link" data-nav="problems">View All</button>
        </div>
        ${state.problems.slice(0, 2).map(p => `
          <div class="card" style="padding:12px;cursor:pointer;" data-open-problem="${esc(p.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
              <span class="complaint-id">${esc(p.id)}</span>
              <span class="badge ${statusBadgeClass(p.status)}">${esc(p.status)}</span>
            </div>
            <div style="font-size:14px;font-weight:700;color:var(--navy);margin-bottom:3px;">${esc(p.title)}</div>
            <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;">
              <span>${esc(p.location)}</span>
              <span>${p.supporters.length} supporters</span>
            </div>
          </div>
        `).join('')}

        <!-- Trending Skills -->
        <div class="section-header">
          <h3 class="section-title">Trending Skills</h3>
          <button type="button" class="section-link" data-nav="skills">Browse</button>
        </div>
        <div class="chip-row">
          ${trendingSkills.map(sk => `
            <button type="button" class="chip" data-jump-skill="${esc(sk)}">${esc(sk)}</button>
          `).join('')}
        </div>

        <!-- Students Currently Offering to Teach -->
        <div class="section-header">
          <h3 class="section-title">Students Offering to Teach</h3>
          <button type="button" class="section-link" data-nav="skills">See All</button>
        </div>
        <div class="h-scroll">
          ${teachers.map(st => `
            <button type="button" class="mini-teacher-card" data-open-student="${esc(st.id)}">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="avatar avatar-sm" style="background:${esc(st.avatarColor)};">${esc(st.initials)}</span>
                ${st.availableNow ? '<span class="badge badge-resolved" style="font-size:9px;padding:2px 6px;">Online</span>' : ''}
              </div>
              <div class="mini-teacher-name">${esc(st.name)}</div>
              <div class="mini-teacher-dept">${esc(st.year)}</div>
              <span class="chip chip-skill-teach" style="font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${esc(st.teaches[0])}</span>
            </button>
          `).join('')}
        </div>

        <!-- Top Gaming Players -->
        <div class="section-header">
          <h3 class="section-title">Top Gaming Players</h3>
          <button type="button" class="section-link" data-nav="leaderboard">Full Board</button>
        </div>
        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:11px;color:var(--text-muted);font-weight:600;">Fair Skill Ranking (Weekly)</span>
            <span class="badge badge-sample" style="font-size:10px;">Sample + Live</span>
          </div>
          ${topPlayers.map((pl, idx) => `
            <div style="display:flex;align-items:center;gap:10px;padding:6px 0;${idx < 2 ? 'border-bottom:1px solid var(--bg-secondary);' : ''}">
              <span style="width:20px;font-weight:800;font-size:13px;color:${idx === 0 ? '#D97706' : 'var(--navy)'};">#${idx + 1}</span>
              <span class="avatar avatar-sm" style="background:${esc(pl.avatarColor)};">${esc(pl.initials)}</span>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:700;color:var(--navy);">${esc(pl.name)} ${pl.isCurrentUser ? '<span class="badge badge-live" style="font-size:9px;padding:1px 5px;">You</span>' : ''}</div>
                <div style="font-size:11px;color:var(--text-muted);">${pl.wins}/${pl.matches} wins · ${pl.fair.winRatePct}% win rate</div>
              </div>
              <div style="font-size:13px;font-weight:800;color:var(--green-dark);">${pl.displayTotal} pts</div>
            </div>
          `).join('')}
        </div>

        <!-- Recent Community Activities -->
        <div class="section-header">
          <h3 class="section-title">Recent Community Activity</h3>
        </div>
        <div class="card" style="padding:12px;">
          ${state.activities.slice(0, 4).map((a, idx) => `
            <div style="display:flex;gap:10px;align-items:flex-start;padding:7px 0;${idx < 3 ? 'border-bottom:1px solid var(--bg-secondary);' : ''}">
              <span style="width:28px;height:28px;border-radius:9px;background:var(--bg-secondary);color:${esc(a.color)};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                ${icon(a.icon)}
              </span>
              <div style="flex:1;">
                <div style="font-size:12.5px;color:var(--text);font-weight:500;">${esc(a.text)}</div>
                <div style="font-size:11px;color:var(--text-muted);">${esc(a.time)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 4: Problem Reporting Screen (Journey A)
     ------------------------------------------------------------------------ */
  function renderReportProblemScreen() {
    return `
      ${topBarHtml({ title: 'Report a Problem', subtitle: 'Generate an instant campus ticket', backTo: 'problems' })}
      <div class="screen-pad">
        <div class="card">
          <form id="reportProblemForm">
            <div class="form-group">
              <label class="form-label">Problem Title *</label>
              <input class="form-control" id="probTitle" required placeholder="e.g. Broken classroom fan in Block A" />
              <div id="aiCategoryHint" style="font-size:11px;color:var(--green-dark);font-weight:600;margin-top:5px;"></div>
            </div>

            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-control" id="probCategory">
                ${Data.PROBLEM_CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Location or Classroom *</label>
              <select class="form-control" id="probLocation">
                ${Data.CAMPUS_LOCATIONS.map(l => `<option>${esc(l)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Description *</label>
              <textarea class="form-control" id="probDesc" required placeholder="Describe what happened so maintenance can fix it quickly..."></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Attach Photograph (Optional)</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                  ${icon('camera')} Upload Photo
                  <input type="file" id="probPhotoInput" accept="image/*" style="display:none;" />
                </label>
                <button type="button" id="samplePhotoBtn" class="btn btn-ghost btn-sm">Attach Sample Campus Photo</button>
              </div>
              <div id="photoPreviewWrap">
                ${ui.draftPhotoDataUrl ? `<img src="${ui.draftPhotoDataUrl}" alt="Uploaded problem preview" class="photo-preview" />` : ''}
              </div>
            </div>

            <div class="form-group">
              <label class="toggle-row">
                <div>
                  <div style="font-size:13px;font-weight:700;color:var(--navy);">Report Anonymously</div>
                  <div style="font-size:11px;color:var(--text-muted);">Hide your name from public campus feed</div>
                </div>
                <span class="switch">
                  <input type="checkbox" id="probAnon" />
                  <span class="switch-slider"></span>
                </span>
              </label>
            </div>

            <button type="submit" class="btn btn-secondary btn-block">Submit Report & Get ID</button>
          </form>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 5: Complaint Tracking Screen
     ------------------------------------------------------------------------ */
  function renderProblemsScreen() {
    const statuses = ['All', 'Pending', 'In Progress', 'Resolved', 'My Reports'];
    const q = ui.problemSearch.trim().toLowerCase();

    const filtered = state.problems.filter(p => {
      const matchStatus =
        ui.problemFilter === 'All' ? true :
        ui.problemFilter === 'My Reports' ? p.reporterId === state.currentUser.id :
        p.status === ui.problemFilter;
      const matchSearch = !q ||
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });

    return `
      ${topBarHtml({
        title: 'Problem Resolution',
        subtitle: 'Report, support & track campus issues',
        rightHtml: `<button type="button" class="btn btn-secondary btn-sm" data-nav="report-problem">${icon('plus')} Report</button>`
      })}
      <div class="screen-pad">
        <div class="search-box">
          <span class="search-box-icon">${icon('search')}</span>
          <input type="text" id="problemSearchInput" value="${esc(ui.problemSearch)}" placeholder="Search by Complaint ID (e.g. CC-2026), room, or issue..." />
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${statuses.map(st => `
            <button type="button" class="chip ${ui.problemFilter === st ? 'active' : ''}" data-pfilter="${st}" style="white-space:nowrap;">
              ${st}
            </button>
          `).join('')}
        </div>

        ${filtered.length === 0 ? `
          <div class="card" style="text-align:center;padding:28px 16px;">
            <div style="font-weight:700;color:var(--navy);margin-bottom:4px;">No matching complaints</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Try clearing your filter or submit a new campus issue.</div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="report-problem">Report New Problem</button>
          </div>
        ` : filtered.map(p => {
          const isSupported = p.supporters.includes(state.currentUser.id);
          return `
            <div class="problem-card">
              <div class="problem-meta">
                <span class="complaint-id">${esc(p.id)}</span>
                <span class="badge ${statusBadgeClass(p.status)}">${esc(p.status)}</span>
              </div>
              <h3 class="problem-title">${esc(p.title)}</h3>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(p.description)}</p>
              ${p.photoDataUrl ? `<img src="${p.photoDataUrl}" alt="Report photo" class="photo-preview" style="margin-bottom:8px;" />` : ''}
              <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--text-muted);">
                <span class="badge badge-navy">${esc(p.category)}</span>
                <span>📍 ${esc(p.location)}</span>
                <span>· ${esc(p.createdAt)}</span>
              </div>
              <div class="problem-footer">
                <button type="button" class="support-btn ${isSupported ? 'supported' : ''}" data-support-id="${esc(p.id)}">
                  ${icon('thumbUp')} ${isSupported ? 'Supported' : 'Support'} (${p.supporters.length})
                </button>
                <button type="button" class="btn btn-outline btn-sm" data-open-problem="${esc(p.id)}">
                  Track Status
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function openProblemDetailModal(problemId) {
    const p = state.problems.find(x => x.id === problemId);
    if (!p) return;
    const isSupported = p.supporters.includes(state.currentUser.id);

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span class="complaint-id">${esc(p.id)}</span>
        <span class="badge ${statusBadgeClass(p.status)}">${esc(p.status)}</span>
      </div>
      <h2 style="margin:0 0 6px;font-size:18px;color:var(--navy);">${esc(p.title)}</h2>
      <p style="margin:0 0 10px;font-size:13px;color:var(--text-muted);">${esc(p.description)}</p>
      ${p.photoDataUrl ? `<img src="${p.photoDataUrl}" alt="Attached evidence" class="photo-preview" style="margin-bottom:10px;" />` : ''}

      <div class="card" style="background:var(--bg-secondary);padding:11px;margin-bottom:12px;">
        <div style="font-size:12px;"><strong>Location:</strong> ${esc(p.location)}</div>
        <div style="font-size:12px;"><strong>Category:</strong> ${esc(p.category)}</div>
        <div style="font-size:12px;"><strong>Reported By:</strong> ${p.anonymous ? 'Anonymous Student' : esc(p.reporterName)}</div>
        <div style="font-size:12px;"><strong>Assigned To:</strong> ${esc(p.assignedTo || 'Unassigned')}</div>
        ${p.staffNote ? `<div style="font-size:12px;margin-top:4px;color:var(--navy);"><strong>Staff Update:</strong> ${esc(p.staffNote)}</div>` : ''}
      </div>

      <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:4px;">Live Tracking Timeline</div>
      <div class="timeline">
        ${(p.timeline || []).map(step => `
          <div class="timeline-step ${step.done ? 'done' : ''}">
            <span class="timeline-dot"></span>
            <div>
              <div style="font-size:13px;font-weight:700;color:${step.done ? 'var(--navy)' : 'var(--text-muted)'};">${esc(step.label)}</div>
              <div style="font-size:11px;color:var(--text-muted);">${esc(step.time)}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn ${isSupported ? 'btn-secondary' : 'btn-outline'} btn-sm" style="flex:1;" id="modalSupportBtn">
          ${icon('thumbUp')} ${isSupported ? 'Supported' : 'Support Issue'} (${p.supporters.length})
        </button>
        <button type="button" class="btn btn-primary btn-sm" id="modalCloseBtn">Close</button>
      </div>
    `, (sheet) => {
      sheet.querySelector('#modalCloseBtn').addEventListener('click', closeModal);
      sheet.querySelector('#modalSupportBtn').addEventListener('click', () => {
        toggleSupportProblem(p.id);
        openProblemDetailModal(p.id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     SCREEN 6: Skill Exchange Screen
     ------------------------------------------------------------------------ */
  function renderSkillsScreen() {
    const u = state.currentUser;
    const peers = state.students.filter(s => s.id !== u.id);
    const q = ui.skillSearch.trim().toLowerCase();

    // Smart Match: Peers who teach what you want to learn
    const smartMatches = peers.filter(p =>
      p.teaches.some(t => u.wants.includes(t))
    );

    const filteredPeers = peers.filter(p => {
      const catOk = ui.skillCategory === 'All' || p.teaches.includes(ui.skillCategory) || p.wants.includes(ui.skillCategory);
      const qOk = !q ||
        p.name.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.teaches.some(t => t.toLowerCase().includes(q)) ||
        p.wants.some(w => w.toLowerCase().includes(q));
      return catOk && qOk;
    });

    const incomingCount = state.learningRequests.filter(r => r.type === 'incoming' && r.status === 'Pending').length;

    return `
      ${topBarHtml({
        title: 'Skill Exchange',
        subtitle: 'Teach what you know · Learn what you love',
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" id="editMySkillsBtn">My Skills</button>`
      })}
      <div class="screen-pad">
        <div class="seg-tabs">
          <button type="button" class="seg-tab ${ui.skillsTab === 'discover' ? 'active' : ''}" data-stab="discover">Discover Peers</button>
          <button type="button" class="seg-tab ${ui.skillsTab === 'requests' ? 'active' : ''}" data-stab="requests">
            Requests ${incomingCount > 0 ? `(${incomingCount})` : ''}
          </button>
        </div>

        ${ui.skillsTab === 'requests' ? renderRequestsSubView() : `
          <!-- Your Skills Summary -->
          <div class="card" style="padding:12px;margin-bottom:12px;">
            <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:5px;">Skills I Can Teach</div>
            <div class="chip-row" style="margin-bottom:8px;">
              ${u.teaches.map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:5px;">Skills I Want to Learn</div>
            <div class="chip-row">
              ${u.wants.map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
            </div>
          </div>

          <!-- Smart Match Suggestion -->
          ${smartMatches.length > 0 ? `
            <div class="smart-match-banner">
              <div style="font-size:10px;font-weight:800;letter-spacing:0.07em;text-transform:uppercase;color:#6EE7B7;margin-bottom:4px;">
                Smart Skill Match For You
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div>
                  <div style="font-size:14px;font-weight:700;">${esc(smartMatches[0].name)} teaches ${esc(smartMatches[0].teaches[0])}</div>
                  <div style="font-size:11.5px;opacity:0.86;">And wants ${esc(smartMatches[0].wants[0])}</div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" data-open-student="${esc(smartMatches[0].id)}">Connect</button>
              </div>
            </div>
          ` : ''}

          <div class="search-box">
            <span class="search-box-icon">${icon('search')}</span>
            <input type="text" id="skillSearchInput" value="${esc(ui.skillSearch)}" placeholder="Search Python, Design, Music, or student name..." />
          </div>

          <div class="h-scroll" style="margin-bottom:12px;">
            <button type="button" class="chip ${ui.skillCategory === 'All' ? 'active' : ''}" data-scat="All" style="white-space:nowrap;">All Categories</button>
            ${Data.SKILL_CATEGORIES.map(cat => `
              <button type="button" class="chip ${ui.skillCategory === cat ? 'active' : ''}" data-scat="${esc(cat)}" style="white-space:nowrap;">
                ${esc(cat)}
              </button>
            `).join('')}
          </div>

          ${filteredPeers.length === 0 ? `
            <div class="card" style="text-align:center;padding:24px;">
              <div style="font-weight:700;color:var(--navy);">No students matched that skill</div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Try another keyword or clear the category filter.</div>
            </div>
          ` : filteredPeers.map(st => `
            <div class="student-card">
              <div style="display:flex;gap:11px;align-items:center;margin-bottom:8px;">
                <span class="avatar" style="background:${esc(st.avatarColor)};">${esc(st.initials)}</span>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span style="font-size:15px;font-weight:700;color:var(--navy);">${esc(st.name)}</span>
                    ${st.availableNow ? '<span class="badge badge-resolved" style="font-size:10px;padding:2px 7px;">Available</span>' : ''}
                  </div>
                  <div style="font-size:12px;color:var(--text-muted);">${esc(st.department)} · ${esc(st.year)}</div>
                </div>
                <div style="text-align:right;font-size:11px;font-weight:700;color:var(--navy);">★ ${st.rating}<br><span style="color:var(--text-muted);font-weight:500;">${st.sessionsCompleted} sessions</span></div>
              </div>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--text-muted);">${esc(st.bio)}</p>
              <div style="font-size:11px;font-weight:700;color:var(--green-dark);margin-bottom:4px;">Teaches:</div>
              <div class="chip-row" style="margin-bottom:7px;">
                ${st.teaches.map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
              </div>
              <div style="font-size:11px;font-weight:700;color:var(--navy);margin-bottom:4px;">Wants to Learn:</div>
              <div class="chip-row" style="margin-bottom:10px;">
                ${st.wants.map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" style="flex:1;" data-open-student="${esc(st.id)}">View Profile</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-request-student="${esc(st.id)}">Request Session</button>
              </div>
            </div>
          `).join('')}
        `}
      </div>
    `;
  }

  function renderRequestsSubView() {
    const incoming = state.learningRequests.filter(r => r.type === 'incoming');
    const outgoing = state.learningRequests.filter(r => r.type === 'outgoing');

    return `
      <div class="section-header" style="margin-top:4px;">
        <h3 class="section-title">Incoming Requests (${incoming.length})</h3>
      </div>
      ${incoming.length === 0 ? `<div class="card"><div style="font-size:13px;color:var(--text-muted);">No incoming requests right now.</div></div>` : incoming.map(r => `
        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span class="avatar avatar-sm" style="background:${esc(r.fromColor || '#173B59')};">${esc(r.fromInitials || 'ST')}</span>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;color:var(--navy);">${esc(r.fromName)}</div>
              <div style="font-size:11px;color:var(--text-muted);">${esc(r.fromDept || '')} · ${esc(r.createdAt)}</div>
            </div>
            <span class="badge ${r.status === 'Accepted' ? 'badge-resolved' : r.status === 'Declined' ? 'badge-pending' : 'badge-navy'}">${esc(r.status)}</span>
          </div>
          <div style="font-size:12px;margin-bottom:6px;">
            <strong>Wants:</strong> ${esc(r.skillRequested)} · <strong>Offers:</strong> ${esc(r.skillOffered)}
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">📅 ${esc(r.slot)} · ${esc(r.mode)}</div>
          <p style="margin:0 0 10px;font-size:12.5px;background:var(--bg-secondary);padding:8px 10px;border-radius:10px;">"${esc(r.note)}"</p>
          ${r.status === 'Pending' ? `
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-req-action="accept" data-req-id="${esc(r.id)}">Accept Session</button>
              <button type="button" class="btn btn-danger-soft btn-sm" style="flex:1;" data-req-action="reject" data-req-id="${esc(r.id)}">Decline</button>
            </div>
          ` : `<div style="font-size:12px;font-weight:700;color:var(--green-dark);">Session ${esc(r.status)}</div>`}
        </div>
      `).join('')}

      <div class="section-header">
        <h3 class="section-title">Sent Requests (${outgoing.length})</h3>
      </div>
      ${outgoing.length === 0 ? `<div class="card"><div style="font-size:13px;color:var(--text-muted);">You haven't sent any learning requests yet.</div></div>` : outgoing.map(r => `
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <div style="font-size:14px;font-weight:700;color:var(--navy);">To: ${esc(r.toName)}</div>
            <span class="badge ${r.status === 'Accepted' ? 'badge-resolved' : r.status === 'Declined' ? 'badge-pending' : 'badge-progress'}">${esc(r.status)}</span>
          </div>
          <div style="font-size:12px;margin-bottom:4px;"><strong>Learning:</strong> ${esc(r.skillRequested)} · <strong>Offering:</strong> ${esc(r.skillOffered)}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">📅 ${esc(r.slot)} · ${esc(r.mode)}</div>
          ${r.status === 'Pending' ? `
            <button type="button" class="btn btn-outline btn-sm btn-block" data-sim-reply="${esc(r.id)}">
              Simulate Peer Acceptance (Demo Response)
            </button>
          ` : r.status === 'Accepted' ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-resolved">Confirmed! ${esc(r.mode)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-arrange-req="${esc(r.id)}">Reschedule / Message</button>
            </div>
          ` : ''}
        </div>
      `).join('')}
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 7: Student Discovery & Profile Detail
     ------------------------------------------------------------------------ */
  function renderStudentProfileScreen() {
    const st = state.students.find(s => s.id === ui.selectedStudentId) || state.students[1];
    return `
      ${topBarHtml({ title: 'Student Profile', subtitle: st.department, backTo: 'skills' })}
      <div class="screen-pad">
        <div class="card" style="text-align:center;padding:20px 16px;">
          <div class="avatar avatar-lg" style="margin:0 auto 10px;background:${esc(st.avatarColor)};">${esc(st.initials)}</div>
          <h2 style="margin:0 0 4px;font-size:20px;color:var(--navy);">${esc(st.name)}</h2>
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">${esc(st.department)} · ${esc(st.year)}</div>
          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:12px;">
            <span class="badge badge-resolved">Verified Student</span>
            <span class="badge badge-navy">★ ${st.rating} (${st.sessionsCompleted} sessions)</span>
          </div>
          <p style="margin:0;font-size:13px;color:var(--text);">${esc(st.bio)}</p>
        </div>

        <div class="card">
          <div style="font-size:13px;font-weight:700;color:var(--green-dark);margin-bottom:7px;">Skills Offered (Can Teach)</div>
          <div class="chip-row" style="margin-bottom:14px;">
            ${st.teaches.map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
          </div>
          <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:7px;">Skills Wanted (Looking to Learn)</div>
          <div class="chip-row">
            ${st.wants.map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
          </div>
        </div>

        <button type="button" class="btn btn-secondary btn-block" style="margin-top:14px;" data-request-student="${esc(st.id)}">
          Send Learning Request to ${esc(st.name.split(' ')[0])}
        </button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 8: Learning Request Screen (Journey B)
     ------------------------------------------------------------------------ */
  function renderLearningRequestScreen() {
    const target = state.students.find(s => s.id === ui.requestTargetId) || state.students[1];
    const u = state.currentUser;

    return `
      ${topBarHtml({ title: 'Arrange Learning Session', subtitle: 'With ' + target.name, backTo: 'student-profile' })}
      <div class="screen-pad">
        <div class="card" style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <span class="avatar" style="background:${esc(target.avatarColor)};">${esc(target.initials)}</span>
          <div>
            <div style="font-size:15px;font-weight:700;color:var(--navy);">${esc(target.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">${esc(target.department)} · ${esc(target.year)}</div>
          </div>
        </div>

        <div class="card">
          <form id="learningRequestForm">
            <div class="form-group">
              <label class="form-label">Skill You Want to Learn</label>
              <select class="form-control" id="reqSkillWant">
                ${target.teaches.map(s => `<option>${esc(s)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Skill You Offer in Exchange</label>
              <select class="form-control" id="reqSkillOffer">
                ${u.teaches.map(s => `<option>${esc(s)}</option>`).join('')}
                <option>Open to help with coursework / notes</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Preferred Session Mode & Location</label>
              <select class="form-control" id="reqMode">
                <option>In-Person · Central Library Study Pod</option>
                <option>In-Person · Innovation Lab</option>
                <option>Online · Google Meet / Campus Video</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Preferred Day & Time</label>
              <input class="form-control" id="reqSlot" value="Tomorrow, 4:00 PM" required />
            </div>
            <div class="form-group">
              <label class="form-label">Introductory Message</label>
              <textarea class="form-control" id="reqNote" required>Hi ${esc(target.name.split(' ')[0])}! I'd love to learn ${esc(target.teaches[0])} from you and share ${esc(u.teaches[0] || 'my skills')} in exchange.</textarea>
            </div>
            <button type="submit" class="btn btn-secondary btn-block">Send Learning Request</button>
          </form>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 9: Game Zone Screen
     ------------------------------------------------------------------------ */
  function renderGameZoneScreen() {
    const ug = state.userGameStats;
    const challenge = Data.DAILY_CHALLENGES[0];
    const doneChallenge = ug.dailyCompletedIds.includes(challenge.id);
    const fair = Data.computeFairScore({
      matches: ug.matches,
      wins: ug.wins,
      weeklyBonus: ug.weeklyBonus,
      bestScores: ug.bestScores
    });

    return `
      ${topBarHtml({
        title: 'Game Zone',
        subtitle: 'Optional study breaks · Fair skill scoring',
        rightHtml: `<button type="button" class="btn btn-primary btn-sm" data-nav="leaderboard">${icon('trophy')} Ranks</button>`
      })}
      <div class="screen-pad">
        <!-- Fair Play & Sample Notice -->
        <div class="card" style="background:linear-gradient(135deg,#173B59 0%,#23527A 100%);color:#fff;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="badge" style="background:rgba(255,255,255,0.18);color:#fff;">Daily Challenge</span>
            <span class="badge ${doneChallenge ? 'badge-resolved' : 'badge-pending'}">${doneChallenge ? 'Completed (+40 pts)' : '+' + challenge.rewardPts + ' Fair Pts'}</span>
          </div>
          <div style="font-size:16px;font-weight:800;margin-bottom:3px;">${esc(challenge.title)}</div>
          <div style="font-size:12.5px;opacity:0.88;margin-bottom:10px;">${esc(challenge.targetDesc)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="font-size:12px;">Your Fair Score: <strong>${fair.total} pts</strong></div>
            <button type="button" class="btn btn-secondary btn-sm" data-play-game="${esc(challenge.gameId)}">Play Challenge</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 class="section-title" style="margin:0;">6 Lightweight Campus Games</h3>
          <span style="font-size:11px;color:var(--text-muted);font-weight:600;">Win-rate + Best score</span>
        </div>

        <div class="game-grid">
          ${Games.GAMES_META.map(g => `
            <button type="button" class="game-tile" data-play-game="${esc(g.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
                <span class="game-icon-pill" style="background:${esc(g.color)};">${icon(g.icon)}</span>
                <span class="badge badge-navy" style="font-size:10px;">Best: ${ug.bestScores[g.id] || 0}</span>
              </div>
              <div>
                <div style="font-size:14px;font-weight:800;color:var(--navy);margin-top:4px;">${esc(g.name)}</div>
                <div style="font-size:11px;color:var(--text-muted);">${esc(g.desc)}</div>
              </div>
              <div style="font-size:11px;font-weight:700;color:var(--green-dark);">${esc(g.category)} · Play →</div>
            </button>
          `).join('')}
        </div>

        <!-- Achievements Preview -->
        <div class="section-header">
          <h3 class="section-title">Your Achievement Badges</h3>
        </div>
        <div class="chip-row">
          ${Data.ACHIEVEMENTS_CATALOG.map(b => {
            const unlocked = ug.badges.includes(b.id);
            return `
              <span class="badge ${unlocked ? 'badge-resolved' : 'badge-sample'}" title="${esc(b.desc)}">
                ${unlocked ? '★' : '🔒'} ${esc(b.name)}
              </span>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 10: Individual Game Screen (Journey C)
     ------------------------------------------------------------------------ */
  function renderPlayGameScreen() {
    const meta = Games.GAMES_META.find(g => g.id === ui.activeGameId) || Games.GAMES_META[0];
    const best = state.userGameStats.bestScores[meta.id] || 0;

    return `
      ${topBarHtml({
        title: meta.name,
        subtitle: `Personal Best: ${best}`,
        backTo: 'games',
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" data-nav="leaderboard">${icon('trophy')} Board</button>`
      })}
      <div class="screen-pad">
        <div id="activeGameMount"></div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 11: Gaming Leaderboard (Fair Scoring + Sample vs Live Clarity)
     ------------------------------------------------------------------------ */
  function renderLeaderboardScreen() {
    const players = Data.getCombinedLeaderboard(state, ui.lbTimeframe, ui.lbGame);
    const top3 = players.slice(0, 3);
    const myRank = players.findIndex(p => p.isCurrentUser) + 1;

    return `
      ${topBarHtml({ title: 'Gaming Leaderboard', subtitle: 'Fair skill-weighted college rankings', backTo: 'games' })}
      <div class="screen-pad">
        <div class="card" style="background:#F8FAFC;padding:11px 13px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge badge-sample">Sample Campus League</span>
            <span class="badge badge-live">Your Live Rank: #${myRank}</span>
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);">
            <strong>Fair Scoring:</strong> Combines personal bests across games, win-rate efficiency, and daily challenge bonuses — never raw spam counts. Sample peers are clearly labeled vs your live local score.
          </div>
        </div>

        <div class="seg-tabs">
          <button type="button" class="seg-tab ${ui.lbTimeframe === 'weekly' ? 'active' : ''}" data-lbtf="weekly">Weekly Rankings</button>
          <button type="button" class="seg-tab ${ui.lbTimeframe === 'alltime' ? 'active' : ''}" data-lbtf="alltime">All-Time Rankings</button>
        </div>

        <div class="h-scroll" style="margin-bottom:10px;">
          <button type="button" class="chip ${ui.lbGame === 'overall' ? 'active' : ''}" data-lbg="overall" style="white-space:nowrap;">Overall College</button>
          ${Games.GAMES_META.map(g => `
            <button type="button" class="chip ${ui.lbGame === g.id ? 'active' : ''}" data-lbg="${esc(g.id)}" style="white-space:nowrap;">
              ${esc(g.name)}
            </button>
          `).join('')}
        </div>

        <!-- Top 3 Podium -->
        ${top3.length >= 3 ? `
          <div class="podium-row">
            ${[top3[1], top3[0], top3[2]].map((pl, idx) => {
              const rankNum = idx === 1 ? 1 : (idx === 0 ? 2 : 3);
              return `
                <div class="podium-card ${rankNum === 1 ? 'rank-1' : ''}">
                  <div style="font-size:12px;font-weight:800;color:${rankNum === 1 ? '#D97706' : 'var(--text-muted)'};">#${rankNum}</div>
                  <div class="avatar avatar-sm" style="margin:5px auto;background:${esc(pl.avatarColor)};">${esc(pl.initials)}</div>
                  <div style="font-size:12px;font-weight:700;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pl.name.split(' ')[0])}</div>
                  <div style="font-size:12px;font-weight:800;color:var(--green-dark);">${pl.gameScore} pts</div>
                  <span class="badge ${pl.isSample ? 'badge-sample' : 'badge-live'}" style="font-size:9px;padding:1px 5px;margin-top:3px;">${pl.isSample ? 'Sample' : 'Live You'}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- Full Ranked List -->
        ${players.map((pl, idx) => `
          <div class="lb-row ${pl.isCurrentUser ? 'is-me' : ''}">
            <div style="width:24px;font-weight:800;font-size:14px;color:var(--navy);text-align:center;">#${idx + 1}</div>
            <span class="avatar avatar-sm" style="background:${esc(pl.avatarColor)};">${esc(pl.initials)}</span>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(pl.name)}</span>
                <span class="badge ${pl.isSample ? 'badge-sample' : 'badge-live'}" style="font-size:9px;padding:1px 6px;">${pl.isSample ? 'Sample' : 'Live'}</span>
              </div>
              <div style="font-size:11px;color:var(--text-muted);">
                ${esc(pl.department)} · ${pl.wins}W / ${pl.matches}M (${pl.fair.winRatePct}%) · ${pl.badges.length} badges
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:14px;font-weight:800;color:var(--green-dark);">${pl.gameScore}</div>
              <div style="font-size:10px;color:var(--text-muted);">${ui.lbGame === 'overall' ? 'Fair Pts' : 'Best'}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 12: Notifications Screen
     ------------------------------------------------------------------------ */
  function renderNotificationsScreen() {
    return `
      ${topBarHtml({
        title: 'Notifications',
        subtitle: `${unreadNotifCount()} unread updates`,
        backTo: 'home',
        rightHtml: `<button type="button" class="btn btn-ghost btn-sm" id="markAllReadBtn">Mark all read</button>`
      })}
      <div class="screen-pad">
        ${state.notifications.map(n => `
          <div class="card" style="cursor:pointer;${!n.read ? 'border-left:4px solid var(--green);' : ''}" data-notif-id="${esc(n.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span style="font-size:13.5px;font-weight:700;color:var(--navy);">${esc(n.title)}</span>
              <span style="font-size:11px;color:var(--text-muted);">${esc(n.time)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--text-muted);">${esc(n.body)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 13: Student Profile Screen
     ------------------------------------------------------------------------ */
  function renderProfileScreen() {
    const u = state.currentUser;
    const ug = state.userGameStats;
    const myReportsCount = state.problems.filter(p => p.reporterId === u.id).length;
    const fair = Data.computeFairScore({ matches: ug.matches, wins: ug.wins, weeklyBonus: ug.weeklyBonus, bestScores: ug.bestScores });

    return `
      ${topBarHtml({
        title: 'Student Profile',
        subtitle: u.rollNo,
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" data-nav="admin">Staff Admin</button>`
      })}
      <div class="screen-pad">
        <div class="card" style="text-align:center;padding:20px 16px;">
          <div class="avatar avatar-lg" style="margin:0 auto 10px;background:${esc(u.avatarColor)};">${esc(u.initials)}</div>
          <h2 style="margin:0 0 3px;font-size:20px;color:var(--navy);">${esc(u.name)}</h2>
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">${esc(u.department)} · ${esc(u.year)}</div>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-resolved">Verified Contributor</span>
            <span class="badge badge-navy">${esc(u.email)}</span>
          </div>
        </div>

        <div class="stat-grid-2" style="margin-top:12px;">
          <div class="stat-box">
            <div class="stat-val">${myReportsCount}</div>
            <div class="stat-lbl">Campus Reports Filed</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--green-dark);">${fair.total}</div>
            <div class="stat-lbl">Fair Gaming Score</div>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 class="section-title" style="margin:0;">My Skill Exchange Profile</h3>
            <button type="button" class="section-link" id="profileEditSkillsBtn">Edit</button>
          </div>
          <div style="font-size:12px;font-weight:700;color:var(--green-dark);margin-bottom:4px;">Skills I Can Teach</div>
          <div class="chip-row" style="margin-bottom:10px;">
            ${u.teaches.map(s => `<span class="chip chip-skill-teach">${esc(s)}</span>`).join('')}
          </div>
          <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:4px;">Skills I Want to Learn</div>
          <div class="chip-row">
            ${u.wants.map(s => `<span class="chip chip-skill-learn">${esc(s)}</span>`).join('')}
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin:0 0 10px;">Game Statistics & Badges</h3>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">
            Matches: <strong>${ug.matches}</strong> · Wins: <strong>${ug.wins}</strong> · Win Rate: <strong>${fair.winRatePct}%</strong>
          </div>
          <div class="chip-row">
            ${ug.badges.map(id => {
              const b = Data.ACHIEVEMENTS_CATALOG.find(x => x.id === id);
              return b ? `<span class="badge badge-resolved">★ ${esc(b.name)}</span>` : '';
            }).join('')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-primary btn-block" data-nav="admin">Open Administration Dashboard</button>
          <button type="button" class="btn btn-outline btn-block" id="resetDemoBtn">Reset Demo Sample Data</button>
          <button type="button" class="btn btn-danger-soft btn-block" id="logoutBtn">Log Out</button>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCREEN 14: Administration Dashboard (Authorized Staff View)
     ------------------------------------------------------------------------ */
  function renderAdminScreen() {
    const total = state.problems.length;
    const pending = state.problems.filter(p => p.status === 'Pending').length;
    const inProg = state.problems.filter(p => p.status === 'In Progress').length;
    const resolved = state.problems.filter(p => p.status === 'Resolved').length;
    const rate = total ? Math.round((resolved / total) * 100) : 0;

    // Category breakdown
    const catCounts = {};
    state.problems.forEach(p => { catCounts[p.category] = (catCounts[p.category] || 0) + 1; });

    const list = state.problems.filter(p => ui.adminStatusFilter === 'All' || p.status === ui.adminStatusFilter);

    return `
      ${topBarHtml({
        title: 'Administration Dashboard',
        subtitle: 'Campus Staff Issue Management',
        rightHtml: `<button type="button" class="btn btn-outline btn-sm" id="exitAdminBtn">Student View</button>`
      })}
      <div class="screen-pad">
        <div class="stat-grid-2">
          <div class="stat-box">
            <div class="stat-val">${total}</div>
            <div class="stat-lbl">Total Reports</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--green-dark);">${rate}%</div>
            <div class="stat-lbl">Resolution Rate (${resolved} Done)</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--amber);">${pending}</div>
            <div class="stat-lbl">Pending Triage</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--blue);">${inProg}</div>
            <div class="stat-lbl">In Progress</div>
          </div>
        </div>

        <!-- Campus Analytics Bar Breakdown -->
        <div class="card" style="margin-bottom:14px;">
          <h3 class="section-title" style="margin:0 0 10px;">Issues by Category</h3>
          ${Object.entries(catCounts).map(([cat, count]) => `
            <div class="bar-row">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
                <span>${esc(cat)}</span>
                <span>${count}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${Math.round((count / total) * 100)}%;"></div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="h-scroll" style="margin-bottom:12px;">
          ${['All', 'Pending', 'In Progress', 'Resolved'].map(st => `
            <button type="button" class="chip ${ui.adminStatusFilter === st ? 'active' : ''}" data-afilter="${st}" style="white-space:nowrap;">${st}</button>
          `).join('')}
        </div>

        ${list.map(p => `
          <div class="problem-card">
            <div class="problem-meta">
              <span class="complaint-id">${esc(p.id)}</span>
              <span class="badge ${statusBadgeClass(p.status)}">${esc(p.status)}</span>
            </div>
            <div class="problem-title">${esc(p.title)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
              📍 ${esc(p.location)} · ${p.supporters.length} student votes
            </div>

            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label" style="font-size:11px;">Assign Responsibility</label>
              <select class="form-control" style="padding:8px 10px;font-size:12.5px;" data-assign-id="${esc(p.id)}">
                ${Data.STAFF_TEAMS.map(team => `<option ${p.assignedTo === team ? 'selected' : ''}>${esc(team)}</option>`).join('')}
              </select>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:11px;">Update Status</label>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
                ${['Pending', 'In Progress', 'Resolved'].map(st => `
                  <button type="button"
                    class="btn btn-sm ${p.status === st ? (st === 'Resolved' ? 'btn-secondary' : 'btn-primary') : 'btn-outline'}"
                    data-admin-status="${st}" data-pid="${esc(p.id)}">
                    ${st}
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
     Interactive Actions & Event Binding
     ------------------------------------------------------------------------ */
  function toggleSupportProblem(problemId) {
    const p = state.problems.find(x => x.id === problemId);
    if (!p) return;
    const uid = state.currentUser.id;
    const idx = p.supporters.indexOf(uid);
    if (idx >= 0) {
      p.supporters.splice(idx, 1);
      showToast('Removed support vote');
    } else {
      p.supporters.push(uid);
      showToast(`Supported ${p.id}! (${p.supporters.length} votes)`);
    }
    persist();
  }

  function openEditMySkillsModal() {
    const u = state.currentUser;
    openModal(`
      <h2 style="margin:0 0 6px;font-size:18px;color:var(--navy);">Edit Your Skills</h2>
      <p style="margin:0 0 12px;font-size:12px;color:var(--text-muted);">Tap skills to toggle what you teach and what you want to learn.</p>

      <div style="font-size:12px;font-weight:700;color:var(--green-dark);margin-bottom:6px;">Skills I Can Teach</div>
      <div class="chip-row" style="margin-bottom:14px;" id="teachPickRow">
        ${Data.SKILL_CATEGORIES.map(s => `
          <button type="button" class="chip ${u.teaches.includes(s) ? 'active' : ''}" data-pick-teach="${esc(s)}">${esc(s)}</button>
        `).join('')}
      </div>

      <div style="font-size:12px;font-weight:700;color:var(--navy);margin-bottom:6px;">Skills I Want to Learn</div>
      <div class="chip-row" style="margin-bottom:16px;" id="learnPickRow">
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
          btn.classList.toggle('active', u.teaches.includes(sk));
        });
      });
      sheet.querySelectorAll('[data-pick-learn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sk = btn.dataset.pickLearn;
          const idx = u.wants.indexOf(sk);
          if (idx >= 0 && u.wants.length > 1) u.wants.splice(idx, 1);
          else if (idx < 0) u.wants.push(sk);
          btn.classList.toggle('active', u.wants.includes(sk));
        });
      });
      sheet.querySelector('#saveSkillsDoneBtn').addEventListener('click', () => {
        persist();
        closeModal();
        showToast('Skill profile updated!');
        render();
      });
    });
  }

  function handleGameFinish(gameId, score, won, summaryText) {
    const ug = state.userGameStats;
    ug.matches += 1;
    if (won) ug.wins += 1;

    const prevBest = ug.bestScores[gameId] || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) ug.bestScores[gameId] = score;

    unlockBadge('first_game');
    if (won && ['chess', 'sudoku', '2048'].includes(gameId)) unlockBadge('puzzle_mind');
    if ((gameId === 'flappy' && score >= 10) || (gameId === 'snake' && score >= 100)) unlockBadge('arcade_ace');

    // Check Daily Challenges
    Data.DAILY_CHALLENGES.forEach(dc => {
      if (dc.gameId === gameId && score >= dc.targetScore && !ug.dailyCompletedIds.includes(dc.id)) {
        ug.dailyCompletedIds.push(dc.id);
        ug.weeklyBonus += dc.rewardPts;
        unlockBadge('daily_champ');
        addNotification('game', `Daily Challenge Complete: ${dc.title}!`, `You earned +${dc.rewardPts} Fair Play Bonus points.`, 'leaderboard');
      }
    });

    const meta = Games.GAMES_META.find(g => g.id === gameId);
    ug.history.unshift({
      game: meta ? meta.name : gameId,
      score,
      result: summaryText || (won ? 'Victory' : 'Completed'),
      time: 'Just now'
    });
    if (ug.history.length > 10) ug.history.length = 10;

    if (isNewBest) {
      addActivity('trophy', '#F59E0B', `${state.currentUser.name} set a new personal best of ${score} in ${meta ? meta.name : gameId}`);
    }
    persist();

    const lb = Data.getCombinedLeaderboard(state, 'weekly', 'overall');
    const rank = lb.findIndex(p => p.isCurrentUser) + 1;

    openModal(`
      <div style="text-align:center;">
        <div class="badge ${isNewBest ? 'badge-resolved' : 'badge-navy'}" style="margin-bottom:8px;">
          ${isNewBest ? 'New Personal Best!' : 'Match Recorded'}
        </div>
        <h2 style="margin:0 0 4px;font-size:20px;color:var(--navy);">${esc(meta ? meta.name : gameId)}</h2>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">${esc(summaryText || 'Great round!')}</p>

        <div class="stat-grid-2">
          <div class="stat-box">
            <div class="stat-val">${score}</div>
            <div class="stat-lbl">Round Score</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="color:var(--green-dark);">#${rank}</div>
            <div class="stat-lbl">Your Live Rank</div>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-top:6px;">
          <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="gmPlayAgainBtn">Play Again</button>
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="gmViewLbBtn">View Leaderboard</button>
        </div>
      </div>
    `, (sheet) => {
      sheet.querySelector('#gmPlayAgainBtn').addEventListener('click', () => {
        closeModal();
        render();
      });
      sheet.querySelector('#gmViewLbBtn').addEventListener('click', () => {
        closeModal();
        navigate('leaderboard');
      });
    });
  }

  function bindScreenEvents() {
    // Screen 1: Login
    const loginForm = viewport.querySelector('#loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast(`Welcome back, ${state.currentUser.name.split(' ')[0]}!`);
      });
      viewport.querySelector('#demoStudentBtn').addEventListener('click', () => {
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast('Signed in as Aarav Sharma (Student Demo)');
      });
      viewport.querySelector('#demoAdminBtn').addEventListener('click', () => {
        state.isAuthenticated = true;
        state.role = 'admin';
        persist();
        navigate('admin');
        showToast('Signed in to Staff Administration Dashboard');
      });
    }

    // Screen 2: Register
    const regForm = viewport.querySelector('#registerForm');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = viewport.querySelector('#regName').value.trim();
        const dept = viewport.querySelector('#regDept').value;
        const year = viewport.querySelector('#regYear').value;
        const email = viewport.querySelector('#regEmail').value.trim();
        const roll = viewport.querySelector('#regRoll').value.trim();
        const teach = viewport.querySelector('#regTeach').value;
        const learn = viewport.querySelector('#regLearn').value;
        const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'ST';

        state.currentUser = {
          id: 'stu_' + Date.now(),
          name,
          email,
          rollNo: roll,
          department: dept,
          year,
          avatarColor: '#173B59',
          initials,
          bio: `${year} ${dept} student on CampusCircle.`,
          teaches: [teach],
          wants: [learn],
          sessionsCompleted: 0,
          rating: 5.0,
          availableNow: true,
          verified: true
        };
        state.isAuthenticated = true;
        state.role = 'student';
        persist();
        navigate('home');
        showToast(`Account created! Welcome to CampusCircle, ${name.split(' ')[0]}!`);
      });
    }

    // Home quick jumps
    viewport.querySelectorAll('[data-jump-skill]').forEach(el => {
      el.addEventListener('click', () => {
        ui.skillCategory = el.dataset.jumpSkill;
        ui.skillsTab = 'discover';
        navigate('skills');
      });
    });

    // Open Problem Detail Modal
    viewport.querySelectorAll('[data-open-problem]').forEach(el => {
      el.addEventListener('click', () => openProblemDetailModal(el.dataset.openProblem));
    });

    // Support / Upvote Problem
    viewport.querySelectorAll('[data-support-id]').forEach(el => {
      el.addEventListener('click', () => {
        toggleSupportProblem(el.dataset.supportId);
        render();
      });
    });

    // Problem filters & search
    const probSearch = viewport.querySelector('#problemSearchInput');
    if (probSearch) {
      probSearch.addEventListener('input', () => {
        ui.problemSearch = probSearch.value;
        render();
        const restored = viewport.querySelector('#problemSearchInput');
        if (restored) { restored.focus(); restored.setSelectionRange(restored.value.length, restored.value.length); }
      });
    }
    viewport.querySelectorAll('[data-pfilter]').forEach(btn => {
      btn.addEventListener('click', () => { ui.problemFilter = btn.dataset.pfilter; render(); });
    });

    // Screen 4: Report Problem Form
    const reportForm = viewport.querySelector('#reportProblemForm');
    if (reportForm) {
      const titleInput = viewport.querySelector('#probTitle');
      const catSelect = viewport.querySelector('#probCategory');
      const aiHint = viewport.querySelector('#aiCategoryHint');
      const photoInput = viewport.querySelector('#probPhotoInput');

      titleInput.addEventListener('input', () => {
        const suggested = Data.suggestProblemCategory(titleInput.value);
        if (suggested) {
          catSelect.value = suggested;
          aiHint.textContent = `Smart Suggestion: Categorized as "${suggested}"`;
        } else {
          aiHint.textContent = '';
        }
      });

      photoInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          ui.draftPhotoDataUrl = reader.result;
          viewport.querySelector('#photoPreviewWrap').innerHTML = `<img src="${ui.draftPhotoDataUrl}" alt="Preview" class="photo-preview" />`;
          showToast('Photo attached to report');
        };
        reader.readAsDataURL(file);
      });

      viewport.querySelector('#samplePhotoBtn').addEventListener('click', () => {
        // Lightweight inline SVG campus snapshot data URL
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect width="400" height="200" fill="#173B59"/><rect x="30" y="30" width="340" height="140" rx="12" fill="#245780"/><circle cx="200" cy="85" r="28" fill="#20A477"/><path d="M185 85h30M200 70v30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="200" y="142" font-family="sans-serif" font-size="16" font-weight="bold" fill="#fff" text-anchor="middle">Campus Photo Evidence Attached</text></svg>`;
        ui.draftPhotoDataUrl = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
        viewport.querySelector('#photoPreviewWrap').innerHTML = `<img src="${ui.draftPhotoDataUrl}" alt="Sample Campus Photo" class="photo-preview" />`;
        showToast('Sample campus photo attached');
      });

      reportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = titleInput.value.trim();
        const category = catSelect.value;
        const location = viewport.querySelector('#probLocation').value;
        const description = viewport.querySelector('#probDesc').value.trim();
        const anonymous = viewport.querySelector('#probAnon').checked;
        const newId = 'CC-2026-' + Math.floor(2000 + Math.random() * 7999);

        const newProb = {
          id: newId,
          title,
          description,
          category,
          location,
          status: 'Pending',
          assignedTo: 'Unassigned',
          staffNote: 'Awaiting staff triage.',
          anonymous,
          reporterId: state.currentUser.id,
          reporterName: anonymous ? 'Anonymous Student' : state.currentUser.name,
          supporters: [state.currentUser.id],
          photoDataUrl: ui.draftPhotoDataUrl,
          createdAt: 'Just now',
          timeline: [
            { label: 'Report Submitted', time: 'Just now', done: true },
            { label: 'Staff Assignment', time: 'Pending', done: false },
            { label: 'Repair In Progress', time: 'Waiting', done: false },
            { label: 'Resolved & Verified', time: 'Waiting', done: false }
          ]
        };

        state.problems.unshift(newProb);
        ui.draftPhotoDataUrl = null;
        unlockBadge('first_report');
        addNotification('problem', `Complaint Filed: ${newId}`, `"${title}" is now Pending review.`, 'problems');
        addActivity('wrench', '#173B59', `${anonymous ? 'A student' : state.currentUser.name} reported "${title}" (${newId})`);
        persist();

        openModal(`
          <div style="text-align:center;">
            <div style="width:52px;height:52px;border-radius:16px;background:var(--green-soft);color:var(--green-dark);display:flex;align-items:center;justify-content:center;margin:0 auto 10px;">
              ${icon('check')}
            </div>
            <h2 style="margin:0 0 6px;font-size:19px;color:var(--navy);">Report Submitted!</h2>
            <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">Your unique CampusCircle Complaint ID has been generated:</p>
            <div style="font-size:20px;font-weight:800;color:var(--navy);background:var(--navy-soft);padding:10px 16px;border-radius:12px;letter-spacing:0.04em;margin-bottom:14px;">
              ${esc(newId)}
            </div>
            <button type="button" class="btn btn-primary btn-block" id="goTrackBtn">Track Status Now</button>
          </div>
        `, (sheet) => {
          sheet.querySelector('#goTrackBtn').addEventListener('click', () => {
            closeModal();
            ui.problemFilter = 'All';
            navigate('problems');
          });
        });
      });
    }

    // Screen 6: Skill Exchange
    viewport.querySelectorAll('[data-stab]').forEach(btn => {
      btn.addEventListener('click', () => { ui.skillsTab = btn.dataset.stab; render(); });
    });
    viewport.querySelectorAll('[data-scat]').forEach(btn => {
      btn.addEventListener('click', () => { ui.skillCategory = btn.dataset.scat; render(); });
    });
    const skillSearch = viewport.querySelector('#skillSearchInput');
    if (skillSearch) {
      skillSearch.addEventListener('input', () => {
        ui.skillSearch = skillSearch.value;
        render();
        const restored = viewport.querySelector('#skillSearchInput');
        if (restored) { restored.focus(); restored.setSelectionRange(restored.value.length, restored.value.length); }
      });
    }
    const editSkillsBtn = viewport.querySelector('#editMySkillsBtn') || viewport.querySelector('#profileEditSkillsBtn');
    if (editSkillsBtn) editSkillsBtn.addEventListener('click', openEditMySkillsModal);

    viewport.querySelectorAll('[data-open-student]').forEach(btn => {
      btn.addEventListener('click', () => navigate('student-profile', { studentId: btn.dataset.openStudent }));
    });
    viewport.querySelectorAll('[data-request-student]').forEach(btn => {
      btn.addEventListener('click', () => navigate('learning-request', { requestTargetId: btn.dataset.requestStudent }));
    });

    // Accept / Reject incoming learning requests
    viewport.querySelectorAll('[data-req-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const req = state.learningRequests.find(r => r.id === btn.dataset.reqId);
        if (!req) return;
        const accepted = btn.dataset.reqAction === 'accept';
        req.status = accepted ? 'Accepted' : 'Declined';
        unlockBadge('skill_mentor');
        addActivity('sparkles', '#20A477', `${state.currentUser.name} ${accepted ? 'accepted' : 'declined'} ${req.fromName}'s skill session`);
        persist();
        showToast(accepted ? `Session with ${req.fromName} accepted!` : 'Request declined');
        render();
      });
    });

    // Simulate peer response for Journey B demo
    viewport.querySelectorAll('[data-sim-reply]').forEach(btn => {
      btn.addEventListener('click', () => {
        const req = state.learningRequests.find(r => r.id === btn.dataset.simReply);
        if (!req) return;
        req.status = 'Accepted';
        addNotification('skill', `${req.toName} Accepted Your Request!`, `Your ${req.skillRequested} session is confirmed for ${req.slot}.`, 'skills');
        addActivity('sparkles', '#20A477', `${req.toName} accepted ${state.currentUser.name}'s ${req.skillRequested} request`);
        persist();
        showToast(`${req.toName} accepted your learning request!`);
        render();
      });
    });

    // Arrange / Reschedule accepted learning session
    viewport.querySelectorAll('[data-arrange-req]').forEach(btn => {
      btn.addEventListener('click', () => {
        const req = state.learningRequests.find(r => r.id === btn.dataset.arrangeReq);
        if (!req) return;
        openModal(`
          <h2 style="margin:0 0 4px;font-size:18px;color:var(--navy);">Coordinate Session</h2>
          <p style="margin:0 0 12px;font-size:12px;color:var(--text-muted);">Update meetup spot or time with ${esc(req.toName || req.fromName)}</p>
          <form id="rescheduleForm">
            <div class="form-group">
              <label class="form-label">Session Mode / Campus Spot</label>
              <input class="form-control" id="reschedMode" value="${esc(req.mode)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Day & Time</label>
              <input class="form-control" id="reschedSlot" value="${esc(req.slot)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Quick Note</label>
              <input class="form-control" id="reschedNote" placeholder="e.g. Bringing my laptop, meet near Pod 2!" />
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-outline btn-sm" id="reschedCancelBtn" style="flex:1;">Cancel</button>
              <button type="submit" class="btn btn-secondary btn-sm" style="flex:1;">Save Update</button>
            </div>
          </form>
        `, (sheet) => {
          sheet.querySelector('#reschedCancelBtn').addEventListener('click', closeModal);
          sheet.querySelector('#rescheduleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            req.mode = sheet.querySelector('#reschedMode').value.trim();
            req.slot = sheet.querySelector('#reschedSlot').value.trim();
            const note = sheet.querySelector('#reschedNote').value.trim();
            if (note) req.note = note;
            persist();
            closeModal();
            showToast('Session details updated!');
            render();
          });
        });
      });
    });

    // Screen 8: Send Learning Request Form
    const lrForm = viewport.querySelector('#learningRequestForm');
    if (lrForm) {
      lrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const target = state.students.find(s => s.id === ui.requestTargetId) || state.students[1];
        const skillRequested = viewport.querySelector('#reqSkillWant').value;
        const skillOffered = viewport.querySelector('#reqSkillOffer').value;
        const mode = viewport.querySelector('#reqMode').value;
        const slot = viewport.querySelector('#reqSlot').value.trim();
        const note = viewport.querySelector('#reqNote').value.trim();

        state.learningRequests.unshift({
          id: 'REQ-' + Math.floor(600 + Math.random() * 399),
          type: 'outgoing',
          fromId: state.currentUser.id,
          fromName: state.currentUser.name,
          toId: target.id,
          toName: target.name,
          toDept: `${target.department} · ${target.year}`,
          toInitials: target.initials,
          toColor: target.avatarColor,
          skillRequested,
          skillOffered,
          mode,
          slot,
          note,
          status: 'Pending',
          createdAt: 'Just now'
        });
        unlockBadge('skill_mentor');
        addNotification('skill', `Request Sent to ${target.name}`, `Waiting for confirmation on ${skillRequested} (${slot}).`, 'skills');
        persist();
        ui.skillsTab = 'requests';
        navigate('skills');
        showToast(`Learning request sent to ${target.name}!`);
      });
    }

    // Screen 9 & 10: Game Zone & Play Game
    viewport.querySelectorAll('[data-play-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('play-game', { gameId: btn.dataset.playGame });
      });
    });

    const gameMount = viewport.querySelector('#activeGameMount');
    if (gameMount) {
      Games.mount(ui.activeGameId, gameMount, {
        onGameFinish: handleGameFinish
      });
    }

    // Screen 11: Leaderboard filters
    viewport.querySelectorAll('[data-lbtf]').forEach(btn => {
      btn.addEventListener('click', () => { ui.lbTimeframe = btn.dataset.lbtf; render(); });
    });
    viewport.querySelectorAll('[data-lbg]').forEach(btn => {
      btn.addEventListener('click', () => { ui.lbGame = btn.dataset.lbg; render(); });
    });

    // Screen 12: Notifications
    const markReadBtn = viewport.querySelector('#markAllReadBtn');
    if (markReadBtn) {
      markReadBtn.addEventListener('click', () => {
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
        if (n.targetScreen === 'skills-requests') {
          ui.skillsTab = 'requests';
          navigate('skills');
        } else {
          navigate(n.targetScreen || 'home');
        }
      });
    });

    // Screen 13: Profile Actions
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
        showToast('Demo data reset to fresh state');
      });
    }

    // Screen 14: Admin Dashboard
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
        const p = state.problems.find(x => x.id === sel.dataset.assignId);
        if (!p) return;
        p.assignedTo = sel.value;
        p.staffNote = `Assigned to ${sel.value} by campus admin.`;
        if (p.timeline && p.timeline[1]) {
          p.timeline[1].label = `Assigned to ${sel.value}`;
          p.timeline[1].time = 'Just now';
          p.timeline[1].done = sel.value !== 'Unassigned';
        }
        persist();
        showToast(`Assigned ${p.id} to ${sel.value}`);
      });
    });
    viewport.querySelectorAll('[data-admin-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.problems.find(x => x.id === btn.dataset.pid);
        if (!p) return;
        const newStatus = btn.dataset.adminStatus;
        p.status = newStatus;
        if (p.timeline) {
          p.timeline[1].done = newStatus !== 'Pending' || p.assignedTo !== 'Unassigned';
          p.timeline[2].done = newStatus === 'In Progress' || newStatus === 'Resolved';
          p.timeline[2].time = p.timeline[2].done ? 'Just now' : 'Waiting';
          p.timeline[3].done = newStatus === 'Resolved';
          p.timeline[3].time = newStatus === 'Resolved' ? 'Just now' : 'Pending';
        }
        p.staffNote = newStatus === 'Resolved'
          ? `Issue resolved and verified by ${p.assignedTo || 'Campus Staff'}.`
          : `Status updated to ${newStatus} by Administration.`;

        addNotification('problem', `Update on ${p.id}`, `${p.title} is now marked "${newStatus}".`, 'problems');
        addActivity('wrench', newStatus === 'Resolved' ? '#20A477' : '#2563EB', `${p.id} status changed to ${newStatus}`);
        persist();
        showToast(`${p.id} updated to ${newStatus}`);
        render();
      });
    });
  }

  // Boot
  applyDesktopFramePref();
  render();
})();
