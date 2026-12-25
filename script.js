/* ============================================================================
   TECHNOVIZA 2K27 — Multi-Page Application Logic
   Pure HTML/CSS/JS (No frameworks or build tools required)

   Pages:
   - index.html    (data-page="home")
   - events.html   (data-page="events")
   - register.html (data-page="register")
   - payment.html  (data-page="payment")
   - contact.html  (data-page="contact")
   ============================================================================ */

const CONFIG = {
  // Paste your deployed Google Apps Script Web App URL here (ends with /exec)
  // Leave empty until you deploy Code.gs (see README.md).
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbyVW-IkIwi-wu59mlFpfjYJx-2-YC4Y9zba5HV9j4OK1Rrb-NM_spFMAAUcpp_NgMJv/exec',

  EVENT_TITLE: 'TECHNOVIZA 2K27',
  FEE_PER_PERSON: 300,
  UPI_ID: '8073911926@nyes',
  PAYEE_NAME: 'TECHNOVIZA 2K27',

  // Optional: static FamPay/UPI QR image path (e.g. 'qr.png')
  STATIC_QR_IMAGE_URL: '',

  // Registration closes after 27/01/2027 11:59 PM IST (enforced on server too)
  DEADLINE_ISO: '2027-01-27T23:59:59+05:30',

  // Additional team members allowed besides the Team Leader (4 => up to 5 total)
  MAX_TEAM_MEMBERS: 4,

  ALLOWED_YEARS: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / Other'],

  // sessionStorage keys for carrying details between pages
  STORAGE_REG_KEY: 'technoviza2k27_registration',
  STORAGE_PREFILL_EVENT_KEY: 'technoviza2k27_prefill_event',
};

/* ============================================================================
   EDITABLE EVENTS DATA
   Order:
   1. Paper Presentation
   2. Project Presentation
   3. Web Design
   4. Technical Quiz
   ============================================================================ */
const EVENTS_CONFIG = [
  {
    id: 'paper-presentation',
    name: 'Paper Presentation',
    tagline: 'Pitch original AI/ML research ideas, innovations, or case studies to expert judges.',
    timing: '10:00 AM – 12:00 PM',
    teamSize: '1–3 members',
    venue: 'College Auditorium',
    icon: 'paper',
    rules: [
      'Topics can cover AI, Machine Learning, Data Science, Deep Learning, IoT, or emerging tech.',
      'Each team gets 8 minutes for presentation followed by 2 minutes of Q&A.',
      'Bring your slides in PDF or PPTX format on a USB drive (and keep a backup copy).',
      'Plagiarized content will lead to immediate disqualification.',
      'Judges’ decisions will be final and binding.',
    ],
  },
  {
    id: 'project-presentation',
    name: 'Project Presentation',
    tagline: 'Demonstrate working software prototypes, ML models, or hardware innovations live.',
    timing: '10:30 AM – 12:30 PM',
    teamSize: '1–4 members',
    venue: 'AIML Expo Hall',
    icon: 'project',
    rules: [
      'Projects must be working prototypes (software, AI/ML demo, or hardware).',
      'Teams must carry their own laptops, chargers, and required sensors/components.',
      'Explain problem statement, architecture, live demo, and real-world impact.',
      'Evaluation covers innovation, technical depth, usability, and presentation clarity.',
      'Judges’ decisions will be final and binding.',
    ],
  },
  {
    id: 'web-design',
    name: 'Web Design',
    tagline: 'Design and build a sharp, responsive web interface under a live timed challenge.',
    timing: '01:30 PM – 03:00 PM',
    teamSize: '1–2 members',
    venue: 'AIML Computing Lab',
    icon: 'web',
    rules: [
      'The design theme/problem statement will be announced on the spot.',
      'Participants must build using HTML, CSS, and JavaScript (no pre-built templates).',
      'AI website builders or copying full layouts from the web is prohibited.',
      'Judging focuses on visual design, responsiveness, creativity, and clean functionality.',
      'Systems will be provided; bring your college ID card to enter the lab.',
    ],
  },
  {
    id: 'technical-quiz',
    name: 'Technical Quiz',
    tagline: 'Put your speed and core CS/AI fundamentals to the test across rapid-fire rounds.',
    timing: '02:00 PM – 03:15 PM',
    teamSize: '1–2 members',
    venue: 'Seminar Hall',
    icon: 'quiz',
    rules: [
      'Questions span AI/ML basics, Python, C/Java, DBMS, OS, Networks, and tech trends.',
      'Round 1: Written / MCQ prelims. Top teams advance to the onstage final round.',
      'Use of mobile phones, smartwatches, or internet search during rounds is strictly prohibited.',
      'In case of a tie, a sudden-death tie-breaker round will decide the winner.',
      'Quiz master’s decisions will be final.',
    ],
  },
];

