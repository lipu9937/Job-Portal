import { REGIONS, CATEGORIES, QUALIFICATIONS } from '../../utils/constants.js';

/**
 * Rule-based field suggestions from recruitment-notification text.
 * Everything returned here is a SUGGESTION. An admin must check it against the
 * original PDF before publishing. Fields we cannot find are left out (never guessed).
 */

const MONTHS = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3, may: 4,
  jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, sept: 8, september: 8,
  oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
};

const DATE_RE =
  /\b(\d{1,2})[\s\-./](\d{1,2}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[a-z]*[\s\-./,]*(\d{2,4})\b/gi;

function toDate(d, m, y) {
  const day = Number(d);
  const key = m.toLowerCase();
  const month = /^\d+$/.test(m) ? Number(m) - 1 : (MONTHS[key] ?? MONTHS[key.slice(0, 3)]);
  let year = Number(y);
  if (year < 100) year += 2000;
  if (month === undefined || month < 0 || month > 11 || day < 1 || day > 31) return null;
  if (year < 2000 || year > 2100) return null;
  const date = new Date(Date.UTC(year, month, day));
  return date.getUTCDate() === day ? date : null;
}

function findDates(text) {
  const out = [];
  for (const m of text.matchAll(DATE_RE)) {
    const date = toDate(m[1], m[2], m[3]);
    if (date) out.push({ date, index: m.index });
  }
  return out;
}

function dateNear(text, keywordRe, windowSize = 140) {
  const m = keywordRe.exec(text);
  if (!m) return null;
  const slice = text.slice(m.index, m.index + windowSize);
  const found = findDates(slice);
  return found.length ? found[0].date : null;
}

function firstMatch(text, re, group = 1) {
  const m = re.exec(text);
  return m ? m[group].replace(/\s+/g, ' ').trim() : null;
}

function cleanLines(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function parseRecruitmentText(rawText) {
  const text = (rawText || '').replace(/\u00a0/g, ' ');
  const lines = cleanLines(text);
  const fields = {};

  // Title: first reasonably long line that looks like a heading about recruitment.
  const titleLine =
    lines.find((l) => /recruitment|notification|advertisement|vacanc|apprentice|walk-in/i.test(l) && l.length >= 12 && l.length <= 200) ||
    lines.find((l) => l.length >= 12 && l.length <= 200);
  if (titleLine) fields.title = titleLine;

  // Organization
  const orgLine = lines
    .slice(0, 25)
    .find((l) => /(commission|board|bank|limited|ltd|department|corporation|university|railway|authority|council|institute|ministry|police|services|society|mission)/i.test(l) && l.length <= 150);
  if (orgLine) fields.organization = orgLine;

  // State/UT: pick the region mentioned most often in the first part of the document.
  const head = text.slice(0, 6000).toLowerCase();
  let best = null;
  for (const region of REGIONS) {
    if (region === 'All India') continue;
    const count = head.split(region.toLowerCase()).length - 1;
    if (count > 0 && (!best || count > best.count)) best = { region, count };
  }
  if (best) fields.state = best.region;

  // Vacancies
  const vac =
    firstMatch(text, /total\s*(?:no\.?\s*of\s*)?(?:vacanc(?:y|ies)|posts?)\s*[:\-–]?\s*(\d[\d,]*)/i) ||
    firstMatch(text, /(\d[\d,]*)\s*(?:vacanc(?:y|ies)|posts?)\b/i);
  if (vac) fields.vacancyCount = Number(vac.replace(/,/g, ''));

  // Dates
  const lastDate = dateNear(text, /(last\s*date|closing\s*date|last\s*day|end\s*date|on\s*or\s*before)/i);
  if (lastDate) fields.lastDate = lastDate.toISOString().slice(0, 10);
  const startDate = dateNear(text, /(start\s*date|commencement|opening\s*date|begin(?:ning)?|from\s*date|apply\s*from|online\s*application\s*(?:starts?|from))/i);
  if (startDate) fields.startDate = startDate.toISOString().slice(0, 10);

  // Qualification
  const qualLine = lines.find((l) => /(qualification|educational)/i.test(l));
  if (qualLine) fields.qualification = qualLine.replace(/^.*?(qualification|educational[^:]*)\s*[:\-–]?\s*/i, '').slice(0, 400) || qualLine;
  const lower = text.toLowerCase();
  const levelChecks = [
    ['Postgraduate', /post[\s-]?graduate|master'?s|m\.?sc|m\.?tech|mba|m\.?a\b/],
    ['Graduate', /graduate|bachelor|b\.?tech|b\.?e\b|b\.?sc|b\.?com|degree/],
    ['Diploma', /diploma/],
    ['ITI', /\biti\b/],
    ['12th', /12th|higher secondary|intermediate|\+2/],
    ['10th', /10th|matriculation|\bhsc\b|secondary school/],
  ];
  const level = levelChecks.find(([, re]) => re.test(lower));
  if (level && QUALIFICATIONS.includes(level[0])) fields.qualificationLevel = level[0];

  // Age limit
  const age = lines.find((l) => /age\s*(limit)?|years?\s*of\s*age|maximum age/i.test(l) && /\d{2}/.test(l));
  if (age) fields.ageLimit = age.slice(0, 200);

  // Salary
  const salary = lines.find((l) => /(pay\s*(level|scale|band)|salary|remuneration|stipend|consolidated|₹|rs\.?\s*\d)/i.test(l) && /\d/.test(l));
  if (salary) fields.salary = salary.slice(0, 200);

  // Fee
  const fee = lines.find((l) => /(application|exam(?:ination)?)\s*fee|fee\s*[:\-–]/i.test(l));
  if (fee) fields.applicationFee = fee.slice(0, 300);

  // Selection process
  const sel = lines.find((l) => /(selection\s*(process|procedure)|mode\s*of\s*selection|will\s*be\s*selected)/i.test(l));
  if (sel) fields.selectionProcess = sel.slice(0, 500);

  // Experience
  const exp = lines.find((l) => /experience/i.test(l) && /\d/.test(l));
  if (exp) fields.experience = exp.slice(0, 200);

  // Notification reference
  const ref = firstMatch(text, /(?:advt\.?|advertisement|notification|ref\.?)\s*(?:no\.?|number)\s*[:.\-–]?\s*([A-Za-z0-9\/\-.()]+)/i);
  if (ref) fields.notificationReference = ref.slice(0, 100);

  // URLs. Only suggest an apply link when the URL itself looks like an application page.
  const urls = [...new Set((text.match(/https?:\/\/[^\s<>"')]+/gi) || []).map((u) => u.replace(/[.,;]+$/, '')))];
  const applyUrl = urls.find((u) => /apply|recruit|career|register|login|online/i.test(u));
  if (applyUrl) fields.applyUrl = applyUrl;
  if (urls.length) fields.officialSourceUrl = urls[0];

  // Category guess
  const cat = CATEGORIES.find((c) => c !== 'Other' && c !== 'State' && c !== 'Central' && new RegExp(`\\b${c}\\b`, 'i').test(head));
  if (cat) fields.category = cat;

  return fields;
}
