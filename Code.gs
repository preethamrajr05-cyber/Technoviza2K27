/**
 * ============================================================================
 * TECHNOVIZA 2K27 — Google Apps Script Backend (Code.gs)
 * Bound to your Google Sheet (open via Extensions -> Apps Script)
 * Shree Venkateshwara Hi-Tech Engineering College — Department of AIML
 *
 * Features:
 * - Bound to the active Google Sheet (SpreadsheetApp.getActiveSpreadsheet())
 * - Creates column headings automatically on first run / submission
 * - Saves each submission as one row with:
 *     Date and Time, Name, College, Department, Year, Email, Phone,
 *     Events, Team Members, Total Amount, Transaction ID (UTR), Payment Status
 * - Requires a unique 12-digit UPI Transaction ID (UTR) and rejects duplicates
 * - Marks every payment as "Pending verification" server-side
 * - Strictly validates all inputs, event names, and year
 * - Closes registration automatically after 27/01/2027 11:59 PM IST on server
 * ============================================================================
 */

const CONFIG = {
  // This script is bound to your Google Sheet (Extensions -> Apps Script).
  // It uses SpreadsheetApp.getActiveSpreadsheet() automatically.
  SHEET_NAME: 'Registrations',

  EVENT_TITLE: 'TECHNOVIZA 2K27',
  FEE_PER_PERSON: 300,

  // Hard server-side registration deadline (IST = UTC+05:30)
  DEADLINE_ISO: '2027-01-27T23:59:59+05:30',
  TIMEZONE: 'Asia/Kolkata',

  // Additional team members besides leader (4 => max 5 people total)
  MAX_TEAM_MEMBERS: 4,

  // Whitelisted values
  ALLOWED_EVENTS: [
    'Paper Presentation',
    'Project Presentation',
    'Web Design',
    'Technical Quiz',
  ],
  ALLOWED_YEARS: [
    '1st Year',
    '2nd Year',
    '3rd Year',
    '4th Year',
    'PG / Other',
  ],

  // Optional: set true to block duplicate registrations using the same email
  PREVENT_DUPLICATE_EMAIL: false,
};

const SHEET_HEADERS = [
  'Date and Time',
  'Name',
  'College',
  'Department',
  'Year',
  'Email',
  'Phone',
  'Events',
  'Team Members',
  'Total Amount',
  'Transaction ID (UTR)',
  'Payment Status',
];

const UTR_COLUMN_INDEX = 11; // 1-based column index of 'Transaction ID (UTR)'

/**
 * Optional one-time setup helper. Run from the Apps Script editor to create
 * the formatted column headings immediately.
 */
function setup() {
  const sheet = getOrCreateSheet_();
  Logger.log('Setup complete!');
  Logger.log('Sheet ready: ' + sheet.getParent().getName() + ' -> ' + sheet.getName());
  Logger.log('Deadline (IST): ' + formatIST_(new Date(CONFIG.DEADLINE_ISO)));
}

/**
 * Health check & live status endpoint (used by frontend to sync deadline state).
 */
function doGet() {
  const now = new Date();
  const deadline = new Date(CONFIG.DEADLINE_ISO);
  const open = now.getTime() <= deadline.getTime();

  return jsonResponse_({
    ok: true,
    event: CONFIG.EVENT_TITLE,
    registrationOpen: open,
    deadlineIST: '27/01/2027 11:59 PM IST',
    serverTimeMs: now.getTime(),
    serverTimeIST: formatIST_(now),
    feePerPerson: CONFIG.FEE_PER_PERSON,
  });
}

/**
 * Main registration submission endpoint.
 * Frontend sends JSON with Content-Type: text/plain;charset=utf-8 to avoid CORS preflight.
 */
