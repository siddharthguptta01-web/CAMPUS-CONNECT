/* ==========================================================================
   CampusCircle — Data Store, Sample Datasets & Persistence Layer
   ========================================================================== */
(function (global) {
  const STORAGE_KEY = 'campuscircle_state_v1';

  const SKILL_CATEGORIES = [
    'Programming and Coding',
    'Web Development',
    'Graphic Designing',
    'Video Editing',
    'Communication and Public Speaking',
    'Mathematics',
    'Photography',
    'Music',
    'Management'
  ];

  const PROBLEM_CATEGORIES = [
    'Classroom Facilities',
    'Projectors & AV',
    'Drinking Water',
    'Washrooms & Hygiene',
    'Lab Equipment',
    'Electricity & Power',
    'Academic & Admin'
  ];

  const STAFF_TEAMS = [
    'Unassigned',
    'Electrical Maintenance Team',
    'IT & AV Support Cell',
    'Campus Housekeeping Unit',
    'Plumbing & Water Works',
    'Lab Technical Staff',
    'Academic & Admin Office'
  ];

  const CAMPUS_LOCATIONS = [
    'Block A - Room 104',
    'Block A - Room 208',
    'Block B - Lecture Hall 3',
    'Innovation Lab (2nd Floor)',
    'Computer Lab 1',
    'Electronics & IoT Lab',
    'Central Library - Ground Floor',
    'Main Auditorium',
    'Student Cafeteria',
    'Boys Hostel - Wing B',
    'Girls Hostel - Wing A'
  ];

  const ACHIEVEMENTS_CATALOG = [
    { id: 'first_report', name: 'Campus Guardian', desc: 'Submitted your first campus report', icon: 'shield', color: '#173B59' },
    { id: 'skill_mentor', name: 'Peer Mentor', desc: 'Sent or accepted a skill exchange request', icon: 'sparkles', color: '#20A477' },
    { id: 'first_game', name: 'Break Time', desc: 'Completed your first Game Zone match', icon: 'gamepad', color: '#3B82F6' },
    { id: 'daily_champ', name: 'Daily Challenger', desc: 'Beat a Daily Challenge target', icon: 'trophy', color: '#F59E0B' },
    { id: 'puzzle_mind', name: 'Logic Master', desc: 'Won a Chess, Sudoku, or 2048 round', icon: 'brain', color: '#8B5CF6' },
    { id: 'arcade_ace', name: 'Arcade Ace', desc: 'Scored 10+ in Flappy or Snake', icon: 'zap', color: '#EC4899' }
  ];

  const DAILY_CHALLENGES = [
    {
      id: 'dc_2048',
      gameId: '2048',
      title: '2048 Sprint',
      targetDesc: 'Reach a score of 600+ in 2048',
      targetScore: 600,
      rewardPts: 40
    },
    {
      id: 'dc_flappy',
      gameId: 'flappy',
      title: 'Campus Flyer',
      targetDesc: 'Pass 8 obstacles in Flappy Campus',
      targetScore: 8,
      rewardPts: 35
    },
    {
      id: 'dc_snake',
      gameId: 'snake',
      title: 'Snake Dash',
      targetDesc: 'Score 80+ points in Snake',
      targetScore: 80,
      rewardPts: 30
    }
  ];

  const SAMPLE_STUDENTS = [
    {
      id: 'stu_aarav',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campus.edu',
      rollNo: '25BCS1042',
      department: 'Computer Science (CSE)',
      year: '1st Year',
      avatarColor: '#173B59',
      initials: 'AS',
      bio: 'B.Tech CSE fresher passionate about Python automation, UI sketches, and helping peers debug their first programs.',
      teaches: ['Programming and Coding', 'Web Development'],
      wants: ['Graphic Designing', 'Communication and Public Speaking'],
      sessionsCompleted: 6,
      rating: 4.9,
      availableNow: true,
      verified: true
    },
    {
      id: 'stu_diya',
      name: 'Diya Nair',
      email: 'diya.nair@campus.edu',
      rollNo: '24BDS0811',
      department: 'AI & Data Science',
      year: '2nd Year',
      avatarColor: '#20A477',
      initials: 'DN',
      bio: 'Design club lead who loves Figma, posters, and brand kits. Looking to sharpen backend coding and Python!',
      teaches: ['Graphic Designing', 'Photography'],
      wants: ['Programming and Coding', 'Mathematics'],
      sessionsCompleted: 14,
      rating: 4.95,
      availableNow: true,
      verified: true
    },
    {
      id: 'stu_rohan',
      name: 'Rohan Kulkarni',
      email: 'rohan.k@campus.edu',
      rollNo: '23BEC0319',
      department: 'Electronics (ECE)',
      year: '3rd Year',
      avatarColor: '#2B5B84',
      initials: 'RK',
      bio: 'Debate society secretary & embedded systems tinkerer. Happy to coach stage confidence and technical presentations.',
      teaches: ['Communication and Public Speaking', 'Management'],
      wants: ['Web Development', 'Video Editing'],
      sessionsCompleted: 19,
      rating: 4.85,
      availableNow: true,
      verified: true
    },
    {
      id: 'stu_meera',
      name: 'Meera Joshi',
      email: 'meera.joshi@campus.edu',
      rollNo: '24BME0204',
      department: 'Mechanical (ME)',
      year: '2nd Year',
      avatarColor: '#0F766E',
      initials: 'MJ',
      bio: 'Campus media crew editor and acoustic guitarist. Let us jam or cut your next club promo reel!',
      teaches: ['Video Editing', 'Music'],
      wants: ['Photography', 'Programming and Coding'],
      sessionsCompleted: 11,
      rating: 4.8,
      availableNow: false,
      verified: true
    },
    {
      id: 'stu_kabir',
      name: 'Kabir Verma',
      email: 'kabir.v@campus.edu',
      rollNo: '25BCS1108',
      department: 'Computer Science (CSE)',
      year: '1st Year',
      avatarColor: '#1E40AF',
      initials: 'KV',
      bio: 'Math Olympiad finalist & Chess enthusiast. Happy to help with Calculus, Linear Algebra, and Discrete Math.',
      teaches: ['Mathematics', 'Programming and Coding'],
      wants: ['Music', 'Communication and Public Speaking'],
      sessionsCompleted: 8,
      rating: 4.9,
      availableNow: true,
      verified: true
    },
    {
      id: 'stu_ananya',
      name: 'Ananya Sen',
      email: 'ananya.sen@campus.edu',
      rollNo: '23BCS0514',
      department: 'Computer Science (CSE)',
      year: '3rd Year',
      avatarColor: '#047857',
      initials: 'ASe',
      bio: 'Full-stack builder & hackathon mentor. Always excited to teach HTML/CSS/JS and React basics.',
      teaches: ['Web Development', 'Management'],
      wants: ['Photography', 'Graphic Designing'],
      sessionsCompleted: 22,
      rating: 4.97,
      availableNow: true,
      verified: true
    }
  ];

  const SAMPLE_PROBLEMS = [
    {
      id: 'CC-2026-1042',
      title: 'Ceiling Fan #3 Not Working in Block A - 208',
      description: 'The front-left ceiling fan makes a loud humming noise and stopped spinning during the 10 AM Engineering Physics lecture.',
      category: 'Classroom Facilities',
      location: 'Block A - Room 208',
      status: 'In Progress',
      assignedTo: 'Electrical Maintenance Team',
      staffNote: 'Technician inspected capacitor; replacement unit scheduled today at 4 PM.',
      anonymous: false,
      reporterId: 'stu_kabir',
      reporterName: 'Kabir Verma',
      supporters: ['stu_aarav', 'stu_diya', 'stu_rohan'],
      photoDataUrl: null,
      createdAt: '2 hours ago',
      timeline: [
        { label: 'Report Submitted', time: 'Today, 10:15 AM', done: true },
        { label: 'Assigned to Electrical Maintenance Team', time: 'Today, 11:05 AM', done: true },
        { label: 'Repair In Progress', time: 'Today, 11:40 AM', done: true },
        { label: 'Resolved & Verified', time: 'Pending', done: false }
      ]
    },
    {
      id: 'CC-2026-1039',
      title: 'HDMI Cable & Projector Flickering in Lecture Hall 3',
      description: 'Projector loses signal every few minutes when laptops are connected via the podium HDMI port.',
      category: 'Projectors & AV',
      location: 'Block B - Lecture Hall 3',
      status: 'Pending',
      assignedTo: 'IT & AV Support Cell',
      staffNote: 'Queued for AV check between lectures.',
      anonymous: false,
      reporterId: 'stu_rohan',
      reporterName: 'Rohan Kulkarni',
      supporters: ['stu_meera', 'stu_ananya'],
      photoDataUrl: null,
      createdAt: '5 hours ago',
      timeline: [
        { label: 'Report Submitted', time: 'Today, 07:30 AM', done: true },
        { label: 'Assigned to IT & AV Support Cell', time: 'Today, 08:10 AM', done: true },
        { label: 'Repair In Progress', time: 'Waiting', done: false },
        { label: 'Resolved & Verified', time: 'Waiting', done: false }
      ]
    },
    {
      id: 'CC-2026-1031',
      title: 'RO Water Cooler Low Pressure near Central Library',
      description: 'Drinking water tap on the ground floor outside Central Library has very slow flow and warm output.',
      category: 'Drinking Water',
      location: 'Central Library - Ground Floor',
      status: 'Resolved',
      assignedTo: 'Plumbing & Water Works',
      staffNote: 'Filter cartridge flushed and cooling compressor restarted. Tested OK.',
      anonymous: true,
      reporterId: 'stu_diya',
      reporterName: 'Anonymous Student',
      supporters: ['stu_aarav', 'stu_kabir', 'stu_meera', 'stu_ananya'],
      photoDataUrl: null,
      createdAt: 'Yesterday',
      timeline: [
        { label: 'Report Submitted', time: 'Yesterday, 01:20 PM', done: true },
        { label: 'Assigned to Plumbing & Water Works', time: 'Yesterday, 02:00 PM', done: true },
        { label: 'Repair In Progress', time: 'Yesterday, 03:15 PM', done: true },
        { label: 'Resolved & Verified', time: 'Yesterday, 05:10 PM', done: true }
      ]
    },
    {
      id: 'CC-2026-1028',
      title: 'Oscilloscope Probe Damaged on Bench 4',
      description: 'BNC probe tip on Bench 4 in Electronics & IoT Lab is loose and gives noisy waveforms.',
      category: 'Lab Equipment',
      location: 'Electronics & IoT Lab',
      status: 'In Progress',
      assignedTo: 'Lab Technical Staff',
      staffNote: 'Spare probe ordered from central store.',
      anonymous: false,
      reporterId: 'stu_ananya',
      reporterName: 'Ananya Sen',
      supporters: ['stu_rohan'],
      photoDataUrl: null,
      createdAt: '2 days ago',
      timeline: [
        { label: 'Report Submitted', time: '2 days ago', done: true },
        { label: 'Assigned to Lab Technical Staff', time: '2 days ago', done: true },
        { label: 'Repair In Progress', time: 'Yesterday', done: true },
        { label: 'Resolved & Verified', time: 'Pending', done: false }
      ]
    }
  ];

  // Sample Leaderboard Players (Clearly tagged isSample: true vs user's isSample: false)
  const SAMPLE_LEADERBOARD = [
    {
      id: 'stu_kabir',
      name: 'Kabir Verma',
      department: 'CSE · 1st Year',
      initials: 'KV',
      avatarColor: '#1E40AF',
      isSample: true,
      matches: 18,
      wins: 14,
      weeklyBonus: 65,
      badges: ['puzzle_mind', 'daily_champ', 'first_game'],
      bestScores: { flappy: 18, chess: 95, tictactoe: 90, sudoku: 98, '2048': 2480, snake: 160 }
    },
    {
      id: 'stu_ananya',
      name: 'Ananya Sen',
      department: 'CSE · 3rd Year',
      initials: 'ASe',
      avatarColor: '#047857',
      isSample: true,
      matches: 15,
      wins: 12,
      weeklyBonus: 55,
      badges: ['arcade_ace', 'puzzle_mind', 'skill_mentor'],
      bestScores: { flappy: 24, chess: 85, tictactoe: 85, sudoku: 90, '2048': 1920, snake: 210 }
    },
    {
      id: 'stu_diya',
      name: 'Diya Nair',
      department: 'AI&DS · 2nd Year',
      initials: 'DN',
      avatarColor: '#20A477',
      isSample: true,
      matches: 12,
      wins: 9,
      weeklyBonus: 40,
      badges: ['arcade_ace', 'first_game'],
      bestScores: { flappy: 15, chess: 70, tictactoe: 80, sudoku: 88, '2048': 1540, snake: 140 }
    },
    {
      id: 'stu_rohan',
      name: 'Rohan Kulkarni',
      department: 'ECE · 3rd Year',
      initials: 'RK',
      avatarColor: '#2B5B84',
      isSample: true,
      matches: 10,
      wins: 7,
      weeklyBonus: 30,
      badges: ['puzzle_mind', 'first_game'],
      bestScores: { flappy: 11, chess: 92, tictactoe: 75, sudoku: 82, '2048': 1120, snake: 95 }
    },
    {
      id: 'stu_meera',
      name: 'Meera Joshi',
      department: 'ME · 2nd Year',
      initials: 'MJ',
      avatarColor: '#0F766E',
      isSample: true,
      matches: 9,
      wins: 6,
      weeklyBonus: 25,
      badges: ['first_game'],
      bestScores: { flappy: 13, chess: 60, tictactoe: 70, sudoku: 75, '2048': 890, snake: 120 }
    }
  ];

  function createInitialState() {
    return {
      isAuthenticated: false,
      role: 'student', // 'student' | 'admin'
      currentUser: {
        id: 'stu_aarav',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@campus.edu',
        rollNo: '25BCS1042',
        department: 'Computer Science (CSE)',
        year: '1st Year',
        avatarColor: '#173B59',
        initials: 'AS',
        bio: 'B.Tech CSE fresher passionate about Python automation, UI sketches, and helping peers debug their first programs.',
        teaches: ['Programming and Coding', 'Web Development'],
        wants: ['Graphic Designing', 'Communication and Public Speaking'],
        sessionsCompleted: 6,
        rating: 4.9,
        availableNow: true,
        verified: true
      },
      students: JSON.parse(JSON.stringify(SAMPLE_STUDENTS)),
      problems: JSON.parse(JSON.stringify(SAMPLE_PROBLEMS)),
      learningRequests: [
        {
          id: 'REQ-501',
          type: 'incoming',
          fromId: 'stu_meera',
          fromName: 'Meera Joshi',
          fromDept: 'ME · 2nd Year',
          fromInitials: 'MJ',
          fromColor: '#0F766E',
          toId: 'stu_aarav',
          toName: 'Aarav Sharma',
          skillRequested: 'Programming and Coding',
          skillOffered: 'Video Editing',
          mode: 'In-Person · Innovation Lab',
          slot: 'Tomorrow, 4:30 PM',
          note: 'Hey Aarav! Would love help with Python loops. I can show you Premiere/CapCut reel edits in return!',
          status: 'Pending',
          createdAt: '1 hour ago'
        },
        {
          id: 'REQ-492',
          type: 'outgoing',
          fromId: 'stu_aarav',
          fromName: 'Aarav Sharma',
          toId: 'stu_ananya',
          toName: 'Ananya Sen',
          toDept: 'CSE · 3rd Year',
          toInitials: 'ASe',
          toColor: '#047857',
          skillRequested: 'Web Development',
          skillOffered: 'Programming and Coding',
          mode: 'Online · Google Meet',
          slot: 'Saturday, 11:00 AM',
          note: 'Want to learn responsive CSS Grid & component structure for my first-year innovation project.',
          status: 'Accepted',
          createdAt: 'Yesterday'
        }
      ],
      sampleLeaderboard: JSON.parse(JSON.stringify(SAMPLE_LEADERBOARD)),
      userGameStats: {
        matches: 4,
        wins: 2,
        weeklyBonus: 20,
        dailyCompletedIds: [],
        badges: ['first_report', 'skill_mentor', 'first_game'],
        bestScores: {
          flappy: 6,
          chess: 50,
          tictactoe: 60,
          sudoku: 0,
          '2048': 420,
          snake: 50
        },
        history: [
          { game: '2048', score: 420, result: 'New Personal Best', time: 'Yesterday' },
          { game: 'Tic-Tac-Toe', score: 60, result: 'Won vs Bot', time: '2 days ago' }
        ]
      },
      notifications: [
        {
          id: 'notif_1',
          type: 'problem',
          title: 'Report Update: CC-2026-1042',
          body: 'Electrical Maintenance Team marked Block A - Room 208 fan repair as In Progress.',
          time: '35m ago',
          read: false,
          targetScreen: 'problems'
        },
        {
          id: 'notif_2',
          type: 'skill',
          title: 'New Learning Request from Meera Joshi',
          body: 'Meera wants to learn Programming and Coding and offers Video Editing in exchange.',
          time: '1h ago',
          read: false,
          targetScreen: 'skills-requests'
        },
        {
          id: 'notif_3',
          type: 'game',
          title: 'Daily Challenge Active!',
          body: 'Reach 600+ in 2048 today to earn +40 Fair Play Bonus points.',
          time: '3h ago',
          read: true,
          targetScreen: 'games'
        }
      ],
      activities: [
        { id: 'act_1', icon: 'wrench', color: '#20A477', text: 'Drinking water cooler outside Central Library was marked Resolved', time: 'Yesterday' },
        { id: 'act_2', icon: 'sparkles', color: '#173B59', text: 'Ananya Sen accepted Aarav Sharma’s Web Development session', time: 'Yesterday' },
        { id: 'act_3', icon: 'trophy', color: '#F59E0B', text: 'Kabir Verma set a sample benchmark of 2,480 in 2048', time: 'Today' }
      ],
      uiPrefs: {
        phoneFrame: true
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const fallback = createInitialState();
      return Object.assign({}, fallback, parsed, {
        userGameStats: Object.assign({}, fallback.userGameStats, parsed.userGameStats || {}),
        uiPrefs: Object.assign({}, fallback.uiPrefs, parsed.uiPrefs || {})
      });
    } catch (e) {
      return createInitialState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota errors on large demo photo attachments
    }
  }

  function resetState() {
    const fresh = createInitialState();
    saveState(fresh);
    return fresh;
  }

  // Fair Scoring System:
  // Balances normalized personal best skill across games + win rate efficiency + daily challenge bonus
  // So spamming 100 lost matches never beats genuine skill!
  function computeFairScore(player) {
    const b = player.bestScores || {};
    const flappyPts = Math.min((b.flappy || 0) * 4, 140);
    const chessPts = Math.min((b.chess || 0) * 1.4, 150);
    const tttPts = Math.min((b.tictactoe || 0) * 1.0, 100);
    const sudokuPts = Math.min((b.sudoku || 0) * 1.3, 140);
    const g2048Pts = Math.min(Math.round((b['2048'] || 0) / 16), 160);
    const snakePts = Math.min(Math.round((b.snake || 0) * 0.7), 150);

    const skillSum = Math.round(flappyPts + chessPts + tttPts + sudokuPts + g2048Pts + snakePts);
    const winRate = player.matches > 0 ? player.wins / player.matches : 0;
    const efficiencyPts = Math.round(winRate * 120); // Max 120 pts for 100% win rate, NOT raw games count
    const bonusPts = player.weeklyBonus || 0;

    return {
      total: skillSum + efficiencyPts + bonusPts,
      skillSum,
      efficiencyPts,
      bonusPts,
      winRatePct: Math.round(winRate * 100)
    };
  }

  function getCombinedLeaderboard(state, timeframe, gameFilter) {
    const u = state.currentUser;
    const ug = state.userGameStats;
    const livePlayer = {
      id: u.id,
      name: u.name,
      department: (u.department.split('(')[1] ? u.department.split('(')[1].replace(')', '') : u.department) + ' · ' + u.year,
      initials: u.initials || u.name.slice(0, 2).toUpperCase(),
      avatarColor: u.avatarColor || '#173B59',
      isSample: false,
      isCurrentUser: true,
      matches: ug.matches,
      wins: ug.wins,
      weeklyBonus: ug.weeklyBonus,
      badges: ug.badges,
      bestScores: ug.bestScores
    };

    const allPlayers = state.sampleLeaderboard
      .filter(p => p.id !== livePlayer.id)
      .concat([livePlayer])
      .map(p => {
        const fair = computeFairScore(p);
        const allTimeMultiplier = timeframe === 'alltime' ? 1.35 : 1;
        const displayTotal = Math.round(fair.total * allTimeMultiplier);
        const gameScore = gameFilter && gameFilter !== 'overall' ? (p.bestScores[gameFilter] || 0) : displayTotal;
        return Object.assign({}, p, {
          fair,
          displayTotal,
          gameScore
        });
      });

    allPlayers.sort((a, b) => b.gameScore - a.gameScore);
    return allPlayers;
  }

  function suggestProblemCategory(text) {
    const t = (text || '').toLowerCase();
    if (/(fan|chair|desk|bench|window|door|ac|air condition|board)/.test(t)) return 'Classroom Facilities';
    if (/(projector|hdmi|mic|speaker|screen|smartboard|audio|video)/.test(t)) return 'Projectors & AV';
    if (/(water|cooler|ro|tap|drinking|filter|leak)/.test(t)) return 'Drinking Water';
    if (/(washroom|toilet|bathroom|clean|soap|hygiene|smell|bin)/.test(t)) return 'Washrooms & Hygiene';
    if (/(lab|oscilloscope|microscope|pc|computer|keyboard|mouse|equipment|printer)/.test(t)) return 'Lab Equipment';
    if (/(power|light|bulb|switch|socket|electric|short|wifi|outage)/.test(t)) return 'Electricity & Power';
    if (/(exam|timetable|id card|fee|library|notice|admin|attendance)/.test(t)) return 'Academic & Admin';
    return null;
  }

  global.CampusData = {
    SKILL_CATEGORIES,
    PROBLEM_CATEGORIES,
    STAFF_TEAMS,
    CAMPUS_LOCATIONS,
    ACHIEVEMENTS_CATALOG,
    DAILY_CHALLENGES,
    loadState,
    saveState,
    resetState,
    createInitialState,
    computeFairScore,
    getCombinedLeaderboard,
    suggestProblemCategory
  };
})(window);