/* Crisp inline SVG icons for event cards */
const EVENT_ICONS = {
  paper: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/></svg>`,
  project: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>`,
  quiz: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  web: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><polyline points="8 9 6 11 8 13"/><polyline points="16 9 18 11 16 13"/><line x1="13" y1="8" x2="11" y2="14"/></svg>`,
};

/* ============================================================================
   Application State
   ============================================================================ */
const state = {
  registrationClosed: false,
  clockOffsetMs: 0,
  submitting: false,
  activeModalEventId: null,
  lastQrAmount: null,
  toastTimer: null,
  pendingRegistration: null,
};

const deadlineMs = new Date(CONFIG.DEADLINE_ISO).getTime();

/* ============================================================================
   DOM & Utility Helpers
   ============================================================================ */
const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function showToast(message) {
  const toast = $('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2600);
}

function nowMs() {
  return Date.now() + state.clockOffsetMs;
}

function normalizePhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

function loadSavedRegistration() {
  try {
    const raw = sessionStorage.getItem(CONFIG.STORAGE_REG_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    if (!data.leaderName || !data.email || !data.phone || !Array.isArray(data.events) || data.events.length === 0) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function saveRegistrationToSession(data) {
  try {
    sessionStorage.setItem(CONFIG.STORAGE_REG_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function clearSavedRegistration() {
  try {
    sessionStorage.removeItem(CONFIG.STORAGE_REG_KEY);
    sessionStorage.removeItem(CONFIG.STORAGE_PREFILL_EVENT_KEY);
  } catch {
    // Ignore
  }
}

/* ============================================================================
   Initialization (Page-Aware Router)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page || 'home';

  initNavigation();
  checkDeadlineLocal();
  syncServerStatus();

  if (page === 'home') {
    initNeuralCanvas();
    initCountdown();
  } else if (page === 'events') {
    renderEventCards();
    initRulesModal();
  } else if (page === 'register') {
    initRegisterPage();
  } else if (page === 'payment') {
    initPaymentPage();
  }
});

/* ============================================================================
   Shared Navigation & Copy Buttons
   ============================================================================ */
function initNavigation() {
  const toggle = $('menuToggle');
  const nav = $('navLinks');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.copy-phone-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const phone = btn.getAttribute('data-phone') || '';
      await copyText(phone, `Copied ${phone}`);
    });
  });
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    showToast(successMsg);
  }
}

/* ============================================================================
   Animated AI Neural Network Canvas Banner (index.html)
   ============================================================================ */
function initNeuralCanvas() {
  const canvas = $('neuralCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: null, y: null };
  let rafId = null;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(72, Math.max(28, Math.floor((width * height) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.9 + 1.2,
      hue: Math.random() > 0.42 ? '0, 229, 255' : '139, 92, 246',
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 640 ? 105 : 140;

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!prefersReduced) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.strokeStyle = `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (pointer.x !== null && pointer.y !== null) {
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 155) {
          const alpha = (1 - pd / 155) * 0.42;
          ctx.strokeStyle = `rgba(168, 85, 247, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${a.hue}, 0.85)`;
      ctx.fill();
    }

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  resize();
  drawFrame();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      resize();
      drawFrame();
    }, 150);
  });

  canvas.parentElement.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('pointerleave', () => {
    pointer.x = null;
    pointer.y = null;
  });
}

/* ============================================================================
   Countdown & Deadline Enforcement (All Pages)
   ============================================================================ */
function checkDeadlineLocal() {
  if (nowMs() > deadlineMs) {
    setRegistrationClosed(true);
  }
}

