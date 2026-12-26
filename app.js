'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'ca-cpp-oas.language';
const stateStorageKey = 'ca-cpp-oas.state.v1';
const SCHEMA_VERSION = 1;

// Official Service Canada & CRA constants (verified 2026)
const CPP_2026_MAX = 1507.65;
const CPP_2026_AVG = 858.34;
const OAS_MONTHLY = { 65: 762.50, 75: 838.75 }; // Q4 2026 Service Canada maximums
const OAS_THRESHOLDS = { 2026: 95323, 2025: 93454 }; // CRA Line 23400 recovery thresholds
const OAS_CLAWBACK_RATE = 0.15;
const NEAR_THRESHOLD_BAND = 5000;

const DEFAULTS = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  cpp65: CPP_2026_MAX,
  otherIncome: 75000,
  horizonAge: 85,
  oasBracket: 65,
  taxYear: 2026,
  inspectAge: 85
});

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function clamp(num, min, max, fallback) {
  const n = Number(num);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeState(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const horizonAge = Math.round(clamp(input.horizonAge, 70, 100, DEFAULTS.horizonAge));
  return {
    schemaVersion: SCHEMA_VERSION,
    cpp65: Math.round(clamp(input.cpp65, 0, 3000, DEFAULTS.cpp65) * 100) / 100,
    otherIncome: Math.round(clamp(input.otherIncome, 0, 500000, DEFAULTS.otherIncome)),
    horizonAge,
    oasBracket: Number(input.oasBracket) === 75 ? 75 : 65,
    taxYear: Number(input.taxYear) === 2025 ? 2025 : 2026,
    inspectAge: Math.round(clamp(input.inspectAge ?? horizonAge, 60, 95, horizonAge))
  };
}

function loadInitialState() {
  let saved = null;
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (raw) saved = JSON.parse(raw);
  } catch {}
  const base = normalizeState(saved);
  if (location.hash && location.hash.length > 1) {
    const params = new URLSearchParams(location.hash.slice(1));
    const patch = { ...base };
    if (params.has('cpp')) patch.cpp65 = params.get('cpp');
    if (params.has('inc')) patch.otherIncome = params.get('inc');
    if (params.has('age')) {
      patch.horizonAge = params.get('age');
      patch.inspectAge = params.get('age');
    }
    if (params.has('oas')) patch.oasBracket = params.get('oas');
    if (params.has('yr')) patch.taxYear = params.get('yr');
    return normalizeState(patch);
  }
  return base;
}

let state = loadInitialState();
let undoSnapshot = null;

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function fmtMoney(amount, decimals = 0) {
  const code = currentLang();
  const locale = code === 'fr' ? 'fr-CA' : 'en-CA';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
}

function fmtTpl(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

function renderBoldText(node, text) {
  node.replaceChildren();
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      node.append(strong);
    } else if (part) {
      node.append(document.createTextNode(part));
    }
  }
}

function cppFactor(startAge) {
  if (startAge < 65) return 1 - (65 - startAge) * 12 * 0.006;
  if (startAge > 65) return 1 + (startAge - 65) * 12 * 0.007;
  return 1;
}

function computeScenario(startAge) {
  const factor = cppFactor(startAge);
  const monthlyCpp = state.cpp65 * factor;
  const annualCpp = monthlyCpp * 12;
  const grossOasAnnual = OAS_MONTHLY[state.oasBracket] * 12;
  const threshold = OAS_THRESHOLDS[state.taxYear];
  const ceiling = threshold + grossOasAnnual / OAS_CLAWBACK_RATE;
  const line23400 = state.otherIncome + annualCpp + grossOasAnnual;
  const excess = Math.max(0, line23400 - threshold);
  const clawbackAnnual = Math.min(grossOasAnnual, excess * OAS_CLAWBACK_RATE);
  const netOasAnnual = grossOasAnnual - clawbackAnnual;
  const cumAtHorizon = Math.max(0, state.horizonAge - startAge) * 12 * monthlyCpp;
  let status = 'safe';
  if (clawbackAnnual >= grossOasAnnual - 0.5) status = 'full';
  else if (clawbackAnnual > 0.5) status = 'clawback';
  else if (threshold - line23400 <= NEAR_THRESHOLD_BAND) status = 'near';

  return {
    startAge,
    factor,
    monthlyCpp,
    annualCpp,
    grossOasAnnual,
    threshold,
    ceiling,
    line23400,
    clawbackAnnual,
    netOasAnnual,
    cumAtHorizon,
    status
  };
}

