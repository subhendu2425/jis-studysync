/**
 * JIS StudySync - Main JavaScript
 * Handles storage, navigation, Pomodoro timer, and UI interactions
 */

const STORAGE_KEYS = {
  PROFILE: 'jis_profile',
  FOCUS: 'jis_focus',
  PROGRESS: 'jis_progress',
  STUDY_HOURS: 'jis_study_hours'
};

const DEFAULT_PROFILE = {
  name: 'Arjun Mehta',
  email: 'arjun.mehta@jis.edu',
  department: 'Computer Science & Engineering',
  semester: '6th Semester',
  avatar: 'AM',
  favoriteSubjects: ['DSA', 'DBMS', 'Operating Systems'],
  activeSubject: 'Data Structures & Algorithms'
};

const SUBJECTS = [
  { id: 'dsa', name: 'DSA', icon: '{ }', students: 342, popularity: 5 },
  { id: 'dbms', name: 'DBMS', icon: 'DB', students: 218, popularity: 4 },
  { id: 'os', name: 'Operating Systems', icon: 'OS', students: 186, popularity: 4 },
  { id: 'cn', name: 'Computer Networks', icon: 'CN', students: 154, popularity: 3 },
  { id: 'java', name: 'Java', icon: 'Jv', students: 267, popularity: 4 },
  { id: 'python', name: 'Python', icon: 'Py', students: 298, popularity: 5 },
  { id: 'aiml', name: 'AI/ML', icon: 'AI', students: 203, popularity: 4 },
  { id: 'web', name: 'Web Development', icon: 'WD', students: 275, popularity: 5 },
  { id: 'aptitude', name: 'Aptitude', icon: 'Ap', students: 412, popularity: 5 }
];

const STUDY_ROOMS = [
  { id: 'dsa-prep', name: 'DSA Interview Prep', subject: 'DSA', members: 24, description: 'Daily problem-solving sessions focused on coding interview preparation and competitive programming.' },
  { id: 'dbms-rev', name: 'DBMS Revision Group', subject: 'DBMS', members: 18, description: 'Collaborative revision covering normalization, SQL queries, transactions, and indexing concepts.' },
  { id: 'java-batch', name: 'Java Placement Batch', subject: 'Java', members: 32, description: 'Structured Java preparation for campus placements with OOP, collections, and project discussions.' },
  { id: 'os-circle', name: 'Operating Systems Study Circle', subject: 'OS', members: 15, description: 'Deep dives into process scheduling, memory management, and synchronization mechanisms.' },
  { id: 'cn-lab', name: 'CN Lab Practice', subject: 'CN', members: 12, description: 'Hands-on networking labs, protocol analysis, and subnetting practice sessions.' },
  { id: 'ml-study', name: 'AI/ML Study Group', subject: 'AI/ML', members: 21, description: 'Machine learning fundamentals, model training discussions, and project collaboration.' }
];

const Storage = {
  get(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

function getProfile() {
  return Storage.get(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
}

function getFocusData() {
  return Storage.get(STORAGE_KEYS.FOCUS, {
    sessionsCompleted: 0,
    totalMinutes: 0,
    todaySessions: 0,
    lastSessionDate: null
  });
}

function getProgressData() {
  return Storage.get(STORAGE_KEYS.PROGRESS, {
    studyHours: 47.5,
    weeklyGoal: 20,
    weeklyCompleted: 14.5,
    subjectsProgress: {
      DSA: 72,
      DBMS: 58,
      OS: 45,
      Java: 63
    }
  });
}

function saveFocusSession(minutes) {
  const focus = getFocusData();
  const today = new Date().toDateString();
  if (focus.lastSessionDate !== today) {
    focus.todaySessions = 0;
  }
  focus.sessionsCompleted += 1;
  focus.todaySessions += 1;
  focus.totalMinutes += minutes;
  focus.lastSessionDate = today;
  Storage.set(STORAGE_KEYS.FOCUS, focus);

  const progress = getProgressData();
  progress.studyHours = Math.round((progress.studyHours + minutes / 60) * 10) / 10;
  progress.weeklyCompleted = Math.round((progress.weeklyCompleted + minutes / 60) * 10) / 10;
  Storage.set(STORAGE_KEYS.PROGRESS, progress);
}

function initSidebar() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay?.classList.toggle('open');
  });
  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
}