function initCountdown() {
  const daysEl = $('cdDays');
  if (!daysEl) return;

  const tick = () => {
    const diff = deadlineMs - nowMs();
    if (diff <= 0) {
      setRegistrationClosed(true);
      daysEl.textContent = '00';
      $('cdHours').textContent = '00';
      $('cdMins').textContent = '00';
      $('cdSecs').textContent = '00';
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    $('cdHours').textContent = String(hours).padStart(2, '0');
    $('cdMins').textContent = String(mins).padStart(2, '0');
    $('cdSecs').textContent = String(secs).padStart(2, '0');
  };

  tick();
  setInterval(tick, 1000);
}

function setRegistrationClosed(closed) {
  state.registrationClosed = closed;
  if (!closed) return;

  const pill = $('heroStatusPill');
  const statusText = $('heroStatusText');
  const countdownLabel = $('countdownLabel');
  if (pill) {
    pill.classList.remove('status-open');
    pill.classList.add('status-closed');
  }
  if (statusText) statusText.textContent = 'Registrations Closed';
  if (countdownLabel) countdownLabel.textContent = 'Registration closed on 27/01/2027';

  const navBtn = $('navRegisterBtn');
  if (navBtn) navBtn.textContent = 'Closed';

  const mobileBtn = $('mobileCtaBtn');
  if (mobileBtn) mobileBtn.textContent = 'Closed';

  const closedBanner = $('closedBanner');
  if (closedBanner) closedBanner.classList.remove('hidden');

  const regForm = $('registrationForm');
  if (regForm) {
    regForm.classList.add('is-closed');
    regForm.querySelectorAll('input, select, button').forEach((el) => {
      el.disabled = true;
    });
    const continueBtnText = $('continueBtnText');
    if (continueBtnText) continueBtnText.textContent = 'Registrations Closed';
  }

  const payForm = $('paymentForm');
  if (payForm) {
    payForm.classList.add('is-closed');
    payForm.querySelectorAll('input, select, button').forEach((el) => {
      el.disabled = true;
    });
    const submitBtnText = $('submitBtnText');
    if (submitBtnText) submitBtnText.textContent = 'Registrations Closed';
  }
}

async function syncServerStatus() {
  if (!CONFIG.SCRIPT_URL || !CONFIG.SCRIPT_URL.startsWith('https://')) return;
  try {
    const res = await fetch(CONFIG.SCRIPT_URL, { method: 'GET' });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.serverTimeMs === 'number') {
      state.clockOffsetMs = data.serverTimeMs - Date.now();
    }
    if (data.registrationOpen === false) {
      setRegistrationClosed(true);
    }
  } catch {
    // Non-fatal; deadline is always strictly enforced on server POST too.
  }
}

/* ============================================================================
   EVENTS PAGE (events.html)
   ============================================================================ */