function renderChart(scenarios) {
  const svg = el('breakevenSvg');
  if (!svg) return;
  const ns = 'http://www.w3.org/2000/svg';
  const W = 680, H = 310;
  const pad = { top: 20, right: 24, bottom: 40, left: 74 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const minAge = 60, maxAge = 95;
  const xOf = age => pad.left + ((age - minAge) / (maxAge - minAge)) * plotW;

  const maxCum = Math.max(
    10000,
    ...scenarios.map(s => Math.max(0, maxAge - s.startAge) * 12 * s.monthlyCpp)
  );
  const niceStep = Math.pow(10, Math.floor(Math.log10(maxCum / 4)));
  const yMax = Math.ceil((maxCum * 1.08) / niceStep) * niceStep;
  const yOf = val => pad.top + plotH - (val / yMax) * plotH;

  const mk = (tag, attrs = {}, text = '') => {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    if (text) node.textContent = text;
    return node;
  };

  svg.replaceChildren();

  // Horizontal grid + Y labels
  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const val = (yMax / ticks) * i;
    const y = yOf(val);
    svg.append(mk('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: i === 0 ? '#b7b3a6' : '#e2dfd5', 'stroke-width': 1
    }));
    const label = val >= 1000 ? '$' + Math.round(val / 1000) + 'k' : '$0';
    svg.append(mk('text', {
      x: pad.left - 8, y: y + 4, 'text-anchor': 'end',
      fill: '#59655c', 'font-size': 11, 'font-family': 'system-ui, sans-serif'
    }, label));
  }

  // X ticks (every 5 years)
  for (let age = 60; age <= 95; age += 5) {
    const x = xOf(age);
    svg.append(mk('line', {
      x1: x, y1: pad.top, x2: x, y2: pad.top + plotH,
      stroke: '#ece9de', 'stroke-width': 1
    }));
    svg.append(mk('text', {
      x, y: H - 14, 'text-anchor': 'middle',
      fill: '#59655c', 'font-size': 11, 'font-family': 'system-ui, sans-serif'
    }, String(age)));
  }

  // Horizon vertical line
  const hx = xOf(clamp(state.horizonAge, minAge, maxAge, 85));
  svg.append(mk('line', {
    x1: hx, y1: pad.top, x2: hx, y2: pad.top + plotH,
    stroke: '#2c382f', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: 0.55
  }));
  svg.append(mk('text', {
    x: hx, y: pad.top - 5, 'text-anchor': 'middle',
    fill: '#2c382f', 'font-size': 11, 'font-weight': 700, 'font-family': 'system-ui, sans-serif'
  }, String(state.horizonAge)));

  // Inspect marker line
  const ix = xOf(clamp(state.inspectAge, minAge, maxAge, 85));
  svg.append(mk('line', {
    x1: ix, y1: pad.top, x2: ix, y2: pad.top + plotH,
    stroke: '#2e5a44', 'stroke-width': 1.5, opacity: 0.35
  }));

  // Cumulative curves for 60, 65, 70
  const colors = { 60: '#b55d35', 65: '#385266', 70: '#2e5a44' };
  const dashes = { 60: '7 4', 65: 'none', 70: 'none' };
  for (const s of scenarios) {
    const pts = [];
    for (let age = minAge; age <= maxAge; age++) {
      const val = Math.max(0, age - s.startAge) * 12 * s.monthlyCpp;
      pts.push(xOf(age).toFixed(1) + ',' + yOf(val).toFixed(1));
    }
    svg.append(mk('polyline', {
      fill: 'none',
      stroke: colors[s.startAge],
      'stroke-width': s.startAge === 70 ? 3 : 2.5,
      'stroke-dasharray': dashes[s.startAge],
      points: pts.join(' ')
    }));

    const iyVal = Math.max(0, state.inspectAge - s.startAge) * 12 * s.monthlyCpp;
    svg.append(mk('circle', {
      cx: ix, cy: yOf(iyVal), r: 4.5,
      fill: colors[s.startAge], stroke: '#fffef9', 'stroke-width': 1.5
    }));
  }

  // Crossover dots (only meaningful when cpp65 > 0)
  if (state.cpp65 > 0) {
    const crossovers = [
      { age: 73 + 10 / 12, label: '73.9', s: scenarios[0] },
      { age: 78 + 2.46 / 12, label: '78.2', s: scenarios[0] },
      { age: 81 + 10.86 / 12, label: '81.9', s: scenarios[1] }
    ];
    for (const c of crossovers) {
      const val = (c.age - c.s.startAge) * 12 * c.s.monthlyCpp;
      const cx = xOf(c.age);
      const cy = yOf(val);
      svg.append(mk('circle', {
        cx, cy, r: 5, fill: '#fffef9', stroke: '#2c382f', 'stroke-width': 2
      }));
      svg.append(mk('text', {
        x: cx, y: cy - 10, 'text-anchor': 'middle',
        fill: '#2c382f', 'font-size': 10.5, 'font-weight': 700, 'font-family': 'system-ui, sans-serif'
      }, c.label));
    }
  }
}