function doPost(e) {
  let lock = null;

  try {
    // 1. Enforce server-side deadline FIRST
    const now = new Date();
    const deadline = new Date(CONFIG.DEADLINE_ISO);
    if (now.getTime() > deadline.getTime()) {
      return jsonResponse_({
        ok: false,
        closed: true,
        message: 'Registration closed on 27/01/2027 at 11:59 PM IST.',
      });
    }

    // 2. Parse request body safely
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, message: 'Empty registration request.' });
    }

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, message: 'Invalid JSON request payload.' });
    }

    // 3. Validate all fields strictly on the server (including 12-digit UTR)
    const validated = validatePayload_(data);
    if (!validated.ok) {
      return jsonResponse_({ ok: false, message: validated.message });
    }

    const entry = validated.entry;

    // 4. Acquire script lock to prevent duplicate UTR race conditions
    lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) {
      return jsonResponse_({
        ok: false,
        message: 'Server is busy right now. Please wait a few seconds and try again.',
      });
    }

    // Creates tab & column headings automatically if missing
    const sheet = getOrCreateSheet_();

    // 5. Reject duplicate 12-digit UPI Transaction ID (UTR)
    if (utrAlreadyExists_(sheet, entry.utr)) {
      return jsonResponse_({
        ok: false,
        message: 'This 12-digit UPI Transaction ID (UTR) has already been used for a registration.',
      });
    }

    // 6. Optional duplicate email check
    if (CONFIG.PREVENT_DUPLICATE_EMAIL && emailAlreadyExists_(sheet, entry.email)) {
      return jsonResponse_({
        ok: false,
        message: 'This email address is already registered. Please contact the coordinators if you need changes.',
      });
    }

    // 7. Generate Registration ID & recompute total strictly server-side
    const registrationId = generateRegistrationId_(now);
    const participantCount = 1 + entry.teamMembers.length;
    const totalAmount = participantCount * CONFIG.FEE_PER_PERSON;
    const paymentStatus = 'Pending verification';

    // 8. Append sanitized row to bound Google Sheet (matches SHEET_HEADERS order)
    const row = [
      formatIST_(now),
      sanitizeCell_(entry.leaderName),
      sanitizeCell_(entry.college),
      sanitizeCell_(entry.department),
      sanitizeCell_(entry.year),
      sanitizeCell_(entry.email),
      "'" + entry.phone, // force text format in Sheets
      sanitizeCell_(entry.events.join(', ')),
      sanitizeCell_(entry.teamMembers.length ? entry.teamMembers.join(', ') : 'None (Solo)'),
      totalAmount,
      "'" + entry.utr,   // force text format in Sheets (keeps leading zeros)
      paymentStatus,
    ];

    sheet.appendRow(row);

    return jsonResponse_({
      ok: true,
      registrationId: registrationId,
      leaderName: entry.leaderName,
      events: entry.events,
      participantCount: participantCount,
      totalAmount: totalAmount,
      utr: entry.utr,
      paymentStatus: paymentStatus,
      submittedAtIST: formatIST_(now),
      message: 'Registration submitted successfully.',
    });
  } catch (err) {
    Logger.log('Registration error: ' + err);
    return jsonResponse_({
      ok: false,
      message: 'Server error while saving your registration. Please try again or contact the coordinators.',
    });
  } finally {
    if (lock) {
      try {
        lock.releaseLock();
      } catch (releaseErr) {
        Logger.log('Lock release warning: ' + releaseErr);
      }
    }
  }
}

/* ============================================================================
   Validation Helpers
   ============================================================================ */

