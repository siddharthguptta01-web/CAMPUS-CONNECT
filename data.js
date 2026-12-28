/* ==========================================================================
   CampusSphere — Normalized Data Models, Rule-Based Matching & Persistence
   Local Prototype Store (Client-side localStorage; no external backend)
   ========================================================================== */
(function (global) {
  const STORAGE_KEY = 'campussphere_state_v2';
  const LEGACY_STORAGE_KEY = 'campuscircle_state_v1';

  const SOCIETY_CATEGORIES = [
    'Technical',
    'Cultural',
    'Sports',
    'Entrepreneurship',
    'Literary',
    'Arts and Media',
    'Social Service'
  ];

  const SKILL_CATEGORIES = [
    'Programming and Coding',
    'Web Development',
    'Graphic Design',
    'Video Editing',
    'Communication and Public Speaking',
    'Mathematics',
    'Photography',
    'Music',
    'Management',
    'UI/UX Design',
    'Data Science'
  ];

  const COMMUNITY_CATEGORIES = [
    'Exam Preparation',
    'Coding Practice',
    'Project Collaboration',
    'Competitive Programming',
    'Design and Creativity',
    'General Learning'
  ];

  const PULSE_CATEGORIES = [
    'Classroom Facilities',
    'Projectors & AV',
    'Drinking Water',
    'Washrooms & Hygiene',
    'Lab Equipment',
    'Electricity & Power',
    'Academic & Admin',
    'Campus Safety & Access'
  ];

  const PULSE_STATUSES = [
    'Submitted',
    'Under Review',
    'In Progress',
    'Resolved'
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
    'Student Activity Center',
    'Student Cafeteria',
    'Hostel Block - Common Area'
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
      bio: 'B.Tech CSE fresher exploring full-stack web apps, campus tech clubs, and collaborative study squads.',
      teaches: ['Web Development', 'Programming and Coding'],
      wants: ['Graphic Design', 'Communication and Public Speaking'],
      learningPreference: 'Both',
      sessionsCompleted: 6,
      availableNow: true,
      verified: true,
      role: 'student'
    },
    {
      id: 'stu_diya',
      name: 'Diya Nair',
      email: 'diya.nair@campus.edu',
      rollNo: '24BDS0811',
      department: 'AI & Data Science',
      year: '2nd Year',
      avatarColor: '#0F766E',
      initials: 'DN',
      bio: 'Design club coordinator into Figma systems, brand posters, and photography. Looking to build React & Web Development skills.',
      teaches: ['Graphic Design', 'UI/UX Design', 'Photography'],
      wants: ['Web Development', 'Programming and Coding'],
      learningPreference: 'In-Person',
      sessionsCompleted: 14,
      availableNow: true,
      verified: true,
      role: 'coordinator'
    },
    {
      id: 'stu_rohan',
      name: 'Rohan Kulkarni',
      email: 'rohan.k@campus.edu',
      rollNo: '23BEC0319',
      department: 'Electronics (ECE)',
      year: '3rd Year',
      avatarColor: '#1E4E79',
      initials: 'RK',
      bio: 'Debate society secretary & embedded systems lead. Happy to coach public speaking, pitches, and project management.',
      teaches: ['Communication and Public Speaking', 'Management'],
      wants: ['Web Development', 'Video Editing'],
      learningPreference: 'Both',
      sessionsCompleted: 19,
      availableNow: true,
      verified: true,
      role: 'coordinator'
    },
    {
      id: 'stu_meera',
      name: 'Meera Joshi',
      email: 'meera.joshi@campus.edu',
      rollNo: '24BME0204',
      department: 'Mechanical (ME)',
      year: '2nd Year',
      avatarColor: '#047857',
      initials: 'MJ',
      bio: 'Campus media crew editor and acoustic guitarist. Always open to helping with event reels or music jams.',
      teaches: ['Video Editing', 'Music'],
      wants: ['Photography', 'Programming and Coding'],
      learningPreference: 'In-Person',
      sessionsCompleted: 11,
      availableNow: false,
      verified: true,
      role: 'student'
    },
    {
      id: 'stu_kabir',
      name: 'Kabir Verma',
      email: 'kabir.v@campus.edu',
      rollNo: '25BCS1108',
      department: 'Computer Science (CSE)',
      year: '1st Year',
      avatarColor: '#2563EB',
      initials: 'KV',
      bio: 'Competitive programmer & Mathematics enthusiast. Hosting weekly DSA and Calculus prep sessions.',
      teaches: ['Mathematics', 'Programming and Coding', 'Data Science'],
      wants: ['Music', 'Communication and Public Speaking'],
      learningPreference: 'Online',
      sessionsCompleted: 8,
      availableNow: true,
      verified: true,
      role: 'student'
    },
    {
      id: 'stu_ananya',
      name: 'Ananya Sen',
      email: 'ananya.sen@campus.edu',
      rollNo: '23BCS0514',
      department: 'Computer Science (CSE)',
      year: '3rd Year',
      avatarColor: '#173B59',
      initials: 'ASe',
      bio: 'ACM chapter mentor & full-stack engineer. Helps juniors ship hackathon prototypes and clean frontend architecture.',
      teaches: ['Web Development', 'Management', 'Data Science'],
      wants: ['Photography', 'Graphic Design'],
      learningPreference: 'Both',
      sessionsCompleted: 22,
      availableNow: true,
      verified: true,
      role: 'coordinator'
    }
  ];

  const SAMPLE_SOCIETIES = [
    {
      id: 'soc_acm',
      name: 'ACM & Open Source Guild',
      description: 'Student technical society focused on software engineering, hackathons, open-source contributions, and peer mentorship for freshers.',
      category: 'Technical',
      logoCode: 'AC',
      accentColor: '#173B59',
      coordinator: { name: 'Ananya Sen', email: 'acm.guild@campus.edu', role: 'Student Chapter Lead' },
      activities: ['Weekly Code Labs', 'Semester Hackathon', 'Open Source Sprints', 'Fresher Git Bootcamp'],
      events: [
        { id: 'ev_1', title: 'Intro to Web & Git Workshop', date: 'Thu · 4:30 PM', location: 'Innovation Lab (2nd Floor)', summary: 'Hands-on session for 1st and 2nd year students.' },
        { id: 'ev_2', title: 'Campus Winter Hack Night', date: 'Sat · 10:00 AM', location: 'Computer Lab 1', summary: '6-hour team prototype sprint.' }
      ],
      memberCount: 142,
      isDemo: true
    },
    {
      id: 'soc_design',
      name: 'PixelCraft Design & Media Collective',
      description: 'Creative community for UI/UX, graphic posters, campus event photography, and short-form video storytelling.',
      category: 'Arts and Media',
      logoCode: 'PC',
      accentColor: '#0F766E',
      coordinator: { name: 'Diya Nair', email: 'pixelcraft@campus.edu', role: 'Creative Director' },
      activities: ['Figma Critique Circles', 'Campus Photo Walks', 'Event Poster Jam'],
      events: [
        { id: 'ev_3', title: 'Design Systems 101', date: 'Fri · 5:00 PM', location: 'Block A - Room 104', summary: 'Typography, grids, and mobile UI basics.' }
      ],
      memberCount: 96,
      isDemo: true
    },
    {
      id: 'soc_ecell',
      name: 'Campus Founders & E-Cell',
      description: 'Entrepreneurship cell connecting student builders, product thinkers, and campus startups through pitch nights and founder talks.',
      category: 'Entrepreneurship',
      logoCode: 'EC',
      accentColor: '#1E4E79',
      coordinator: { name: 'Rohan Kulkarni', email: 'ecell@campus.edu', role: 'President' },
      activities: ['Idea Pitch Clinics', 'Product Teardowns', 'Startup Mentoring'],
      events: [
        { id: 'ev_4', title: '60-Second Problem Pitch', date: 'Next Tue · 5:30 PM', location: 'Main Auditorium', summary: 'Share your campus or civic startup idea.' }
      ],
      memberCount: 118,
      isDemo: true
    },
    {
      id: 'soc_lit',
      name: 'Quill & Gavel Literary Society',
      description: 'Debate, parliamentary speaking, creative writing, and campus newsletter publishing.',
      category: 'Literary',
      logoCode: 'QG',
      accentColor: '#7C3AED',
      coordinator: { name: 'Rohan Kulkarni', email: 'literary@campus.edu', role: 'Debate Secretary' },
      activities: ['Parliamentary Debate', 'Poetry Open Mic', 'Editorial Board'],
      events: [
        { id: 'ev_5', title: 'Fresher Debate Mixer', date: 'Wed · 4:00 PM', location: 'Block B - Lecture Hall 3', summary: 'Low-pressure speaking practice for newcomers.' }
      ],
      memberCount: 74,
      isDemo: true
    },
    {
      id: 'soc_rhythm',
      name: 'Rhythm & Stage Cultural Club',
      description: 'Music, acoustic bands, theatre, and annual cultural showcase coordination.',
      category: 'Cultural',
      logoCode: 'RS',
      accentColor: '#B45309',
      coordinator: { name: 'Meera Joshi', email: 'rhythm@campus.edu', role: 'Music Coordinator' },
      activities: ['Evening Acoustic Jams', 'Stage Production', 'Annual Fest Choir'],
      events: [
        { id: 'ev_6', title: 'Unplugged Courtyard Jam', date: 'Fri · 6:15 PM', location: 'Student Activity Center', summary: 'Bring an instrument or sing along.' }
      ],
      memberCount: 130,
      isDemo: true
    },
    {
      id: 'soc_nss',
      name: 'Campus Seva & Sustainability Wing',
      description: 'Student social service and green campus initiative organizing cleanliness drives, tutoring, and accessibility audits.',
      category: 'Social Service',
      logoCode: 'CS',
      accentColor: '#047857',
      coordinator: { name: 'Kabir Verma', email: 'seva@campus.edu', role: 'Volunteer Lead' },
      activities: ['Weekend School Tutoring', 'Zero-Waste Audits', 'Blood Donation Camp'],
      events: [
        { id: 'ev_7', title: 'Green Campus Walk & Audit', date: 'Sun · 8:30 AM', location: 'Central Library - Ground Floor', summary: 'Mapping water & energy conservation points.' }
      ],
      memberCount: 88,
      isDemo: true
    },
    {
      id: 'soc_athletics',
      name: 'Titan Campus Sports & Fitness Club',
      description: 'Inter-department badminton, football, chess, and morning running squads open to all skill levels.',
      category: 'Sports',
      logoCode: 'TS',
      accentColor: '#2563EB',
      coordinator: { name: 'Kabir Verma', email: 'sports@campus.edu', role: 'Athletics Captain' },
      activities: ['Inter-Year Leagues', 'Morning 5K Run', 'Badminton Ladder'],
      events: [
        { id: 'ev_8', title: 'Fresher Badminton Trials', date: 'Sat · 7:00 AM', location: 'Student Activity Center', summary: 'Friendly seeding matches for all students.' }
      ],
      memberCount: 164,
      isDemo: true
    }
  ];

  const SAMPLE_COMMUNITIES = [
    {
      id: 'com_dsa',
      name: 'DSA & LeetCode Morning Squad',
      description: 'Daily 45-minute problem-solving group covering arrays, trees, graphs, and interview patterns.',
      category: 'Competitive Programming',
      creatorId: 'stu_kabir',
      creatorName: 'Kabir Verma',
      visibility: 'Public',
      memberIds: ['stu_kabir', 'stu_aarav', 'stu_ananya'],
      maxMembers: 15,
      announcements: [
        { id: 'ann_1', authorName: 'Kabir Verma', text: 'This week: Sliding Window & Binary Search on Answers. Meet 8:30 AM in Library Pod 2.', time: '2h ago' }
      ],
      discussions: [
        { id: 'disc_1', authorId: 'stu_ananya', authorName: 'Ananya Sen', text: 'Shared our curated 25-question starter sheet in the study folder!', time: '1h ago' }
      ],
      createdAt: '3 days ago',
      isDemo: true
    },
    {
      id: 'com_sem1',
      name: 'Engineering Math & Physics Exam Prep',
      description: 'Collaborative formula sheets, previous-year paper walkthroughs, and doubt clearing before mid-semesters.',
      category: 'Exam Preparation',
      creatorId: 'stu_aarav',
      creatorName: 'Aarav Sharma',
      visibility: 'Public',
      memberIds: ['stu_aarav', 'stu_diya', 'stu_meera'],
      maxMembers: 20,
      announcements: [
        { id: 'ann_2', authorName: 'Aarav Sharma', text: 'Linear Algebra Eigenvalues revision session tomorrow at 5 PM.', time: 'Yesterday' }
      ],
      discussions: [
        { id: 'disc_2', authorId: 'stu_diya', authorName: 'Diya Nair', text: 'Can we cover Gauss divergence theorem examples too?', time: '5h ago' }
      ],
      createdAt: '5 days ago',
      isDemo: true
    },
    {
      id: 'com_designlab',
      name: 'Campus Product & UI Design Critique',
      description: 'Small invite-reviewed squad for sharing mobile wireframes, portfolios, and hackathon pitch decks.',
      category: 'Design and Creativity',
      creatorId: 'stu_diya',
      creatorName: 'Diya Nair',
      visibility: 'Private',
      memberIds: ['stu_diya', 'stu_ananya'],
      maxMembers: 10,
      announcements: [
        { id: 'ann_3', authorName: 'Diya Nair', text: 'Request access with a note on what you are designing this semester.', time: '2 days ago' }
      ],
      discussions: [],
      createdAt: '1 week ago',
      isDemo: true
    },
    {
      id: 'com_iot',
      name: 'Smart Campus IoT Project Builders',
      description: 'Cross-department hardware + web team building sensor prototypes for campus energy and water monitoring.',
      category: 'Project Collaboration',
      creatorId: 'stu_rohan',
      creatorName: 'Rohan Kulkarni',
      visibility: 'Public',
      memberIds: ['stu_rohan', 'stu_meera'],
      maxMembers: 8,
      announcements: [
        { id: 'ann_4', authorName: 'Rohan Kulkarni', text: 'Need 1 frontend student and 1 ESP32 tinkerer for our Innovation Lab showcase.', time: 'Today' }
      ],
      discussions: [],
      createdAt: '4 days ago',
      isDemo: true
    }
  ];

  const SAMPLE_REPORTS = [
    {
      id: 'CP-2026-1042',
      title: 'Ceiling Fan #3 Not Working in Block A - 208',
      description: 'The front-left ceiling fan makes a loud humming noise and stopped spinning during the 10 AM Engineering Physics lecture.',
      category: 'Classroom Facilities',
      location: 'Block A - Room 208',
      status: 'In Progress',
      assignedTo: 'Electrical Maintenance Team',
      staffNote: 'Demo update: Capacitor replacement scheduled.',
      anonymous: false,
      reporterId: 'stu_kabir',
      reporterName: 'Kabir Verma',
      photoDataUrl: null,
      createdAt: '2 hours ago',
      timeline: [
        { label: 'Submitted', time: 'Today, 10:15 AM', done: true },
        { label: 'Under Review (Electrical Maintenance Team)', time: 'Today, 11:05 AM', done: true },
        { label: 'In Progress', time: 'Today, 11:40 AM', done: true },
        { label: 'Resolved', time: 'Pending', done: false }
      ]
    },
    {
      id: 'CP-2026-1039',
      title: 'HDMI Cable & Projector Flickering in Lecture Hall 3',
      description: 'Projector loses signal every few minutes when laptops are connected via the podium HDMI port.',
      category: 'Projectors & AV',
      location: 'Block B - Lecture Hall 3',
      status: 'Under Review',
      assignedTo: 'IT & AV Support Cell',
      staffNote: 'Demo update: Queued for AV inspection between lectures.',
      anonymous: false,
      reporterId: 'stu_rohan',
      reporterName: 'Rohan Kulkarni',
      photoDataUrl: null,
      createdAt: '5 hours ago',
      timeline: [
        { label: 'Submitted', time: 'Today, 07:30 AM', done: true },
        { label: 'Under Review (IT & AV Support Cell)', time: 'Today, 08:10 AM', done: true },
        { label: 'In Progress', time: 'Waiting', done: false },
        { label: 'Resolved', time: 'Waiting', done: false }
      ]
    },
    {
      id: 'CP-2026-1031',
      title: 'RO Water Cooler Low Pressure near Central Library',
      description: 'Drinking water tap on the ground floor outside Central Library had slow flow and warm output.',
      category: 'Drinking Water',
      location: 'Central Library - Ground Floor',
      status: 'Resolved',
      assignedTo: 'Plumbing & Water Works',
      staffNote: 'Demo update: Filter cartridge flushed and cooling compressor restarted.',
      anonymous: true,
      reporterId: 'stu_diya',
      reporterName: 'Anonymous Student',
      photoDataUrl: null,
      createdAt: 'Yesterday',
      timeline: [
        { label: 'Submitted', time: 'Yesterday, 01:20 PM', done: true },
        { label: 'Under Review (Plumbing & Water Works)', time: 'Yesterday, 02:00 PM', done: true },
        { label: 'In Progress', time: 'Yesterday, 03:15 PM', done: true },
        { label: 'Resolved', time: 'Yesterday, 05:10 PM', done: true }
      ]
    },
    {
      id: 'CP-2026-1028',
      title: 'Oscilloscope Probe Damaged on Bench 4',
      description: 'BNC probe tip on Bench 4 in Electronics & IoT Lab is loose and produces noisy waveforms.',
      category: 'Lab Equipment',
      location: 'Electronics & IoT Lab',
      status: 'Submitted',
      assignedTo: 'Unassigned',
      staffNote: 'Awaiting review.',
      anonymous: false,
      reporterId: 'stu_ananya',
      reporterName: 'Ananya Sen',
      photoDataUrl: null,
      createdAt: '2 days ago',
      timeline: [
        { label: 'Submitted', time: '2 days ago', done: true },
        { label: 'Under Review', time: 'Pending', done: false },
        { label: 'In Progress', time: 'Waiting', done: false },
        { label: 'Resolved', time: 'Waiting', done: false }
      ]
    }
  ];

  const SAMPLE_REPORT_VOTES = [
    { reportId: 'CP-2026-1042', userId: 'stu_kabir' },
    { reportId: 'CP-2026-1042', userId: 'stu_diya' },
    { reportId: 'CP-2026-1042', userId: 'stu_rohan' },
    { reportId: 'CP-2026-1039', userId: 'stu_rohan' },
    { reportId: 'CP-2026-1039', userId: 'stu_meera' },
    { reportId: 'CP-2026-1031', userId: 'stu_aarav' },
    { reportId: 'CP-2026-1031', userId: 'stu_kabir' },
    { reportId: 'CP-2026-1031', userId: 'stu_meera' },
    { reportId: 'CP-2026-1028', userId: 'stu_ananya' }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState() {
    return {
      version: 2,
      isAuthenticated: false,
      role: 'student', // 'student' | 'admin'
      currentUser: clone(SAMPLE_STUDENTS[0]),
      students: clone(SAMPLE_STUDENTS),
      societies: clone(SAMPLE_SOCIETIES),
      societyRequests: [
        {
          id: 'SREQ-101',
          societyId: 'soc_acm',
          studentId: 'stu_aarav',
          studentName: 'Aarav Sharma',
          note: 'Excited to join the fresher Git bootcamp and weekend hack nights.',
          status: 'Approved',
          createdAt: '3 days ago'
        }
      ],
      savedSocietyIds: ['soc_design'],
      skillRequests: [
        {
          id: 'REQ-501',
          fromId: 'stu_meera',
          fromName: 'Meera Joshi',
          fromDept: 'ME · 2nd Year',
          fromInitials: 'MJ',
          fromColor: '#047857',
          toId: 'stu_aarav',
          toName: 'Aarav Sharma',
          toDept: 'CSE · 1st Year',
          toInitials: 'AS',
          toColor: '#173B59',
          skillRequested: 'Programming and Coding',
          skillOffered: 'Video Editing',
          preference: 'In-Person',
          locationOrLink: 'Innovation Lab (2nd Floor)',
          slot: 'Tomorrow, 4:30 PM',
          note: 'Hey Aarav! Would love help with Python loops. Happy to show you Premiere/CapCut reel edits in return.',
          status: 'Pending',
          createdAt: '1 hour ago'
        },
        {
          id: 'REQ-492',
          fromId: 'stu_aarav',
          fromName: 'Aarav Sharma',
          fromDept: 'CSE · 1st Year',
          fromInitials: 'AS',
          fromColor: '#173B59',
          toId: 'stu_ananya',
          toName: 'Ananya Sen',
          toDept: 'CSE · 3rd Year',
          toInitials: 'ASe',
          toColor: '#173B59',
          skillRequested: 'Web Development',
          skillOffered: 'Programming and Coding',
          preference: 'Online',
          locationOrLink: 'Video Study Room',
          slot: 'Saturday, 11:00 AM',
          note: 'Looking to review responsive CSS Grid and component architecture.',
          status: 'Accepted',
          createdAt: 'Yesterday'
        }
      ],
      communities: clone(SAMPLE_COMMUNITIES),
      communityRequests: [
        {
          id: 'CREQ-201',
          communityId: 'com_designlab',
          studentId: 'stu_meera',
          studentName: 'Meera Joshi',
          note: 'Working on our cultural fest promo posters and would love design feedback.',
          status: 'Pending',
          createdAt: '3 hours ago'
        }
      ],
      reports: clone(SAMPLE_REPORTS),
      reportVotes: clone(SAMPLE_REPORT_VOTES),
      notifications: [
        {
          id: 'notif_1',
          type: 'society',
          title: 'ACM Guild Workshop This Thursday',
          body: 'Intro to Web & Git Workshop starts at 4:30 PM in Innovation Lab (2nd Floor).',
          time: '30m ago',
          read: false,
          targetScreen: 'societies'
        },
        {
          id: 'notif_2',
          type: 'skill',
          title: 'New Skill-Barter Request from Meera Joshi',
          body: 'Meera wants to learn Programming and Coding and offers Video Editing.',
          time: '1h ago',
          read: false,
          targetScreen: 'skills'
        },
        {
          id: 'notif_3',
          type: 'pulse',
          title: 'Campus Pulse Update: CP-2026-1042',
          body: 'Block A - Room 208 fan repair is marked In Progress (Demo).',
          time: '2h ago',
          read: false,
          targetScreen: 'pulse'
        }
      ],
      uiPrefs: {
        phoneFrame: true
      }
    };
  }

  function sanitizeState(raw) {
    const fallback = createInitialState();
    if (!raw || typeof raw !== 'object') return fallback;
    const merged = Object.assign({}, fallback, raw);
    if (!merged.currentUser || !merged.currentUser.id) merged.currentUser = fallback.currentUser;
    if (!Array.isArray(merged.students) || !merged.students.length) merged.students = fallback.students;
    if (!Array.isArray(merged.societies) || !merged.societies.length) merged.societies = fallback.societies;
    if (!Array.isArray(merged.societyRequests)) merged.societyRequests = fallback.societyRequests;
    if (!Array.isArray(merged.savedSocietyIds)) merged.savedSocietyIds = [];
    if (!Array.isArray(merged.skillRequests)) merged.skillRequests = fallback.skillRequests;
    if (!Array.isArray(merged.communities) || !merged.communities.length) merged.communities = fallback.communities;
    if (!Array.isArray(merged.communityRequests)) merged.communityRequests = fallback.communityRequests;
    if (!Array.isArray(merged.reports)) merged.reports = fallback.reports;
    if (!Array.isArray(merged.reportVotes)) merged.reportVotes = fallback.reportVotes;
    if (!Array.isArray(merged.notifications)) merged.notifications = fallback.notifications;
    merged.uiPrefs = Object.assign({}, fallback.uiPrefs, raw.uiPrefs || {});
    merged.role = merged.role === 'admin' ? 'admin' : 'student';
    return merged;
  }

  function migrateLegacyIfPresent() {
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!legacyRaw) return null;
      const legacy = JSON.parse(legacyRaw);
      const fresh = createInitialState();
      if (legacy && legacy.currentUser && legacy.currentUser.name) {
        fresh.currentUser = Object.assign({}, fresh.currentUser, {
          id: legacy.currentUser.id || fresh.currentUser.id,
          name: legacy.currentUser.name,
          email: legacy.currentUser.email || fresh.currentUser.email,
          rollNo: legacy.currentUser.rollNo || fresh.currentUser.rollNo,
          department: legacy.currentUser.department || fresh.currentUser.department,
          year: legacy.currentUser.year || fresh.currentUser.year,
          initials: legacy.currentUser.initials || fresh.currentUser.initials
        });
      }
      if (legacy && Array.isArray(legacy.problems)) {
        const legacyStatusMap = { Pending: 'Submitted', 'In Progress': 'In Progress', Resolved: 'Resolved' };
        const userCreated = legacy.problems.filter(p => p && String(p.id).startsWith('CC-') && !['CC-2026-1042','CC-2026-1039','CC-2026-1031','CC-2026-1028'].includes(p.id));
        userCreated.forEach(p => {
          fresh.reports.unshift({
            id: p.id.replace(/^CC-/, 'CP-'),
            title: p.title || 'Migrated Report',
            description: p.description || '',
            category: p.category || 'Classroom Facilities',
            location: p.location || 'Campus',
            status: legacyStatusMap[p.status] || 'Submitted',
            assignedTo: p.assignedTo || 'Unassigned',
            staffNote: p.staffNote || '',
            anonymous: Boolean(p.anonymous),
            reporterId: p.reporterId || fresh.currentUser.id,
            reporterName: p.reporterName || fresh.currentUser.name,
            photoDataUrl: p.photoDataUrl || null,
            createdAt: p.createdAt || 'Migrated',
            timeline: Array.isArray(p.timeline) ? p.timeline : [{ label: 'Submitted', time: 'Migrated', done: true }]
          });
        });
      }
      return fresh;
    } catch (e) {
      return null;
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeState(JSON.parse(raw));
      const migrated = migrateLegacyIfPresent();
      if (migrated) {
        saveState(migrated);
        return migrated;
      }
      return createInitialState();
    } catch (e) {
      return createInitialState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetState() {
    const fresh = createInitialState();
    saveState(fresh);
    return fresh;
  }

  /* ------------------------------------------------------------------------
     Validation Helpers (Prototype-level Safeguards)
     ------------------------------------------------------------------------ */
  function validateText(value, minLen, maxLen, fieldLabel) {
    const trimmed = String(value == null ? '' : value).trim();
    if (trimmed.length < minLen) {
      return { ok: false, error: `${fieldLabel} must be at least ${minLen} characters.` };
    }
    if (trimmed.length > maxLen) {
      return { ok: false, error: `${fieldLabel} must be under ${maxLen} characters.` };
    }
    return { ok: true, value: trimmed };
  }

  function validateEmail(email) {
    const trimmed = String(email == null ? '' : email).trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return ok ? { ok: true, value: trimmed } : { ok: false, error: 'Please enter a valid email address.' };
  }

  function validateImageFile(file) {
    if (!file) return { ok: false, error: 'No file selected.' };
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      return { ok: false, error: 'Only JPG, PNG, WEBP, or GIF images are allowed.' };
    }
    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      return { ok: false, error: 'Image size must be 2 MB or smaller.' };
    }
    return { ok: true };
  }

  /* ------------------------------------------------------------------------
     Transparent Rule-Based Skill-Barter Matching Engine (No AI Claims)
     ------------------------------------------------------------------------ */
  function normalizeSkillName(s) {
    return String(s || '').trim().toLowerCase();
  }

  function evaluateSkillMatch(studentA, studentB) {
    if (!studentA || !studentB || studentA.id === studentB.id) return null;
    const aTeaches = (studentA.teaches || []).map(normalizeSkillName);
    const aWants = (studentA.wants || []).map(normalizeSkillName);

    const bCanTeachA = (studentB.teaches || []).filter(sk => aWants.includes(normalizeSkillName(sk)));
    const aCanTeachB = (studentB.wants || []).filter(sk => aTeaches.includes(normalizeSkillName(sk)));

    let matchType = 'none';
    let score = 0;
    let explanation = '';

    if (bCanTeachA.length > 0 && aCanTeachB.length > 0) {
      matchType = 'mutual';
      score = 60 + bCanTeachA.length * 15 + aCanTeachB.length * 15;
      explanation = `Mutual Skill-Barter: ${studentB.name.split(' ')[0]} teaches ${bCanTeachA.join(', ')} (you want) and wants ${aCanTeachB.join(', ')} (you teach).`;
    } else if (bCanTeachA.length > 0) {
      matchType = 'teaches_you';
      score = 35 + bCanTeachA.length * 12;
      explanation = `Can Teach You: ${studentB.name.split(' ')[0]} offers ${bCanTeachA.join(', ')} which is on your learning list.`;
    } else if (aCanTeachB.length > 0) {
      matchType = 'wants_yours';
      score = 20 + aCanTeachB.length * 10;
      explanation = `Peer Learner: ${studentB.name.split(' ')[0]} wants to learn ${aCanTeachB.join(', ')} which you can teach.`;
    } else {
      explanation = `Browse profile: ${studentB.name.split(' ')[0]} teaches ${(studentB.teaches || []).join(', ') || 'skills on campus'}.`;
    }

    const prefAligned = studentA.learningPreference === 'Both' ||
      studentB.learningPreference === 'Both' ||
      studentA.learningPreference === studentB.learningPreference;
    if (prefAligned && matchType !== 'none') score += 10;

    return {
      student: studentB,
      matchType,
      score,
      bCanTeachA,
      aCanTeachB,
      prefAligned,
      explanation
    };
  }

  function getMatchedPeers(state) {
    const u = state.currentUser;
    return state.students
      .filter(s => s.id !== u.id)
      .map(s => evaluateSkillMatch(u, s))
      .sort((a, b) => b.score - a.score);
  }

  /* ------------------------------------------------------------------------
     Domain Operations: Societies, Skills, Communities, Campus Pulse
     ------------------------------------------------------------------------ */
  function addNotification(state, type, title, body, targetScreen, targetId) {
    state.notifications.unshift({
      id: 'notif_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      type,
      title,
      body,
      time: 'Just now',
      read: false,
      targetScreen: targetScreen || 'home',
      targetId: targetId || null
    });
    if (state.notifications.length > 30) state.notifications.length = 30;
  }

  function getSocietyMembershipStatus(state, societyId) {
    const uid = state.currentUser.id;
    const reqs = state.societyRequests.filter(r => r.societyId === societyId && r.studentId === uid);
    if (!reqs.length) return 'None';
    const approved = reqs.find(r => r.status === 'Approved');
    if (approved) return 'Approved';
    const pending = reqs.find(r => r.status === 'Pending');
    if (pending) return 'Pending';
    return reqs[0].status;
  }

  function toggleSocietyBookmark(state, societyId) {
    const idx = state.savedSocietyIds.indexOf(societyId);
    let saved = false;
    if (idx >= 0) {
      state.savedSocietyIds.splice(idx, 1);
    } else {
      state.savedSocietyIds.push(societyId);
      saved = true;
    }
    saveState(state);
    return { ok: true, saved };
  }

  function requestSocietyMembership(state, societyId, note) {
    const soc = state.societies.find(s => s.id === societyId);
    if (!soc) return { ok: false, error: 'Society not found.' };
    const currentStatus = getSocietyMembershipStatus(state, societyId);
    if (currentStatus === 'Approved') {
      return { ok: false, error: `You are already a member of ${soc.name}.` };
    }
    if (currentStatus === 'Pending') {
      return { ok: false, error: `You already have a pending membership request for ${soc.name}.` };
    }
    const check = validateText(note, 5, 240, 'Motivation / introduction note');
    if (!check.ok) return check;

    const req = {
      id: 'SREQ-' + Math.floor(200 + Math.random() * 799),
      societyId,
      studentId: state.currentUser.id,
      studentName: state.currentUser.name,
      note: check.value,
      status: 'Pending',
      createdAt: 'Just now'
    };
    state.societyRequests.unshift(req);
    addNotification(state, 'society', `Membership Request Sent: ${soc.name}`, 'Awaiting student coordinator review (Demo).', 'society-detail', societyId);
    saveState(state);
    return { ok: true, request: req };
  }

  function approveDemoSocietyRequest(state, societyId) {
    const uid = state.currentUser.id;
    const req = state.societyRequests.find(r => r.societyId === societyId && r.studentId === uid && r.status === 'Pending');
    const soc = state.societies.find(s => s.id === societyId);
    if (!req || !soc) return { ok: false, error: 'No pending request found.' };
    req.status = 'Approved';
    soc.memberCount += 1;
    addNotification(state, 'society', `Welcome to ${soc.name}!`, 'Your society membership request was approved (Demo).', 'society-detail', societyId);
    saveState(state);
    return { ok: true };
  }

  function sendSkillRequest(state, payload) {
    const target = state.students.find(s => s.id === payload.toId);
    if (!target) return { ok: false, error: 'Target student not found.' };
    if (target.id === state.currentUser.id) return { ok: false, error: 'You cannot send a request to yourself.' };

    const dup = state.skillRequests.find(r =>
      r.fromId === state.currentUser.id &&
      r.toId === target.id &&
      r.skillRequested === payload.skillRequested &&
      r.status === 'Pending'
    );
    if (dup) return { ok: false, error: `A pending request for ${payload.skillRequested} with ${target.name} already exists.` };

    const slotCheck = validateText(payload.slot, 3, 60, 'Preferred day & time');
    if (!slotCheck.ok) return slotCheck;
    const noteCheck = validateText(payload.note, 5, 300, 'Introductory message');
    if (!noteCheck.ok) return noteCheck;

    const u = state.currentUser;
    const req = {
      id: 'REQ-' + Math.floor(600 + Math.random() * 399),
      fromId: u.id,
      fromName: u.name,
      fromDept: `${u.department} · ${u.year}`,
      fromInitials: u.initials,
      fromColor: u.avatarColor,
      toId: target.id,
      toName: target.name,
      toDept: `${target.department} · ${target.year}`,
      toInitials: target.initials,
      toColor: target.avatarColor,
      skillRequested: payload.skillRequested,
      skillOffered: payload.skillOffered,
      preference: payload.preference || 'In-Person',
      locationOrLink: payload.locationOrLink || 'Central Library Study Pod',
      slot: slotCheck.value,
      note: noteCheck.value,
      status: 'Pending',
      createdAt: 'Just now'
    };

    state.skillRequests.unshift(req);
    addNotification(state, 'skill', `Skill Request Sent to ${target.name}`, `${payload.skillRequested} (${slotCheck.value})`, 'skills');
    saveState(state);
    return { ok: true, request: req };
  }

  function respondSkillRequest(state, reqId, accept) {
    const req = state.skillRequests.find(r => r.id === reqId);
    if (!req) return { ok: false, error: 'Request not found.' };
    if (req.status !== 'Pending') return { ok: false, error: 'Request already processed.' };
    req.status = accept ? 'Accepted' : 'Declined';
    addNotification(
      state,
      'skill',
      `${req.toName === state.currentUser.name ? req.fromName : req.toName} Session ${req.status}`,
      `${req.skillRequested} exchange on ${req.slot}`,
      'skills'
    );
    saveState(state);
    return { ok: true, request: req };
  }

  function createCommunity(state, payload) {
    const nameCheck = validateText(payload.name, 4, 60, 'Squad name');
    if (!nameCheck.ok) return nameCheck;
    const descCheck = validateText(payload.description, 10, 260, 'Squad description');
    if (!descCheck.ok) return descCheck;

    const maxMembers = Number(payload.maxMembers);
    if (!Number.isFinite(maxMembers) || maxMembers < 2 || maxMembers > 100) {
      return { ok: false, error: 'Group capacity must be between 2 and 100 members.' };
    }

    const dup = state.communities.find(c => c.name.toLowerCase() === nameCheck.value.toLowerCase());
    if (dup) return { ok: false, error: 'A community with this name already exists.' };

    const u = state.currentUser;
    const com = {
      id: 'com_' + Date.now(),
      name: nameCheck.value,
      description: descCheck.value,
      category: COMMUNITY_CATEGORIES.includes(payload.category) ? payload.category : 'General Learning',
      creatorId: u.id,
      creatorName: u.name,
      visibility: payload.visibility === 'Private' ? 'Private' : 'Public',
      memberIds: [u.id],
      maxMembers,
      announcements: [
        { id: 'ann_' + Date.now(), authorName: u.name, text: 'Squad created! Introduce yourself in the discussion feed below.', time: 'Just now' }
      ],
      discussions: [],
      createdAt: 'Just now',
      isDemo: false
    };
    state.communities.unshift(com);
    addNotification(state, 'community', `Squad Created: ${com.name}`, `${com.visibility} · Max ${com.maxMembers} members`, 'community-detail', com.id);
    saveState(state);
    return { ok: true, community: com };
  }

  function getCommunityAccessState(state, communityId) {
    const com = state.communities.find(c => c.id === communityId);
    if (!com) return 'missing';
    const uid = state.currentUser.id;
    if (com.memberIds.includes(uid)) return 'member';
    const pending = state.communityRequests.find(r => r.communityId === communityId && r.studentId === uid && r.status === 'Pending');
    if (pending) return 'pending';
    return 'none';
  }

  function joinOrRequestCommunity(state, communityId, note) {
    const com = state.communities.find(c => c.id === communityId);
    if (!com) return { ok: false, error: 'Community not found.' };
    const uid = state.currentUser.id;
    if (com.memberIds.includes(uid)) return { ok: false, error: 'You are already a member of this squad.' };
    if (com.memberIds.length >= com.maxMembers) return { ok: false, error: 'This squad has reached its maximum capacity.' };

    if (com.visibility === 'Public') {
      com.memberIds.push(uid);
      addNotification(state, 'community', `Joined ${com.name}`, 'You can now post in the squad discussion feed.', 'community-detail', com.id);
      saveState(state);
      return { ok: true, joined: true };
    }

    const dupPending = state.communityRequests.find(r => r.communityId === communityId && r.studentId === uid && r.status === 'Pending');
    if (dupPending) return { ok: false, error: 'Your private join request is already pending.' };

    const check = validateText(note || 'Interested in joining this study squad.', 4, 200, 'Request note');
    if (!check.ok) return check;

    const req = {
      id: 'CREQ-' + Math.floor(300 + Math.random() * 699),
      communityId,
      studentId: uid,
      studentName: state.currentUser.name,
      note: check.value,
      status: 'Pending',
      createdAt: 'Just now'
    };
    state.communityRequests.unshift(req);
    addNotification(state, 'community', `Access Requested: ${com.name}`, 'Waiting for squad creator approval (Demo).', 'community-detail', com.id);
    saveState(state);
    return { ok: true, joined: false, request: req };
  }

  function leaveCommunity(state, communityId) {
    const com = state.communities.find(c => c.id === communityId);
    if (!com) return { ok: false, error: 'Community not found.' };
    const uid = state.currentUser.id;
    const idx = com.memberIds.indexOf(uid);
    if (idx < 0) return { ok: false, error: 'You are not a member of this squad.' };
    if (com.creatorId === uid && com.memberIds.length === 1) {
      return { ok: false, error: 'As the sole member and creator, you cannot leave an active squad.' };
    }
    com.memberIds.splice(idx, 1);
    saveState(state);
    return { ok: true };
  }

  function approveCommunityRequest(state, reqId, approve) {
    const req = state.communityRequests.find(r => r.id === reqId);
    if (!req || req.status !== 'Pending') return { ok: false, error: 'Pending request not found.' };
    const com = state.communities.find(c => c.id === req.communityId);
    if (!com) return { ok: false, error: 'Community not found.' };

    if (approve) {
      if (com.memberIds.length >= com.maxMembers) {
        return { ok: false, error: 'Squad is at full capacity.' };
      }
      if (!com.memberIds.includes(req.studentId)) com.memberIds.push(req.studentId);
      req.status = 'Approved';
    } else {
      req.status = 'Declined';
    }
    addNotification(state, 'community', `Squad Request ${req.status}: ${com.name}`, `${req.studentName} was ${req.status.toLowerCase()}.`, 'community-detail', com.id);
    saveState(state);
    return { ok: true };
  }

  function postCommunityMessage(state, communityId, text, isAnnouncement) {
    const com = state.communities.find(c => c.id === communityId);
    if (!com) return { ok: false, error: 'Community not found.' };
    const uid = state.currentUser.id;
    if (!com.memberIds.includes(uid)) return { ok: false, error: 'Join the squad to post messages.' };
    const check = validateText(text, 2, 280, isAnnouncement ? 'Announcement' : 'Message');
    if (!check.ok) return check;

    if (isAnnouncement) {
      if (com.creatorId !== uid && state.role !== 'admin') {
        return { ok: false, error: 'Only the squad creator or coordinator can post announcements.' };
      }
      com.announcements.unshift({ id: 'ann_' + Date.now(), authorName: state.currentUser.name, text: check.value, time: 'Just now' });
    } else {
      com.discussions.unshift({ id: 'disc_' + Date.now(), authorId: uid, authorName: state.currentUser.name, text: check.value, time: 'Just now' });
    }
    saveState(state);
    return { ok: true };
  }

  function getReportVoteCount(state, reportId) {
    return state.reportVotes.filter(v => v.reportId === reportId).length;
  }

  function hasUserVotedReport(state, reportId) {
    const uid = state.currentUser.id;
    return state.reportVotes.some(v => v.reportId === reportId && v.userId === uid);
  }

  function toggleReportVote(state, reportId) {
    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, error: 'Report not found.' };
    const uid = state.currentUser.id;
    const existingIdx = state.reportVotes.findIndex(v => v.reportId === reportId && v.userId === uid);
    let voted = false;
    if (existingIdx >= 0) {
      state.reportVotes.splice(existingIdx, 1);
    } else {
      state.reportVotes.push({ reportId, userId: uid, createdAt: 'Just now' });
      voted = true;
    }
    saveState(state);
    return { ok: true, voted, count: getReportVoteCount(state, reportId) };
  }

  function submitCampusReport(state, payload) {
    const titleCheck = validateText(payload.title, 5, 110, 'Issue title');
    if (!titleCheck.ok) return titleCheck;
    const descCheck = validateText(payload.description, 10, 500, 'Issue description');
    if (!descCheck.ok) return descCheck;

    const category = PULSE_CATEGORIES.includes(payload.category) ? payload.category : 'Classroom Facilities';
    const location = CAMPUS_LOCATIONS.includes(payload.location) ? payload.location : String(payload.location || 'Campus').trim();
    const newId = 'CP-2026-' + Math.floor(2000 + Math.random() * 7999);
    const anon = Boolean(payload.anonymous);

    const report = {
      id: newId,
      title: titleCheck.value,
      description: descCheck.value,
      category,
      location,
      status: 'Submitted',
      assignedTo: 'Unassigned',
      staffNote: 'Report logged locally in Campus Pulse demo.',
      anonymous: anon,
      reporterId: state.currentUser.id,
      reporterName: anon ? 'Anonymous Student' : state.currentUser.name,
      photoDataUrl: payload.photoDataUrl || null,
      createdAt: 'Just now',
      timeline: [
        { label: 'Submitted', time: 'Just now', done: true },
        { label: 'Under Review', time: 'Pending', done: false },
        { label: 'In Progress', time: 'Waiting', done: false },
        { label: 'Resolved', time: 'Waiting', done: false }
      ]
    };

    state.reports.unshift(report);
    state.reportVotes.push({ reportId: newId, userId: state.currentUser.id, createdAt: 'Just now' });
    addNotification(state, 'pulse', `Campus Pulse Logged: ${newId}`, `"${report.title}" is now Submitted.`, 'pulse-detail', newId);
    saveState(state);
    return { ok: true, report };
  }

  function adminUpdateReport(state, reportId, updates) {
    if (state.role !== 'admin') {
      return { ok: false, error: 'Unauthorized: Switch to Staff Admin role to update Campus Pulse reports.' };
    }
    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, error: 'Report not found.' };

    if (updates.assignedTo && STAFF_TEAMS.includes(updates.assignedTo)) {
      rep.assignedTo = updates.assignedTo;
    }

    if (updates.status && PULSE_STATUSES.includes(updates.status)) {
      rep.status = updates.status;
      const idx = PULSE_STATUSES.indexOf(updates.status);
      const assignLabel = rep.assignedTo && rep.assignedTo !== 'Unassigned'
        ? `Under Review (${rep.assignedTo})`
        : 'Under Review';

      rep.timeline = [
        { label: 'Submitted', time: rep.timeline[0] ? rep.timeline[0].time : 'Logged', done: true },
        { label: assignLabel, time: idx >= 1 ? 'Updated just now' : 'Pending', done: idx >= 1 },
        { label: 'In Progress', time: idx >= 2 ? 'Updated just now' : 'Waiting', done: idx >= 2 },
        { label: 'Resolved', time: idx >= 3 ? 'Verified just now' : 'Waiting', done: idx >= 3 }
      ];
    }

    if (typeof updates.staffNote === 'string' && updates.staffNote.trim()) {
      rep.staffNote = updates.staffNote.trim().slice(0, 240);
    } else if (updates.status) {
      rep.staffNote = `Demo admin status set to ${rep.status} (${rep.assignedTo}).`;
    }

    addNotification(state, 'pulse', `Pulse Update: ${rep.id}`, `${rep.title} is now "${rep.status}".`, 'pulse-detail', rep.id);
    saveState(state);
    return { ok: true, report: rep };
  }

  function suggestPulseCategory(text) {
    const t = String(text || '').toLowerCase();
    if (/(fan|chair|desk|bench|window|door|ac|air condition|board)/.test(t)) return 'Classroom Facilities';
    if (/(projector|hdmi|mic|speaker|screen|smartboard|audio|video)/.test(t)) return 'Projectors & AV';
    if (/(water|cooler|ro|tap|drinking|filter|leak)/.test(t)) return 'Drinking Water';
    if (/(washroom|toilet|bathroom|clean|soap|hygiene|smell|bin)/.test(t)) return 'Washrooms & Hygiene';
    if (/(lab|oscilloscope|microscope|pc|computer|keyboard|mouse|equipment|printer)/.test(t)) return 'Lab Equipment';
    if (/(power|light|bulb|switch|socket|electric|short|wifi|outage)/.test(t)) return 'Electricity & Power';
    if (/(exam|timetable|id card|fee|library|notice|admin|attendance)/.test(t)) return 'Academic & Admin';
    if (/(gate|lighting|stairs|ramp|security|safety|railing)/.test(t)) return 'Campus Safety & Access';
    return null;
  }

  global.CampusSphereData = {
    SOCIETY_CATEGORIES,
    SKILL_CATEGORIES,
    COMMUNITY_CATEGORIES,
    PULSE_CATEGORIES,
    PULSE_STATUSES,
    STAFF_TEAMS,
    CAMPUS_LOCATIONS,
    createInitialState,
    sanitizeState,
    loadState,
    saveState,
    resetState,
    validateText,
    validateEmail,
    validateImageFile,
    evaluateSkillMatch,
    getMatchedPeers,
    getSocietyMembershipStatus,
    toggleSocietyBookmark,
    requestSocietyMembership,
    approveDemoSocietyRequest,
    sendSkillRequest,
    respondSkillRequest,
    createCommunity,
    getCommunityAccessState,
    joinOrRequestCommunity,
    leaveCommunity,
    approveCommunityRequest,
    postCommunityMessage,
    getReportVoteCount,
    hasUserVotedReport,
    toggleReportVote,
    submitCampusReport,
    adminUpdateReport,
    suggestPulseCategory
  };
})(window);