function render() {
  const t = messages[currentLang()];
  const scenarios = [60, 65, 70].map(computeScenario);
  const threshold = OAS_THRESHOLDS[state.taxYear];
  const grossOasAnnual = OAS_MONTHLY[state.oasBracket] * 12;
  const ceiling = threshold + grossOasAnnual / OAS_CLAWBACK_RATE;

  // Sync input controls
  el('cppInput').value = String(state.cpp65);
  el('cppRange').value = String(Math.min(2000, state.cpp65));
  el('incomeInput').value = String(state.otherIncome);
  el('incomeRange').value = String(Math.min(200000, state.otherIncome));
  el('horizonRange').value = String(state.horizonAge);
  el('horizonOut').textContent = String(state.horizonAge);
  el('inspectRange').value = String(state.inspectAge);

  // Preset highlights
  el('presetAvg').classList.toggle('active', Math.abs(state.cpp65 - CPP_2026_AVG) < 0.05);
  el('preset1200').classList.toggle('active', Math.abs(state.cpp65 - 1200) < 0.05);
  el('presetMax').classList.toggle('active', Math.abs(state.cpp65 - CPP_2026_MAX) < 0.05);
  el('inc40k').classList.toggle('active', state.otherIncome === 40000);
  el('inc75k').classList.toggle('active', state.otherIncome === 75000);
  el('inc95k').classList.toggle('active', state.otherIncome === 95000);

  // Segmented buttons
  el('oas65Btn').classList.toggle('active', state.oasBracket === 65);
  el('oas65Btn').setAttribute('aria-pressed', String(state.oasBracket === 65));
  el('oas75Btn').classList.toggle('active', state.oasBracket === 75);
  el('oas75Btn').setAttribute('aria-pressed', String(state.oasBracket === 75));
  el('yr2026Btn').classList.toggle('active', state.taxYear === 2026);
  el('yr2026Btn').setAttribute('aria-pressed', String(state.taxYear === 2026));
  el('yr2025Btn').classList.toggle('active', state.taxYear === 2025);
  el('yr2025Btn').setAttribute('aria-pressed', String(state.taxYear === 2025));

  // Clawback banner & meters
  el('thresholdMeta').textContent = fmtTpl(t.thresholdMeterLabel, {
    threshold: fmtMoney(threshold),
    ceiling: fmtMoney(ceiling)
  });

  const anyClawback = scenarios.some(s => s.clawbackAnnual > 0.5);
  const allClawback = scenarios.every(s => s.clawbackAnnual > 0.5);
  const banner = el('clawbackBanner');
  banner.className = 'banner ' + (allClawback ? 'danger' : anyClawback ? 'warn' : 'safe');
  banner.textContent = fmtTpl(
    allClawback ? t.clawbackBannerAll : anyClawback ? t.clawbackBannerWarn : t.clawbackBannerSafe,
    { threshold: fmtMoney(threshold) }
  );

  const meters = el('clawbackMeters');
  meters.replaceChildren();
  const scaleMax = Math.max(ceiling * 1.05, ...scenarios.map(s => s.line23400));
  const threshPct = Math.min(98, (threshold / scaleMax) * 100);
  const colTitles = { 60: t.colStart60, 65: t.colStart65, 70: t.colStart70 };

  for (const s of scenarios) {
    const box = document.createElement('div');
    box.className = 'meter-box';

    const top = document.createElement('div');
    top.className = 'meter-top';
    const nameEl = document.createElement('span');
    nameEl.textContent = colTitles[s.startAge];
    const incEl = document.createElement('span');
    incEl.textContent = fmtMoney(s.line23400);
    top.append(nameEl, incEl);

    const track = document.createElement('div');
    track.className = 'meter-track';
    const fill = document.createElement('div');
    const cls = (s.status === 'clawback' || s.status === 'full') ? 'danger' : s.status === 'near' ? 'near' : 'safe';
    fill.className = 'meter-fill ' + cls;
    fill.style.width = Math.min(100, (s.line23400 / scaleMax) * 100).toFixed(1) + '%';
    const marker = document.createElement('div');
    marker.className = 'meter-thresh';
    marker.style.left = threshPct.toFixed(1) + '%';
    track.append(fill, marker);

    const note = document.createElement('div');
    note.className = 'meter-note ' + cls;
    if (s.status === 'full') note.textContent = t.statusFull;
    else if (s.status === 'clawback') note.textContent = fmtTpl(t.statusClawback, { amount: fmtMoney(s.clawbackAnnual) });
    else if (s.status === 'near') note.textContent = fmtTpl(t.statusNear, { headroom: fmtMoney(threshold - s.line23400) });
    else note.textContent = fmtTpl(t.statusSafe, { headroom: fmtMoney(threshold - s.line23400) });

    box.append(top, track, note);
    meters.append(box);
  }

  // Inspect readout
  const c60 = Math.max(0, state.inspectAge - 60) * 12 * scenarios[0].monthlyCpp;
  const c65 = Math.max(0, state.inspectAge - 65) * 12 * scenarios[1].monthlyCpp;
  const c70 = Math.max(0, state.inspectAge - 70) * 12 * scenarios[2].monthlyCpp;
  el('inspectReadout').textContent = `${state.inspectAge} · 60: ${fmtMoney(c60)} · 65: ${fmtMoney(c65)} · 70: ${fmtMoney(c70)}`;

  renderChart(scenarios);

  // Strategy comparison cards
  const bestCum = Math.max(...scenarios.map(s => s.cumAtHorizon));
  const cards = el('strategyCards');
  cards.replaceChildren();

  for (const s of scenarios) {
    const isWinner = state.cpp65 > 0 && Math.abs(s.cumAtHorizon - bestCum) < 1;
    const card = document.createElement('article');
    card.className = 'strat-card' + (isWinner ? ' winner' : '');

    const head = document.createElement('div');
    head.className = 'strat-head';
    const title = document.createElement('span');
    title.className = 'strat-title';
    title.textContent = colTitles[s.startAge];
    head.append(title);
    if (isWinner) {
      const badge = document.createElement('span');
      badge.className = 'winner-badge';
      badge.textContent = fmtTpl(t.winnerTag, { age: state.horizonAge });
      head.append(badge);
    }
    card.append(head);

    const rows = [
      [t.monthlyCpp, fmtMoney(s.monthlyCpp, 2), ''],
      [t.annualCpp, fmtMoney(s.annualCpp), ''],
      [fmtTpl(t.cumAtHorizon, { age: state.horizonAge }), fmtMoney(s.cumAtHorizon), ''],
      [t.line23400, fmtMoney(s.line23400), ''],
      [t.oasClawback, s.clawbackAnnual > 0.5 ? '−' + fmtMoney(s.clawbackAnnual) : fmtMoney(0), s.clawbackAnnual > 0.5 ? 'danger' : 'safe'],
      [t.netOas, fmtMoney(s.netOasAnnual), '']
    ];
    for (const [k, v, tone] of rows) {
      const row = document.createElement('div');
      row.className = 'strat-row';
      const label = document.createElement('span');
      label.textContent = k;
      const val = document.createElement('strong');
      if (tone) val.className = tone;
      val.textContent = v;
      row.append(label, val);
      card.append(row);
    }
    cards.append(card);
  }

  el('undoBtn').hidden = !undoSnapshot;
}