function setActiveNav() {
  const page = document.body.dataset.page;
  if (!page) return;
  document.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
}

function initFadeIn() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

function initLandingNav() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const navActions = document.getElementById('nav-actions');
  const nav = document.getElementById('landing-nav');

  toggle?.addEventListener('click', () => {
    toggle.classList.toggle('active');
    navLinks?.classList.toggle('mobile-open');
    navActions?.classList.toggle('mobile-open');
  });

  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 20);
  });
}

function renderPopularity(level) {
  let html = '<div class="popularity-bar">';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="popularity-dot${i <= level ? ' active' : ''}"></span>`;
  }
  return html + '</div>';
}

function renderSubjects(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = SUBJECTS.map(s => `
    <div class="card subject-card fade-in">
      <div class="subject-card-header">
        <div class="subject-icon">${s.icon}</div>
        <div class="popularity">${renderPopularity(s.popularity)}</div>
      </div>
      <h3>${s.name}</h3>
      <div class="subject-students"><span class="live-dot"></span>${s.students} students active</div>
    </div>
  `).join('');
  initFadeIn();
}

function renderRooms(containerId, limit) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const rooms = limit ? STUDY_ROOMS.slice(0, limit) : STUDY_ROOMS;
  container.innerHTML = rooms.map(r => `
    <div class="card room-card fade-in">
      <div class="room-card-header">
        <span class="badge badge-accent">${r.subject}</span>
        <span class="badge">${r.members} members</span>
      </div>
      <h3>${r.name}</h3>
      <p class="room-card-desc">${r.description}</p>
      <div class="room-card-footer">
        <div class="members-avatars">
          <div class="avatar">AK</div>
          <div class="avatar">PS</div>
          <div class="avatar">RM</div>
          <div class="avatar">+${Math.max(r.members - 3, 0)}</div>
        </div>
        <a href="chat.html" class="btn btn-primary btn-sm">Join Room</a>
      </div>
    </div>
  `).join('');
  initFadeIn();
}

function initDashboard() {
  const profile = getProfile();
  const focus = getFocusData();
  const progress = getProgressData();

  const welcome = document.getElementById('welcome-name');
  if (welcome) welcome.textContent = profile.name.split(' ')[0];

  const profileName = document.getElementById('profile-name');
  if (profileName) profileName.textContent = profile.name;

  const profileDept = document.getElementById('profile-dept');
  if (profileDept) profileDept.textContent = profile.department;

  const profileSem = document.getElementById('profile-semester');
  if (profileSem) profileSem.textContent = profile.semester;

  const profileAvatar = document.getElementById('profile-avatar');
  if (profileAvatar) profileAvatar.textContent = profile.avatar;

  const activeSubject = document.getElementById('active-subject');
  if (activeSubject) activeSubject.textContent = profile.activeSubject;

  const studyHours = document.getElementById('stat-study-hours');
  if (studyHours) studyHours.textContent = progress.studyHours + 'h';

  const focusSessions = document.getElementById('stat-focus-sessions');
  if (focusSessions) focusSessions.textContent = focus.sessionsCompleted;

  const todayFocus = document.getElementById('stat-today-focus');
  if (todayFocus) todayFocus.textContent = focus.todaySessions;

  const weeklyProgress = document.getElementById('weekly-progress');
  const weeklyBar = document.getElementById('weekly-progress-bar');
  if (weeklyProgress && weeklyBar) {
    const pct = Math.min(100, Math.round((progress.weeklyCompleted / progress.weeklyGoal) * 100));
    weeklyProgress.textContent = pct + '%';
    weeklyBar.style.width = pct + '%';
  }

  const focusSummary = document.getElementById('focus-summary-minutes');
  if (focusSummary) focusSummary.textContent = focus.totalMinutes + ' min';

  const subjectProgress = document.getElementById('subject-progress-list');
  if (subjectProgress) {
    subjectProgress.innerHTML = Object.entries(progress.subjectsProgress).map(([name, pct]) => `
      <div style="margin-bottom:16px">
        <div class="flex justify-between" style="margin-bottom:6px">
          <span style="font-size:0.875rem">${name}</span>
          <span style="font-size:0.8125rem;color:var(--text-muted)">${pct}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
    `).join('');
  }

  const recommendedRooms = document.getElementById('recommended-rooms');
  if (recommendedRooms) {
    recommendedRooms.innerHTML = STUDY_ROOMS.slice(0, 3).map(r => `
      <div class="room-list-item">
        <div class="room-info">
          <h4>${r.name}</h4>
          <div class="room-meta"><span class="badge badge-accent">${r.subject}</span><span>${r.members} members online</span></div>
        </div>
        <a href="chat.html" class="btn btn-secondary btn-sm">Join</a>
      </div>
    `).join('');
  }

  renderSubjects('subjects-grid');
}

function initProfile() {
  const profile = getProfile();
  const focus = getFocusData();
  const progress = getProgressData();

  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  setText('profile-full-name', profile.name);
  setText('profile-email', profile.email);
  setText('profile-department', profile.department);
  setText('profile-semester', profile.semester);
  setText('profile-avatar-lg', profile.avatar);
  setText('profile-study-hours', progress.studyHours + ' hours');
  setText('profile-focus-sessions', focus.sessionsCompleted + ' sessions');
  setText('profile-focus-minutes', focus.totalMinutes + ' minutes');
  setText('profile-weekly-progress', Math.round((progress.weeklyCompleted / progress.weeklyGoal) * 100) + '%');

  const favSubjects = document.getElementById('favorite-subjects');
  if (favSubjects) {
    favSubjects.innerHTML = profile.favoriteSubjects.map(s => `<span class="badge badge-accent">${s}</span>`).join('');
  }

  const achievements = [
    { id: 'first-session', title: 'First Focus', desc: 'Complete your first Pomodoro', icon: '1', unlock: focus.sessionsCompleted >= 1 },
    { id: 'study-streak', title: 'Study Streak', desc: '5 focus sessions completed', icon: '5', unlock: focus.sessionsCompleted >= 5 },
    { id: 'deep-work', title: 'Deep Work', desc: '100 minutes of focused study', icon: '100', unlock: focus.totalMinutes >= 100 },
    { id: 'room-joiner', title: 'Collaborator', desc: 'Join a study room', icon: 'C', unlock: true },
    { id: 'subject-master', title: 'Subject Explorer', desc: 'Explore 3+ subjects', icon: 'S', unlock: true },
    { id: 'goal-crusher', title: 'Goal Crusher', desc: 'Reach weekly study goal', icon: 'G', unlock: progress.weeklyCompleted >= progress.weeklyGoal }
  ];

  const achGrid = document.getElementById('achievements-grid');
  if (achGrid) {
    achGrid.innerHTML = achievements.map(a => `
      <div class="card achievement-card${a.unlock ? ' unlocked' : ''}">
        <div class="achievement-icon">${a.icon}</div>
        <h4>${a.title}</h4>
        <p>${a.desc}</p>
      </div>
    `).join('');
  }
}

const PomodoroTimer = {
  workDuration: 25 * 60,
  breakDuration: 5 * 60,
  timeLeft: 25 * 60,
  isRunning: false,
  isBreak: false,
  interval: null,
  sessionCount: 0,

  init() {
    this.display = document.getElementById('timer-display');
    this.modeLabel = document.getElementById('focus-mode-label');
    this.startBtn = document.getElementById('timer-start');
    this.pauseBtn = document.getElementById('timer-pause');
    this.resetBtn = document.getElementById('timer-reset');
    if (!this.display) return;

    this.startBtn?.addEventListener('click', () => this.start());
    this.pauseBtn?.addEventListener('click', () => this.pause());
    this.resetBtn?.addEventListener('click', () => this.reset());
    this.updateDisplay();
    this.updateStats();
    this.updateSessionDots();
  },

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  },

  updateDisplay() {
    if (this.display) this.display.textContent = this.formatTime(this.timeLeft);
    if (this.modeLabel) this.modeLabel.textContent = this.isBreak ? 'Break Time' : 'Focus Session';
  },

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.interval = setInterval(() => {
      this.timeLeft--;
      this.updateDisplay();
      if (this.timeLeft <= 0) this.completeSession();
    }, 1000);
  },

  pause() {
    this.isRunning = false;
    clearInterval(this.interval);
  },

  reset() {
    this.pause();
    this.isBreak = false;
    this.timeLeft = this.workDuration;
    this.updateDisplay();
    this.updateSessionDots();
  },

  completeSession() {
    this.pause();
    if (!this.isBreak) {
      saveFocusSession(25);
      this.sessionCount++;
      this.isBreak = true;
      this.timeLeft = this.breakDuration;
    } else {
      this.isBreak = false;
      this.timeLeft = this.workDuration;
    }
    this.updateDisplay();
    this.updateStats();
    this.updateSessionDots();
  },

  updateStats() {
    const focus = getFocusData();
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('focus-stat-sessions', focus.sessionsCompleted);
    setText('focus-stat-minutes', focus.totalMinutes);
    setText('focus-stat-today', focus.todaySessions);
  },

  updateSessionDots() {
    const container = document.getElementById('session-dots');
    if (!container) return;
    const total = 4;
    const completed = getFocusData().todaySessions % total;
    container.innerHTML = Array.from({ length: total }, (_, i) => {
      let cls = 'session-dot';
      if (i < completed) cls += ' completed';
      else if (i === completed && this.isRunning && !this.isBreak) cls += ' active';
      return `<span class="${cls}"></span>`;
    }).join('');
  }
};

const CHAT_MESSAGES = {
  'dsa-prep': [
    { author: 'Priya Sharma', avatar: 'PS', time: '10:32 AM', text: 'Has anyone solved today\'s LeetCode daily? The graph problem was tricky.' },
    { author: 'Rahul Mishra', avatar: 'RM', time: '10:35 AM', text: 'Yes! Used BFS with a visited set. Happy to share my approach.' },
    { author: 'You', avatar: 'AM', time: '10:38 AM', text: 'Starting the session now. Let\'s do 3 medium problems today.', own: true },
    { author: 'Ananya Kulkarni', avatar: 'AK', time: '10:40 AM', text: 'I\'ll join in 5 minutes. Currently reviewing tree traversals.' }
  ],
  'dbms-rev': [
    { author: 'Vikram Singh', avatar: 'VS', time: '2:15 PM', text: 'Can someone explain 3NF vs BCNF with a simple example?' },
    { author: 'You', avatar: 'AM', time: '2:18 PM', text: 'BCNF is stricter — every determinant must be a candidate key.', own: true }
  ]
};

function initChat() {
  const roomsList = document.getElementById('chat-rooms-list');
  const messagesArea = document.getElementById('chat-messages');
  const roomTitle = document.getElementById('chat-room-title');
  const roomDesc = document.getElementById('chat-room-desc');
  const composer = document.getElementById('chat-composer-input');
  const sendBtn = document.getElementById('chat-send-btn');
  let activeRoom = 'dsa-prep';

  if (roomsList) {
    roomsList.innerHTML = STUDY_ROOMS.slice(0, 5).map(r => `
      <div class="chat-room-item${r.id === activeRoom ? ' active' : ''}" data-room="${r.id}">
        <div class="chat-room-icon">${r.subject.substring(0, 2)}</div>
        <div class="chat-room-details"><h4>${r.name}</h4><p>${r.members} members</p></div>
      </div>
    `).join('');

    roomsList.addEventListener('click', e => {
      const item = e.target.closest('.chat-room-item');
      if (!item) return;
      activeRoom = item.dataset.room;
      roomsList.querySelectorAll('.chat-room-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      loadMessages(activeRoom);
    });
  }

  function loadMessages(roomId) {
    const room = STUDY_ROOMS.find(r => r.id === roomId);
    if (roomTitle) roomTitle.textContent = room?.name || 'Study Room';
    if (roomDesc) roomDesc.textContent = room?.members + ' members online';
    const messages = CHAT_MESSAGES[roomId] || CHAT_MESSAGES['dsa-prep'];
    if (messagesArea) {
      messagesArea.innerHTML = messages.map(m => `
        <div class="message${m.own ? ' own' : ''}">
          <div class="message-avatar">${m.avatar}</div>
          <div class="message-content">
            <div class="message-header"><span class="message-author">${m.author}</span><span class="message-time">${m.time}</span></div>
            <p class="message-text">${m.text}</p>
          </div>
        </div>
      `).join('');
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }
  }

  function sendMessage() {
    const text = composer?.value.trim();
    if (!text || !messagesArea) return;
    if (!CHAT_MESSAGES[activeRoom]) CHAT_MESSAGES[activeRoom] = [];
    CHAT_MESSAGES[activeRoom].push({ author: 'You', avatar: 'AM', time: 'Now', text, own: true });
    composer.value = '';
    loadMessages(activeRoom);
  }

  sendBtn?.addEventListener('click', sendMessage);
  composer?.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });
  loadMessages(activeRoom);

  const membersList = document.getElementById('members-list');
  if (membersList) {
    const members = [
      { name: 'Priya Sharma', avatar: 'PS', status: 'Online' },
      { name: 'Rahul Mishra', avatar: 'RM', status: 'Online' },
      { name: 'Ananya Kulkarni', avatar: 'AK', status: 'Online' },
      { name: 'You', avatar: 'AM', status: 'Online' },
      { name: 'Vikram Singh', avatar: 'VS', status: 'Away' }
    ];
    membersList.innerHTML = members.map(m => `
      <div class="member-item">
        <div class="avatar">${m.avatar}</div>
        <div><div class="member-name">${m.name}</div><div class="member-status">${m.status}</div></div>
      </div>
    `).join('');
  }
}

function initRoomFilters() {
  const search = document.getElementById('room-search');
  const chips = document.querySelectorAll('.filter-chip');
  if (!search) return;

  search.addEventListener('input', filterRooms);
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      filterRooms();
    });
  });

  function filterRooms() {
    const query = search.value.toLowerCase();
    const activeChip = document.querySelector('.filter-chip.active');
    const subject = activeChip?.dataset.subject || 'all';
    document.querySelectorAll('.room-card').forEach(card => {
      const name = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const subj = card.querySelector('.badge-accent')?.textContent || '';
      const matchQuery = name.includes(query);
      const matchSubject = subject === 'all' || subj === subject;
      card.style.display = matchQuery && matchSubject ? '' : 'none';
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  setActiveNav();
  initFadeIn();
  initLandingNav();

  const page = document.body.dataset.page;
  switch (page) {
    case 'dashboard': initDashboard(); break;
    case 'rooms': renderRooms('rooms-grid'); initRoomFilters(); break;
    case 'chat': initChat(); break;
    case 'focus': PomodoroTimer.init(); break;
    case 'profile': initProfile(); break;
  }
});