function validatePayload_(data) {
  if (!data || typeof data !== 'object') {
    return { ok: false, message: 'Invalid submission data.' };
  }

  const leaderName = cleanText_(data.leaderName, 80);
  const email = cleanText_(data.email, 120).toLowerCase();
  const phone = normalizePhone_(data.phone);
  const college = cleanText_(data.college, 140);
  const department = cleanText_(data.department, 80);
  const year = cleanText_(data.year, 30);
  const utr = String(data.utr || '').replace(/\s+/g, '');

  if (leaderName.length < 2) {
    return { ok: false, message: 'Please enter a valid full name (at least 2 characters).' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, message: 'Please enter a valid email address.' };
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return { ok: false, message: 'Please enter a valid 10-digit Indian mobile number.' };
  }

  if (college.length < 2) {
    return { ok: false, message: 'Please enter your college name.' };
  }

  if (department.length < 2) {
    return { ok: false, message: 'Please enter your department.' };
  }

  if (CONFIG.ALLOWED_YEARS.indexOf(year) === -1) {
    return { ok: false, message: 'Please select a valid year of study.' };
  }

  // Validate selected events against whitelist
  if (!Array.isArray(data.events) || data.events.length === 0) {
    return { ok: false, message: 'Please select at least one technical event.' };
  }

  const validEvents = [];
  const seenEvents = {};
  for (let i = 0; i < data.events.length; i += 1) {
    const ev = cleanText_(data.events[i], 60);
    if (CONFIG.ALLOWED_EVENTS.indexOf(ev) === -1) {
      return { ok: false, message: 'Invalid event selection: ' + ev };
    }
    if (!seenEvents[ev]) {
      seenEvents[ev] = true;
      validEvents.push(ev);
    }
  }

  // Validate team members
  const rawMembers = Array.isArray(data.teamMembers) ? data.teamMembers : [];
  const teamMembers = [];
  for (let j = 0; j < rawMembers.length; j += 1) {
    const memberName = cleanText_(rawMembers[j], 80);
    if (memberName.length > 0) {
      teamMembers.push(memberName);
    }
  }

  if (teamMembers.length > CONFIG.MAX_TEAM_MEMBERS) {
    return {
      ok: false,
      message: 'Maximum ' + CONFIG.MAX_TEAM_MEMBERS + ' additional team members allowed.',
    };
  }

  // Strictly require an exact 12-digit numeric UPI Transaction ID (UTR)
  if (!/^\d{12}$/.test(utr)) {
    return {
      ok: false,
      message: 'Please enter a valid 12-digit UPI Transaction ID (UTR) containing digits only.',
    };
  }

  return {
    ok: true,
    entry: {
      leaderName: leaderName,
      email: email,
      phone: phone,
      college: college,
      department: department,
      year: year,
      events: validEvents,
      teamMembers: teamMembers,
      utr: utr,
    },
  };
}

/* ============================================================================
   Bound Google Sheet Helpers
   ============================================================================ */

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('This script must be bound to a Google Sheet (open it via Extensions -> Apps Script).');
  }

  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SHEET_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, SHEET_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0d1530');
    headerRange.setFontColor('#00e5ff');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, SHEET_HEADERS.length);
  }

  return sheet;
}

function utrAlreadyExists_(sheet, utr) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const utrCol = sheet.getRange(2, UTR_COLUMN_INDEX, lastRow - 1, 1).getValues();
  const target = String(utr).replace(/^'/, '').trim();
  for (let i = 0; i < utrCol.length; i += 1) {
    const existing = String(utrCol[i][0] || '').replace(/^'/, '').trim();
    if (existing === target) {
      return true;
    }
  }
  return false;
}

function emailAlreadyExists_(sheet, email) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  // Column 6 is 'Email'
  const emailCol = sheet.getRange(2, 6, lastRow - 1, 1).getValues();
  const target = email.toLowerCase();
  for (let i = 0; i < emailCol.length; i += 1) {
    if (String(emailCol[i][0] || '').trim().toLowerCase() === target) {
      return true;
    }
  }
  return false;
}

/* ============================================================================
   Utility Helpers
   ============================================================================ */

function cleanText_(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function normalizePhone_(val) {
  let digits = String(val || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
  if (digits.length === 11 && digits.indexOf('0') === 0) digits = digits.slice(1);
  return digits;
}

/**
 * Prevents spreadsheet formula injection (e.g. names starting with =, +, -, @).
 */
function sanitizeCell_(val) {
  const str = String(val || '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function generateRegistrationId_(now) {
  const stamp = Utilities.formatDate(now, CONFIG.TIMEZONE, 'MMddHHmm');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i += 1) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return 'TV27-' + stamp + '-' + rand;
}

function formatIST_(date) {
  return Utilities.formatDate(date, CONFIG.TIMEZONE, 'dd/MM/yyyy hh:mm:ss a') + ' IST';
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