function updateState(patch, clearUndo = true) {
  if (clearUndo) undoSnapshot = null;
  state = normalizeState({ ...state, ...patch });
  saveState();
  render();
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  renderBoldText(el('guideP1'), t.helpGuide1);
  renderBoldText(el('guideP2'), t.helpGuide2);
  renderBoldText(el('guideP3'), t.helpGuide3);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ca-cpp-oas', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();
document.addEventListener('keydown', e => {
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    if (!dialog.open) dialog.showModal();
  }
});

// Wire interactive controls
el('cppInput').addEventListener('input', e => {
  const v = Number(e.target.value);
  if (Number.isFinite(v)) updateState({ cpp65: v });
});
el('cppRange').addEventListener('input', e => updateState({ cpp65: Number(e.target.value) }));
el('presetAvg').addEventListener('click', () => updateState({ cpp65: CPP_2026_AVG }));
el('preset1200').addEventListener('click', () => updateState({ cpp65: 1200 }));
el('presetMax').addEventListener('click', () => updateState({ cpp65: CPP_2026_MAX }));

el('incomeInput').addEventListener('input', e => {
  const v = Number(e.target.value);
  if (Number.isFinite(v)) updateState({ otherIncome: v });
});
el('incomeRange').addEventListener('input', e => updateState({ otherIncome: Number(e.target.value) }));
el('inc40k').addEventListener('click', () => updateState({ otherIncome: 40000 }));
el('inc75k').addEventListener('click', () => updateState({ otherIncome: 75000 }));
el('inc95k').addEventListener('click', () => updateState({ otherIncome: 95000 }));