function renderEventCards() {
  const grid = $('eventsGrid');
  if (!grid) return;

  grid.innerHTML = EVENTS_CONFIG.map((ev, index) => {
    const previewRules = ev.rules.slice(0, 2);
    return `
      <article class="event-card">
        <div class="event-card-top">
          <div class="event-icon-box" aria-hidden="true">
            ${EVENT_ICONS[ev.icon] || EVENT_ICONS.paper}
          </div>
          <span class="event-time-badge">${escapeHtml(ev.timing)}</span>
        </div>
        <h3>${index + 1}. ${escapeHtml(ev.name)}</h3>
        <p class="event-tagline">${escapeHtml(ev.tagline)}</p>
        <div class="event-meta-pills">
          <span class="event-pill">Team: ${escapeHtml(ev.teamSize)}</span>
          <span class="event-pill">Venue: ${escapeHtml(ev.venue)}</span>
        </div>
        <ul class="event-rules-preview">
          ${previewRules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
        <div class="event-card-actions">
          <button type="button" class="btn btn-secondary btn-sm view-rules-btn" data-event-id="${escapeHtml(ev.id)}">
            Rules &amp; Timings
          </button>
          <button type="button" class="btn btn-primary btn-sm go-register-btn" data-event-name="${escapeHtml(ev.name)}">
            Select &amp; Register
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.view-rules-btn').forEach((btn) => {
    btn.addEventListener('click', () => openRulesModal(btn.dataset.eventId));
  });

  grid.querySelectorAll('.go-register-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        sessionStorage.setItem(CONFIG.STORAGE_PREFILL_EVENT_KEY, btn.dataset.eventName);
      } catch {
        // Ignore
      }
      window.location.href = 'register.html';
    });
  });
}

function initRulesModal() {
  const rulesModal = $('rulesModal');
  if (!rulesModal) return;

  const closeRules = () => rulesModal.classList.add('hidden');
  $('closeRulesModal').addEventListener('click', closeRules);
  $('modalCloseBtn').addEventListener('click', closeRules);
  rulesModal.addEventListener('click', (e) => {
    if (e.target === rulesModal) closeRules();
  });

  $('modalSelectBtn').addEventListener('click', () => {
    const ev = EVENTS_CONFIG.find((item) => item.id === state.activeModalEventId);
    closeRules();
    if (ev) {
      try {
        sessionStorage.setItem(CONFIG.STORAGE_PREFILL_EVENT_KEY, ev.name);
      } catch {
        // Ignore
      }
      window.location.href = 'register.html';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeRules();
  });
}

function openRulesModal(eventId) {
  const ev = EVENTS_CONFIG.find((item) => item.id === eventId);
  if (!ev) return;

  state.activeModalEventId = eventId;
  $('modalEventTiming').textContent = ev.timing;
  $('modalEventTitle').textContent = ev.name;
  $('modalEventDesc').textContent = ev.tagline;
  $('modalEventMeta').innerHTML = `
    <span class="event-pill">Team: ${escapeHtml(ev.teamSize)}</span>
    <span class="event-pill">Venue: ${escapeHtml(ev.venue)}</span>
    <span class="event-pill">Fee: ₹${CONFIG.FEE_PER_PERSON} / person</span>
  `;
  $('modalEventRules').innerHTML = ev.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
  $('modalSelectBtn').disabled = state.registrationClosed;
  $('rulesModal').classList.remove('hidden');
}

/* ============================================================================
   REGISTER PAGE (register.html)
   Saves validated details in sessionStorage and navigates to payment.html
   ============================================================================ */
function initRegisterPage() {
  renderEventCheckboxes();
  initTeamMembers();

  const saved = loadSavedRegistration();
  if (saved) {
    $('leaderName').value = saved.leaderName || '';
    $('email').value = saved.email || '';
    $('phone').value = saved.phone || '';
    $('college').value = saved.college || '';
    $('department').value = saved.department || '';
    $('year').value = saved.year || '';

    if (Array.isArray(saved.events)) {
      saved.events.forEach((evName) => {
        const cb = document.querySelector(`input[name="events"][value="${CSS.escape(evName)}"]`);
        if (cb) {
          cb.checked = true;
          cb.closest('.event-checkbox').classList.add('checked');
        }
      });
    }

    if (Array.isArray(saved.teamMembers)) {
      saved.teamMembers.forEach((name) => addMemberRow(name));
    }
  }

  // Also pre-select event if user clicked "Select & Register" from events.html
  try {
    const prefillEvent = sessionStorage.getItem(CONFIG.STORAGE_PREFILL_EVENT_KEY);
    if (prefillEvent) {
      const cb = document.querySelector(`input[name="events"][value="${CSS.escape(prefillEvent)}"]`);
      if (cb) {
        cb.checked = true;
        cb.closest('.event-checkbox').classList.add('checked');
      }
      sessionStorage.removeItem(CONFIG.STORAGE_PREFILL_EVENT_KEY);
    }
  } catch {
    // Ignore
  }

  ['leaderName', 'email', 'phone', 'college', 'department', 'year'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      clearError(id);
      updateRegisterSummary();
    });
    el.addEventListener('change', () => {
      clearError(id);
      updateRegisterSummary();
    });
  });

  const form = $('registrationForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.registrationClosed || nowMs() > deadlineMs) {
      setRegistrationClosed(true);
      showFormAlert('Registration closed on 27/01/2027 at 11:59 PM IST.', 'error');
      return;
    }

    const details = validateRegisterForm();
    if (!details) return;

    saveRegistrationToSession(details);
    window.location.href = 'payment.html';
  });

  const mobileContinueBtn = $('mobileContinueBtn');
  if (mobileContinueBtn) {
    mobileContinueBtn.addEventListener('click', () => {
      if (form.requestSubmit) {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
  }

  updateRegisterSummary();
}

function renderEventCheckboxes() {
  const container = $('eventSelectGrid');
  if (!container) return;

  container.innerHTML = EVENTS_CONFIG.map((ev, index) => `
    <label class="event-checkbox">
      <input type="checkbox" name="events" value="${escapeHtml(ev.name)}" />
      <span class="custom-check" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span class="event-check-info">
        <strong>${index + 1}. ${escapeHtml(ev.name)}</strong>
        <small>${escapeHtml(ev.timing)} &bull; ${escapeHtml(ev.teamSize)}</small>
      </span>
    </label>
  `).join('');

  container.querySelectorAll('input[name="events"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      cb.closest('.event-checkbox').classList.toggle('checked', cb.checked);
      clearError('events');
      updateRegisterSummary();
    });
  });
}

function initTeamMembers() {
  const addBtn = $('addMemberBtn');
  if (!addBtn) return;
  addBtn.addEventListener('click', () => {
    const list = $('teamMembersList');
    if (list.children.length >= CONFIG.MAX_TEAM_MEMBERS) {
      showToast(`Maximum ${CONFIG.MAX_TEAM_MEMBERS} additional team members allowed`);
      return;
    }
    const input = addMemberRow('');
    input.focus();
    updateRegisterSummary();
  });
}

function addMemberRow(initialValue = '') {
  const list = $('teamMembersList');
  const row = document.createElement('div');
  row.className = 'member-row';
  row.innerHTML = `
    <span class="member-index"></span>
    <input
      type="text"
      name="teamMember"
      placeholder="Team member full name"
      maxlength="80"
      autocomplete="off"
      value="${escapeHtml(initialValue)}"
    />
    <button type="button" class="btn-remove-member" aria-label="Remove team member">&times;</button>
  `;

  const input = row.querySelector('input');
  input.addEventListener('input', () => {
    clearError('team');
    updateRegisterSummary();
  });

  row.querySelector('.btn-remove-member').addEventListener('click', () => {
    row.remove();
    reindexTeamMembers();
    updateRegisterSummary();
  });

  list.appendChild(row);
  reindexTeamMembers();
  return input;
}

function reindexTeamMembers() {
  const list = $('teamMembersList');
  if (!list) return;
  const rows = list.querySelectorAll('.member-row');
  rows.forEach((row, idx) => {
    row.querySelector('.member-index').textContent = `M${idx + 1}`;
  });
  const addBtn = $('addMemberBtn');
  if (addBtn) addBtn.disabled = state.registrationClosed || rows.length >= CONFIG.MAX_TEAM_MEMBERS;
}

function getTeamMembers() {
  const list = $('teamMembersList');
  if (!list) return [];
  return Array.from(list.querySelectorAll('input[name="teamMember"]'))
    .map((input) => input.value.trim().replace(/\s+/g, ' '))
    .filter((name) => name.length > 0);
}

function getSelectedEvents() {
  return Array.from(document.querySelectorAll('input[name="events"]:checked')).map((el) => el.value);
}

function updateRegisterSummary() {
  const members = getTeamMembers();
  const events = getSelectedEvents();
  const totalPeople = 1 + members.length;
  const totalAmount = totalPeople * CONFIG.FEE_PER_PERSON;
  const leaderName = ($('leaderName')?.value || '').trim();

  const peopleText = totalPeople === 1
    ? '1 person (Leader only)'
    : `${totalPeople} people (Leader + ${members.length})`;
  const formulaShort = `${formatINR(CONFIG.FEE_PER_PERSON)} × ${totalPeople}`;

  if ($('teamCountChip')) $('teamCountChip').textContent = peopleText;
  if ($('summaryEvents')) $('summaryEvents').textContent = events.length ? events.join(', ') : 'None selected';
  if ($('summaryLeader')) $('summaryLeader').textContent = leaderName || '—';
  if ($('summaryParticipants')) $('summaryParticipants').textContent = peopleText;
  if ($('summaryFormula')) $('summaryFormula').textContent = formulaShort;
  if ($('summaryTotal')) $('summaryTotal').textContent = formatINR(totalAmount);
  if ($('mobileTotalText')) $('mobileTotalText').textContent = `Total: ${formatINR(totalAmount)}`;

  if (!state.registrationClosed && $('continueBtnText')) {
    $('continueBtnText').textContent = `Continue to Payment • ${formatINR(totalAmount)}`;
  }

  const detailsDone = Boolean(
    leaderName.length >= 2 &&
    $('email').value.trim() &&
    $('phone').value.trim() &&
    $('college').value.trim() &&
    $('department').value.trim() &&
    $('year').value
  );
  if ($('chkDetails')) $('chkDetails').classList.toggle('done', detailsDone);
  if ($('chkEvents')) $('chkEvents').classList.toggle('done', events.length > 0);
}

function validateRegisterForm() {
  clearAllErrors();
  let firstInvalidEl = null;
  const markInvalid = (key, msg, focusEl) => {
    setError(key, msg);
    if (!firstInvalidEl && focusEl) firstInvalidEl = focusEl;
  };

  const leaderName = $('leaderName').value.trim().replace(/\s+/g, ' ');
  const email = $('email').value.trim().toLowerCase();
  const phone = normalizePhone($('phone').value);
  const college = $('college').value.trim().replace(/\s+/g, ' ');
  const department = $('department').value.trim().replace(/\s+/g, ' ');
  const year = $('year').value;
  const events = getSelectedEvents();
  const teamMembers = getTeamMembers();

  if (leaderName.length < 2) {
    markInvalid('leaderName', 'Please enter your full name (at least 2 characters).', $('leaderName'));
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    markInvalid('email', 'Please enter a valid email address.', $('email'));
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    markInvalid('phone', 'Please enter a valid 10-digit Indian mobile number.', $('phone'));
  }
  if (college.length < 2) {
    markInvalid('college', 'Please enter your college name.', $('college'));
  }
  if (department.length < 2) {
    markInvalid('department', 'Please enter your department.', $('department'));
  }
  if (!CONFIG.ALLOWED_YEARS.includes(year)) {
    markInvalid('year', 'Please select your year of study.', $('year'));
  }
  if (events.length === 0) {
    markInvalid('events', 'Please select at least one technical event.', $('eventSelectGrid'));
  }
  if (teamMembers.length > CONFIG.MAX_TEAM_MEMBERS) {
    markInvalid('team', `You can add at most ${CONFIG.MAX_TEAM_MEMBERS} additional team members.`, $('teamMembersList'));
  } else if (teamMembers.some((name) => name.length > 80)) {
    markInvalid('team', 'Each team member name must be 80 characters or fewer.', $('teamMembersList'));
  }

  if (firstInvalidEl) {
    firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (typeof firstInvalidEl.focus === 'function') firstInvalidEl.focus({ preventScroll: true });
    showFormAlert('Please fix the highlighted fields before continuing to payment.', 'error');
    return null;
  }

  return {
    leaderName,
    email,
    phone,
    college,
    department,
    year,
    events,
    teamMembers,
  };
}

/* ============================================================================
   PAYMENT PAGE (payment.html)
   Redirects to register.html if sessionStorage has no registration details.
   ============================================================================ */
function initPaymentPage() {
  const saved = loadSavedRegistration();
  if (!saved) {
    window.location.replace('register.html');
    return;
  }

  state.pendingRegistration = saved;
  $('upiIdValue').textContent = CONFIG.UPI_ID;

  const participantCount = 1 + (Array.isArray(saved.teamMembers) ? saved.teamMembers.length : 0);
  const totalAmount = participantCount * CONFIG.FEE_PER_PERSON;
  const formulaFull = `${formatINR(CONFIG.FEE_PER_PERSON)} × ${participantCount} ${participantCount === 1 ? 'person (Leader)' : 'people'} = ${formatINR(totalAmount)}`;

  $('paymentFormula').textContent = formulaFull;
  $('paymentTotalAmount').textContent = formatINR(totalAmount);
  $('qrAmountText').textContent = formatINR(totalAmount);
  $('instructionTotal').textContent = formatINR(totalAmount);
  $('upiBtnAmount').textContent = formatINR(totalAmount);
  $('mobileTotalText').textContent = `Total: ${formatINR(totalAmount)}`;

  if (!state.registrationClosed) {
    $('submitBtnText').textContent = `Submit Registration • ${formatINR(totalAmount)}`;
  }

  // Fill Review Sidebar
  $('payReviewLeader').textContent = saved.leaderName;
  $('payReviewEmail').textContent = saved.email;
  $('payReviewPhone').textContent = saved.phone;
  $('payReviewCollege').textContent = saved.college;
  $('payReviewDeptYear').textContent = `${saved.department} • ${saved.year}`;
  $('payReviewEvents').textContent = saved.events.join(', ');
  $('payReviewMembers').textContent = saved.teamMembers && saved.teamMembers.length
    ? saved.teamMembers.join(', ')
    : 'None (Solo)';
  $('payReviewCount').textContent = participantCount === 1 ? '1 person (Leader)' : `${participantCount} people`;
  $('payReviewTotal').textContent = formatINR(totalAmount);

  updatePaymentUI(totalAmount);
  initPaymentActions();

  const utrInput = $('utr');
  if (utrInput) {
    utrInput.addEventListener('input', () => {
      // Keep digits only, max 12 characters
      const cleaned = utrInput.value.replace(/\D/g, '').slice(0, 12);
      if (utrInput.value !== cleaned) utrInput.value = cleaned;
      clearError('utr');
    });
  }

  const form = $('paymentForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.submitting) return;

    if (state.registrationClosed || nowMs() > deadlineMs) {
      setRegistrationClosed(true);
      showFormAlert('Registration closed on 27/01/2027 at 11:59 PM IST.', 'error');
      return;
    }

    clearAllErrors();
    const utr = ($('utr')?.value || '').trim();
    if (!/^\d{12}$/.test(utr)) {
      setError('utr', 'Please enter a valid 12-digit UPI Transaction ID (UTR) containing digits only.');
      showFormAlert('Please enter your 12-digit UPI Transaction ID (UTR) before submitting.', 'error');
      if ($('utr')) {
        $('utr').scrollIntoView({ behavior: 'smooth', block: 'center' });
        $('utr').focus({ preventScroll: true });
      }
      return;
    }

    if (!CONFIG.SCRIPT_URL || !CONFIG.SCRIPT_URL.startsWith('https://')) {
      showFormAlert(
        'Backend is not connected yet. Deploy Code.gs as a Google Apps Script Web App and paste its URL into CONFIG.SCRIPT_URL inside script.js (see README.md).',
        'info'
      );
      return;
    }

    const payload = {
      leaderName: saved.leaderName,
      email: saved.email,
      phone: saved.phone,
      college: saved.college,
      department: saved.department,
      year: saved.year,
      events: saved.events,
      teamMembers: saved.teamMembers || [],
      utr,
    };

    setSubmitting(true, totalAmount);
    try {
      const response = await fetch(CONFIG.SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let result;
      try {
        result = JSON.parse(rawText);
      } catch {
        throw new Error('Unexpected response from server. Please check the Apps Script deployment settings.');
      }

      if (!response.ok || !result.ok) {
        if (result && result.closed) {
          setRegistrationClosed(true);
        }
        throw new Error((result && result.message) || 'Could not complete registration. Please try again.');
      }

      clearSavedRegistration();
      showSuccessReceipt(result);
    } catch (err) {
      showFormAlert(
        err.message || 'Network error while submitting registration. Please check your internet connection and try again.',
        'error'
      );
    } finally {
      setSubmitting(false, totalAmount);
    }
  });

  const mobileSubmitBtn = $('mobileSubmitBtn');
  if (mobileSubmitBtn) {
    mobileSubmitBtn.addEventListener('click', () => {
      if (form.requestSubmit) {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
  }
}

function buildUpiUri(amount) {
  const params = new URLSearchParams({
    pa: CONFIG.UPI_ID,
    pn: CONFIG.PAYEE_NAME,
    am: String(amount),
    cu: 'INR',
    tn: `${CONFIG.EVENT_TITLE} Registration`,
  });
  return `upi://pay?${params.toString()}`;
}

function updatePaymentUI(totalAmount) {
  const upiUri = buildUpiUri(totalAmount);
  $('upiDeepLink').setAttribute('href', upiUri);

  if (state.lastQrAmount === totalAmount) return;
  state.lastQrAmount = totalAmount;

  const frame = $('qrFrame');
  if (!frame) return;

  if (CONFIG.STATIC_QR_IMAGE_URL) {
    frame.innerHTML = `<img src="${escapeHtml(CONFIG.STATIC_QR_IMAGE_URL)}" alt="UPI Payment QR Code for ${escapeHtml(CONFIG.UPI_ID)}" />`;
    return;
  }

  if (typeof window.qrcode === 'function') {
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(upiUri);
      qr.make();
      frame.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
      const svg = frame.querySelector('svg');
      if (svg) svg.setAttribute('aria-label', `UPI QR code for ${formatINR(totalAmount)} to ${CONFIG.UPI_ID}`);
      return;
    } catch {
      // Fall through to fallback image API
    }
  }

  const fallbackImg = document.createElement('img');
  fallbackImg.alt = `UPI QR code for ${formatINR(totalAmount)} to ${CONFIG.UPI_ID}`;
  fallbackImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=6&data=${encodeURIComponent(upiUri)}`;
  fallbackImg.onerror = () => {
    frame.innerHTML = `<div class="qr-placeholder">QR unavailable offline.<br/>Pay directly to:<br/><strong>${escapeHtml(CONFIG.UPI_ID)}</strong></div>`;
  };
  frame.innerHTML = '';
  frame.appendChild(fallbackImg);
}

function initPaymentActions() {
  const copyBtn = $('copyUpiBtn');
  if (!copyBtn) return;
  copyBtn.addEventListener('click', async () => {
    await copyText(CONFIG.UPI_ID, `UPI ID copied: ${CONFIG.UPI_ID}`);
    const label = $('copyUpiLabel');
    label.textContent = 'Copied!';
    setTimeout(() => {
      label.textContent = 'Copy';
    }, 1800);
  });
}

function setSubmitting(busy, totalAmount) {
  state.submitting = busy;
  const btn = $('submitBtn');
  const spinner = $('submitSpinner');
  if (btn) btn.disabled = busy || state.registrationClosed;
  if (spinner) spinner.classList.toggle('hidden', !busy);
  if ($('submitBtnText')) {
    $('submitBtnText').textContent = busy
      ? 'Saving Registration…'
      : `Submit Registration • ${formatINR(totalAmount)}`;
  }
}

function showSuccessReceipt(result) {
  const rows = [
    ['Registration ID', result.registrationId || 'TV27'],
    ['Leader Name', result.leaderName || '—'],
    ['Events', Array.isArray(result.events) ? result.events.join(', ') : (result.events || '—')],
    ['Participants', `${result.participantCount || 1} person(s)`],
    ['Total Amount', formatINR(result.totalAmount || CONFIG.FEE_PER_PERSON)],
    ['Transaction ID (UTR)', result.utr || '—'],
    ['Payment Status', result.paymentStatus || 'Pending verification'],
  ];

  $('successReceipt').innerHTML = rows
    .map(([label, val]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(val)}</dd></div>`)
    .join('');

  $('successModal').classList.remove('hidden');
}

/* ============================================================================
   Shared Form Error Helpers
   ============================================================================ */
function setError(fieldKey, message) {
  const errEl = $(`err-${fieldKey}`);
  if (errEl) errEl.textContent = message;
  const input = $(fieldKey);
  if (input && input.classList) input.classList.add('is-invalid');
}

function clearError(fieldKey) {
  const errEl = $(`err-${fieldKey}`);
  if (errEl) errEl.textContent = '';
  const input = $(fieldKey);
  if (input && input.classList) input.classList.remove('is-invalid');
}

function clearAllErrors() {
  ['leaderName', 'email', 'phone', 'college', 'department', 'year', 'events', 'team', 'utr'].forEach(clearError);
  hideFormAlert();
}

function showFormAlert(message, type = 'error') {
  const alertEl = $('formAlert');
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.className = `form-alert ${type}`;
}

function hideFormAlert() {
  const alertEl = $('formAlert');
  if (!alertEl) return;
  alertEl.textContent = '';
  alertEl.className = 'form-alert hidden';
}