el('horizonRange').addEventListener('input', e => {
  const age = Number(e.target.value);
  updateState({ horizonAge: age, inspectAge: age });
});
el('inspectRange').addEventListener('input', e => updateState({ inspectAge: Number(e.target.value) }));

el('oas65Btn').addEventListener('click', () => updateState({ oasBracket: 65 }));
el('oas75Btn').addEventListener('click', () => updateState({ oasBracket: 75 }));
el('yr2026Btn').addEventListener('click', () => updateState({ taxYear: 2026 }));
el('yr2025Btn').addEventListener('click', () => updateState({ taxYear: 2025 }));

// Pointer scrubbing on SVG chart
const svgEl = el('breakevenSvg');
let scrubbing = false;
function scrubFromPointer(clientX) {
  const rect = svgEl.getBoundingClientRect();
  if (!rect.width) return;
  const xSvg = ((clientX - rect.left) / rect.width) * 680;
  const ratio = (xSvg - 74) / (680 - 74 - 24);
  const age = Math.round(clamp(60 + ratio * 35, 60, 95, state.inspectAge));
  if (age !== state.inspectAge) updateState({ inspectAge: age }, false);
}
svgEl.addEventListener('pointerdown', e => {
  scrubbing = true;
  try { svgEl.setPointerCapture(e.pointerId); } catch {}
  scrubFromPointer(e.clientX);
});
svgEl.addEventListener('pointermove', e => { if (scrubbing) scrubFromPointer(e.clientX); });
svgEl.addEventListener('pointerup', () => { scrubbing = false; });
svgEl.addEventListener('pointercancel', () => { scrubbing = false; });

el('reset').addEventListener('click', () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  state = { ...DEFAULTS };
  saveState();
  render();
  showToast(t.resetDone, 3600);
});

el('undoBtn').addEventListener('click', () => {
  if (!undoSnapshot) return;
  const t = messages[currentLang()];
  state = normalizeState(undoSnapshot);
  undoSnapshot = null;
  saveState();
  render();
  showToast(t.undoDone);
});

el('shareBtn').addEventListener('click', async () => {
  const t = messages[currentLang()];
  const scenarios = [60, 65, 70].map(computeScenario);
  const best = scenarios.reduce((a, b) => (b.cumAtHorizon > a.cumAtHorizon ? b : a));
  const threshold = OAS_THRESHOLDS[state.taxYear];
  const hash = new URLSearchParams({
    cpp: String(state.cpp65),
    inc: String(state.otherIncome),
    age: String(state.horizonAge),
    oas: String(state.oasBracket),
    yr: String(state.taxYear)
  }).toString();
  const base = location.protocol === 'file:' ? 'https://peterkuo.github.io/ca-cpp-oas/' : location.origin + location.pathname;
  const url = base + '#' + hash;
  const summary = [
    t.appTitle,
    `CPP @65: ${fmtMoney(state.cpp65, 2)}/mo · Other income: ${fmtMoney(state.otherIncome)}/yr · Horizon: ${state.horizonAge}`,
    `Best cumulative CPP at ${state.horizonAge}: Start ${best.startAge} (${fmtMoney(best.cumAtHorizon)})`,
    `OAS clawback (${fmtMoney(threshold)}): 60 -> ${fmtMoney(scenarios[0].clawbackAnnual)}/yr | 65 -> ${fmtMoney(scenarios[1].clawbackAnnual)}/yr | 70 -> ${fmtMoney(scenarios[2].clawbackAnnual)}/yr`,
    url
  ].join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: summary, url });
      showToast(t.sharedDone);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(summary);
      showToast(t.sharedCopied);
      return;
    }
  } catch {}
  if (location.protocol !== 'file:') {
    try { history.replaceState(null, '', '#' + hash); } catch {}
  }
  showToast(t.sharedCopied);
});

translate();
