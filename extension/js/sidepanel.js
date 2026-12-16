// Fursa – side panel controller.
import { t, setLang, getLang, applyI18n, detectLang } from './i18n.js';
import { load, save, getSettings, clearAll, exportAll, importAll, DEFAULT_SETTINGS } from './storage.js';
import { parseCvText, hasArabic } from './parser.js';
import { extractTextFromFile } from './extract.js';
import { expandKeywords, synonymsFor, toEnglish, parseAiKeywords, norm } from './keywords.js';
import { buildSearchUrls, BOARD_LABELS, gmailComposeUrl, mailtoUrl, whatsappUrl, isBlockedUrl } from './urls.js';
import { fetchBoards, planFetches, fetchBoard, parseBoardInput, PROVIDERS } from './jobs.js';
import { filterAndRank } from './match.js';
import { STATUSES, addJob, setStatus, updateJob, removeJob, isTracked, appliedOn, countsByStatus, toCSV, fromCSV, mergeImport } from './tracker.js';
import { renderTemplate, jobShareText, dailySummaryText, defaultCoverLetter } from './outreach.js';
import { aiExpandKeywords, aiCoverLetter, aiTest, originPattern } from './ai.js';
import { fillTab, getActiveTab, originOf, ATS_ORIGINS } from './fill.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Tiny DOM builder – always uses textContent, never innerHTML, so job data cannot inject markup. */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

const state = {
  dict: null, starterBoards: [], profile: {}, keywords: [], locations: ['saudi', 'remote'], tracker: [], settings: { ...DEFAULT_SETTINGS },
  customBoards: [], removedBoards: [], jobsCache: null, rawJobs: null, onboardingDone: false, trFilter: 'all', pendingOrigin: null, fetching: false, boardCache: new Map(),
};

function status(el, msg, kind = '') {
  const node = typeof el === 'string' ? $(el) : el;
  if (!node) return;
  node.textContent = msg || '';
  node.classList.toggle('ok', kind === 'ok');
  node.classList.toggle('err', kind === 'err');
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3500);
}

const fmtDate = (iso) => { if (!iso) return ''; try { return new Date(iso).toLocaleDateString(getLang() === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (_) { return iso.slice(0, 10); } };

function openTab(url) { chrome.tabs.create({ url }); }

// ---------------- Boot ----------------
async function boot() {
  const [dict, boards] = await Promise.all([
    fetch(chrome.runtime.getURL('data/keywords.json')).then((r) => r.json()),
    fetch(chrome.runtime.getURL('data/boards.json')).then((r) => r.json()),
  ]);
  state.dict = dict;
  state.starterBoards = boards.boards;
  const data = await load();
  state.settings = await getSettings();
  state.profile = data.profile || {};
  state.keywords = data.keywords || [];
  state.locations = data.locations || ['saudi', 'remote'];
  state.tracker = data.tracker || [];
  state.customBoards = data.customBoards || [];
  state.removedBoards = data.removedBoards || [];
  state.jobsCache = data.jobsCache || null;
  state.onboardingDone = !!data.onboardingDone;
  setLang(state.settings.lang || detectLang(navigator.language));
  applyTheme();
  wire();
  renderAll();
  if (!state.onboardingDone) showOnboarding(true);
  const params = new URLSearchParams(location.search);
  if (params.get('tab')) switchTab(params.get('tab'));
}

function applyTheme() {
  const th = state.settings.theme;
  const dark = th === 'dark' || (th === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

async function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  await save({ settings: state.settings });
}

function renderAll() {
  applyI18n(document, getLang());
  ['#cvStatus', '#kwStatus', '#searchStatus', '#trStatus', '#orStatus', '#stStatus', '#boardStatus', '#aiStatus'].forEach((s) => status(s, ''));
  $('#versionText').textContent = t('version', { v: chrome.runtime.getManifest().version });
  renderProfile();
  renderKeywords();
  renderLocations();
  renderJobsControls();
  renderJobs();
  renderBoards();
  renderTracker();
  renderOutreachJobs();
  renderSettings();
}

// ---------------- Tabs & onboarding ----------------
function switchTab(name) {
  $$('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  $$('main > section[role=tabpanel]').forEach((s) => { s.hidden = s.id !== `tab-${name}`; });
  if (name === 'jobs') renderJobsControls();
  if (name === 'outreach') { renderOutreachJobs(); if (!$('#orBody').value) regenOutreach(); }
  if (name === 'tracker') renderTracker();
}

function showOnboarding(on) {
  document.body.classList.toggle('ob', on);
  $('#onboarding').hidden = !on;
  $$('main > section[role=tabpanel]').forEach((s) => { s.hidden = on || s.id !== 'tab-profile'; });
}

// ---------------- Profile ----------------
const PROFILE_FIELDS = ['name', 'firstName', 'lastName', 'email', 'phone', 'city', 'country', 'nationality', 'idType', 'noticePeriod', 'expectedSalary', 'relocate', 'gender', 'university', 'degree', 'graduationYear', 'gpa', 'summary', 'coverLetter'];

function renderProfile() {
  const f = $('#profileForm');
  const p = state.profile;
  for (const k of PROFILE_FIELDS) if (f.elements[k]) f.elements[k].value = p[k] ?? '';
  f.elements.linkedin.value = p.links?.linkedin || '';
  f.elements.github.value = p.links?.github || '';
  f.elements.portfolio.value = p.links?.portfolio || '';
  f.elements.skills.value = (p.skills || []).join(', ');
  f.elements.experience.value = (p.experience || []).join('\n');
  f.elements.education.value = (p.education || []).join('\n');
  const dl = $('#cityList');
  dl.replaceChildren(...state.dict.locations.filter((l) => l.id !== 'remote').map((l) => h('option', { value: getLang() === 'ar' ? l.ar : l.en })));
  renderCompleteness();
}

function readProfileForm() {
  const f = $('#profileForm');
  const p = { ...state.profile };
  for (const k of PROFILE_FIELDS) if (f.elements[k]) p[k] = f.elements[k].value.trim();
  p.expectedSalary = p.expectedSalary ? Number(p.expectedSalary) : '';
  p.links = { linkedin: f.elements.linkedin.value.trim(), github: f.elements.github.value.trim(), portfolio: f.elements.portfolio.value.trim() };
  p.skills = f.elements.skills.value.split(/[,،\n]+/).map((s) => s.trim()).filter(Boolean);
  p.experience = f.elements.experience.value.split('\n').map((s) => s.trim()).filter(Boolean);
  p.education = f.elements.education.value.split('\n').map((s) => s.trim()).filter(Boolean);
  if (p.name && !p.firstName && !p.lastName) {
    const parts = p.name.split(/\s+/);
    p.firstName = parts[0]; p.lastName = parts.slice(1).join(' ');
  }
  return p;
}

function completeness(p) {
  const checks = [p.name, p.email, p.phone, p.city, p.degree, p.graduationYear, (p.skills || []).length, p.links?.linkedin, p.nationality, p.idType, p.noticePeriod, p.expectedSalary, p.coverLetter];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function renderCompleteness() {
  const n = completeness(state.profile);
  $('#completeness').textContent = t('completeness', { n });
  $('#completenessBar').style.width = `${n}%`;
}

async function saveProfile(p, quiet) {
  state.profile = p;
  await save({ profile: p });
  renderCompleteness();
  if (!quiet) { status('#profileSaved', t('saved'), 'ok'); setTimeout(() => status('#profileSaved', ''), 2000); }
}

async function handleCvFile(file) {
  if (!file) return;
  status('#cvStatus', t('cvParsing'));
  try {
    const text = await extractTextFromFile(file);
    if (!text || text.trim().length < 20) throw new Error(getLang() === 'ar' ? 'لم نجد نصًا (قد يكون الملف صورة ممسوحة)' : 'no text found (the file may be a scanned image)');
    const parsed = parseCvText(text, state.dict);
    const uni = (parsed.education || []).find((l) => /university|college|institute|جامعة|كلية|معهد/i.test(l));
    const merged = { ...state.profile };
    let n = 0;
    for (const [k, v] of Object.entries(parsed)) {
      if (k === 'links') {
        merged.links = { ...(merged.links || {}) };
        for (const [lk, lv] of Object.entries(v)) if (lv) { merged.links[lk] = lv; n++; }
      } else if (Array.isArray(v) ? v.length : v) { merged[k] = v; if (['name', 'email', 'phone', 'city', 'nationality', 'degree', 'graduationYear', 'gpa', 'skills', 'experience', 'education', 'titles'].includes(k)) n++; }
    }
    if (uni && !state.profile.university) merged.university = uni.split(/[,،|–-]/).find((s) => /university|college|institute|جامعة|كلية|معهد/i.test(s))?.trim() || uni;
    if (!merged.country && /riyadh|jeddah|dammam|khobar|dhahran|makkah|madinah|taif|abha|tabuk|jubail|yanbu|qassim|hail|najran|jazan|al ahsa|buraidah|qatif/i.test(merged.city || '')) merged.country = 'Saudi Arabia';
    merged.cvFileName = file.name;
    merged.cvParsedAt = new Date().toISOString();
    if (!merged.coverLetter) merged.coverLetter = defaultCoverLetter(merged, parsed.lang === 'ar' ? 'ar' : getLang());
    await saveProfile(merged, true);
    renderProfile();
    status('#cvStatus', t('cvParsed', { n }), 'ok');
    if (!state.keywords.length) suggestKeywords(true);
  } catch (e) {
    console.warn('[Fursa] CV parse failed', e);
    status('#cvStatus', t('cvError', { e: e.message || e }), 'err');
  }
}

// ---------------- Keywords & locations ----------------
async function saveKeywords() { await save({ keywords: state.keywords }); renderKeywords(); renderJobsControls(); }

function addKeyword(term, source = 'manual', on = true) {
  const k = norm(term);
  if (!k || state.keywords.some((x) => norm(x.term) === k)) return false;
  state.keywords.push({ term: term.trim(), lang: hasArabic(term) ? 'ar' : 'en', source, on });
  return true;
}

function suggestKeywords(quiet) {
  const p = state.profile;
  if (!p || (!p.skills?.length && !p.titles?.length && !p.degree)) { status('#kwStatus', t('kwEmpty'), 'err'); return; }
  const { keywords } = expandKeywords(p, state.dict);
  let n = 0;
  keywords.forEach((k, i) => { if (addKeyword(k.term, k.source === 'cv' ? 'cv' : k.source, i < 10)) n++; });
  saveKeywords();
  if (!quiet) status('#kwStatus', t('kwSuggested', { n }), 'ok');
}

const SRC_LABEL = { cv: 'srcCv', dictionary: 'srcDictionary', graduate: 'srcGraduate', ai: 'srcAi', manual: 'srcManual' };

function renderKeywords() {
  const box = $('#kwChips');
  if (!state.keywords.length) { box.replaceChildren(h('p', { class: 'muted small', text: t('kwEmpty') })); return; }
  box.replaceChildren(...state.keywords.map((k, i) => h('span', { class: `chip${k.on ? ' on' : ''}`, role: 'button', tabindex: '0', 'aria-pressed': String(!!k.on), dir: 'auto',
    onclick: (e) => { if (e.target.closest('.x')) return; k.on = !k.on; saveKeywords(); },
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.on = !k.on; saveKeywords(); } } },
  k.term, h('span', { class: 'src', text: t(SRC_LABEL[k.source] || 'srcManual') }),
  h('button', { class: 'x', type: 'button', 'aria-label': `${t('remove')} ${k.term}`, text: '×', onclick: () => { state.keywords.splice(i, 1); saveKeywords(); } }))));
}

function showSynonyms(term) {
  const syn = synonymsFor(term, state.dict).filter((s) => !state.keywords.some((k) => norm(k.term) === norm(s)));
  const box = $('#kwSyn');
  if (!syn.length) { box.hidden = true; return; }
  box.hidden = false;
  box.replaceChildren(h('span', { text: t('kwSynonyms') }), ...syn.map((s) => h('button', { type: 'button', class: 'ghost', dir: 'auto', text: `+ ${s}`, onclick: (e) => { addKeyword(s, 'dictionary'); e.target.remove(); saveKeywords(); } })));
}

function allLocations() {
  const custom = (state.settings.customLocations || []);
  return [...state.dict.locations, ...custom];
}
function selectedLocations() {
  const all = allLocations();
  return state.locations.map((id) => all.find((l) => l.id === id)).filter(Boolean);
}

function renderLocations() {
  const ar = getLang() === 'ar';
  $('#locChips').replaceChildren(...allLocations().map((l) => {
    const on = state.locations.includes(l.id);
    return h('button', { type: 'button', class: `chip${on ? ' on' : ''}`, 'aria-pressed': String(on), text: ar ? l.ar : l.en, onclick: async () => {
      state.locations = on ? state.locations.filter((x) => x !== l.id) : [...state.locations, l.id];
      await save({ locations: state.locations });
      renderLocations(); renderJobsControls();
    } });
  }));
}

// ---------------- Jobs ----------------
function activeKeywords() { return state.keywords.filter((k) => k.on); }

function activeBoards() {
  const removed = new Set(state.removedBoards);
  return [...state.starterBoards.filter((b) => !removed.has(`${b.provider}:${b.token}`)), ...state.customBoards];
}

function renderJobsControls() {
  const ar = getLang() === 'ar';
  const kws = activeKeywords().length ? activeKeywords() : state.keywords;
  const ks = $('#sKeyword');
  const prevK = ks.value;
  ks.replaceChildren(...(kws.length ? kws.map((k) => h('option', { value: k.term, text: k.term })) : [h('option', { value: '', text: t('kwEmpty') })]));
  if (prevK && kws.some((k) => k.term === prevK)) ks.value = prevK;
  const ls = $('#sLocation');
  const prevL = ls.value;
  const sel = selectedLocations();
  const locs = [...sel, ...allLocations().filter((l) => !sel.includes(l))];
  ls.replaceChildren(...locs.map((l) => h('option', { value: l.id, text: ar ? l.ar : l.en })));
  if (prevL) ls.value = prevL;
  $('#boardButtons').replaceChildren(...Object.keys(BOARD_LABELS).map((key) => h('button', { type: 'button', class: 'ghost', dataset: { board: key }, text: `↗ ${BOARD_LABELS[key]}`, onclick: () => openBoardSearch(key) })));
  $('#liveHint').textContent = t('liveHint', { n: activeBoards().length });
}

async function openBoardSearch(key) {
  const kw = $('#sKeyword').value;
  if (!kw) { status('#searchStatus', t('kwEmpty'), 'err'); return; }
  const loc = allLocations().find((l) => l.id === $('#sLocation').value);
  const urls = buildSearchUrls(kw, loc, toEnglish(kw, state.dict));
  if (key === 'jadarat') {
    // Start the copy inside the click (user gesture) but never block opening the tab on it.
    try { navigator.clipboard.writeText(kw).catch(() => {}); } catch (_) { /* clipboard unavailable */ }
    status('#searchStatus', t('jadaratCopied'), 'ok');
  } else status('#searchStatus', '');
  openTab(urls[key]);
}

function jobScoreClass(s) { return s >= 60 ? '' : s >= 40 ? ' mid' : ' low'; }

function currentRanked() {
  if (!state.rawJobs) return (state.jobsCache && state.jobsCache.ranked) || [];
  const skills = state.profile.skills || [];
  return filterAndRank(state.rawJobs, { keywords: activeKeywords(), skills, locations: selectedLocations() });
}

function renderJobs() {
  const list = $('#jobsList');
  let ranked = currentRanked();
  if ($('#hideSenior').checked) ranked = ranked.filter((j) => !j.match?.senior);
  const q = norm($('#jobsFilter').value);
  if (q) ranked = ranked.filter((j) => norm(`${j.title} ${j.company} ${j.location}`).includes(q));
  $('#jobsFilter').hidden = !(state.rawJobs || state.jobsCache);
  if (!state.rawJobs && !state.jobsCache) { list.replaceChildren(); return; }
  if (!state.fetching) {
    const errs = state.jobsCache?.errors || 0;
    status('#jobsStatus', ranked.length ? `${t('results', { n: ranked.length })}${state.jobsCache?.at ? ' · ' + t('lastUpdated', { t: fmtDate(state.jobsCache.at) }) : ''}${errs ? ' · ' + t('fetchErrors', { n: errs }) : ''}` : t('noResults'), ranked.length ? 'ok' : '');
  }
  list.replaceChildren(...ranked.slice(0, 150).map((j) => {
    const tracked = isTracked(state.tracker, j.url);
    const s = j.match?.score ?? 0;
    return h('li', { class: 'card' },
      h('div', { class: 'title' }, h('span', { dir: 'auto', text: j.title }), h('span', { class: `score${jobScoreClass(s)}`, title: t('match'), text: `${s}%` })),
      h('div', { class: 'meta', dir: 'auto', text: [j.company, j.location, j.date ? fmtDate(j.date) : ''].filter(Boolean).join(' · ') }),
      j.match?.keywordHits?.length || j.match?.skills?.length ? h('div', { class: 'tags' }, ...[...new Set([...(j.match.keywordHits || []), ...(j.match.skills || [])])].slice(0, 5).map((x) => h('span', { class: 'tag', dir: 'auto', text: x }))) : null,
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'ghost small', text: t('open'), onclick: () => openTab(j.url) }),
        h('button', { type: 'button', class: `small ${tracked ? 'ghost' : 'primary'}`, text: tracked ? t('savedTracker') : t('saveTracker'), disabled: tracked, onclick: (e) => saveJobToTracker(j, e.target) }),
        h('button', { type: 'button', class: 'ghost small', text: t('shareWa'), onclick: () => openTab(whatsappUrl(jobShareText(j, getLang()))) }),
        h('span', { class: 'muted small', text: PROVIDERS[j.source]?.label || '' })));
  }));
}

async function saveJobToTracker(job, btn) {
  const r = addJob(state.tracker, job);
  if (!r.added) { toast(t('trDuplicate')); return; }
  state.tracker = r.list;
  await save({ tracker: state.tracker });
  if (btn) { btn.textContent = t('savedTracker'); btn.disabled = true; btn.className = 'ghost small'; }
  toast(t('trAdded'));
  renderOutreachJobs();
}

async function doFetchJobs() {
  if (state.fetching) return;
  if (!navigator.onLine) { status('#jobsStatus', t('offline'), 'err'); return; }
  state.fetching = true;
  $('#fetchJobs').disabled = true;
  const plan = planFetches(activeBoards(), selectedLocations());
  status('#jobsStatus', t('fetching', { done: 0, total: plan.length }));
  try {
    // Re-use boards fetched in the last 30 minutes (polite to the public APIs, faster for the user).
    const key = (b) => `${b.provider}:${b.token}:${b.opts?.country || ''}`;
    const fresh = Date.now() - 30 * 60 * 1000;
    const cached = plan.filter((b) => (state.boardCache.get(key(b))?.at || 0) > fresh).map((b) => state.boardCache.get(key(b)).result);
    const todo = plan.filter((b) => !((state.boardCache.get(key(b))?.at || 0) > fresh));
    const got = await fetchBoards(todo, { concurrency: 6, onProgress: (d) => status('#jobsStatus', t('fetching', { done: d + cached.length, total: plan.length })) });
    got.forEach((r, i) => { if (!r.error) state.boardCache.set(key(todo[i]), { at: Date.now(), result: r }); });
    const res = [...cached, ...got];
    state.rawJobs = res.flatMap((r) => r.jobs);
    const errors = res.filter((r) => r.error).length;
    state.fetching = false;
    const ranked = currentRanked();
    state.jobsCache = { at: new Date().toISOString(), errors, ranked: ranked.slice(0, 200).map(({ snippet, ...rest }) => rest) };
    await save({ jobsCache: state.jobsCache });
  } catch (e) {
    status('#jobsStatus', t('errGeneric', { e: e.message }), 'err');
  } finally {
    state.fetching = false;
    $('#fetchJobs').disabled = false;
    renderJobs();
  }
}

function renderBoards() {
  const removed = new Set(state.removedBoards);
  const all = [...state.starterBoards.map((b) => ({ ...b, starter: true })), ...state.customBoards];
  $('#boardList').replaceChildren(...all.filter((b) => !removed.has(`${b.provider}:${b.token}`)).map((b) => h('li', {},
    h('span', { text: `${b.name || b.token} · ${PROVIDERS[b.provider]?.label || b.provider}` }),
    h('button', { type: 'button', class: 'ghost small', text: t('boardRemove'), onclick: async () => {
      if (b.starter) { state.removedBoards.push(`${b.provider}:${b.token}`); await save({ removedBoards: state.removedBoards }); }
      else { state.customBoards = state.customBoards.filter((x) => !(x.provider === b.provider && x.token === b.token)); await save({ customBoards: state.customBoards }); }
      renderBoards(); renderJobsControls();
    } }))));
}

// ---------------- Tracker ----------------
const ST_LABEL = { saved: 'stSaved', applied: 'stApplied', interview: 'stInterview', offer: 'stOffer', rejected: 'stRejected' };

async function saveTracker() { await save({ tracker: state.tracker }); renderTracker(); renderOutreachJobs(); }

function renderTracker() {
  const goal = Number(state.settings.dailyGoal) || 5;
  const today = appliedOn(state.tracker);
  $('#goalText').textContent = t('trGoal', { n: today, g: goal });
  $('#goalBar').style.width = `${Math.min(100, Math.round((today / goal) * 100))}%`;
  const counts = countsByStatus(state.tracker);
  $('#trFilters').replaceChildren(...['all', ...STATUSES].map((s) => h('button', { type: 'button', class: `chip${state.trFilter === s ? ' on' : ''}`, onclick: () => { state.trFilter = s; renderTracker(); } },
    t(s === 'all' ? 'all' : ST_LABEL[s]), h('span', { class: 'count', text: String(s === 'all' ? state.tracker.length : counts[s] || 0) }))));
  const items = state.tracker.filter((j) => state.trFilter === 'all' || j.status === state.trFilter)
    .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  if (!items.length) { $('#trList').replaceChildren(h('li', { class: 'muted small', text: t('trEmpty') })); return; }
  $('#trList').replaceChildren(...items.map((j) => {
    const sel = h('select', { 'aria-label': 'status', onchange: async (e) => { state.tracker = setStatus(state.tracker, j.id, e.target.value, { reminderDays: Number(state.settings.reminderDays) || 0 }); const u = state.tracker.find((x) => x.id === j.id); if (u?.followUpAt) scheduleFollowUp(u); await saveTracker(); } },
      ...STATUSES.map((s) => h('option', { value: s, text: t(ST_LABEL[s]), selected: s === j.status })));
    const follow = h('input', { type: 'date', value: (j.followUpAt || '').slice(0, 10), 'aria-label': t('trFollow'), style: 'width:auto' });
    const notes = h('textarea', { rows: '2', placeholder: t('trNotes'), dir: 'auto', onchange: async (e) => { state.tracker = updateJob(state.tracker, j.id, { notes: e.target.value }); await save({ tracker: state.tracker }); } });
    notes.value = j.notes || '';
    return h('li', { class: `card st-${j.status}` },
      h('div', { class: 'title' }, h('span', { dir: 'auto', text: j.title }), sel),
      h('div', { class: 'meta', dir: 'auto', text: [j.company, j.location, j.matchScore !== '' && j.matchScore !== undefined ? `${j.matchScore}%` : ''].filter(Boolean).join(' · ') }),
      h('div', { class: 'meta', text: [t('trSavedOn', { d: fmtDate(j.savedAt) }), j.appliedAt ? t('trAppliedOn', { d: fmtDate(j.appliedAt) }) : ''].filter(Boolean).join(' · ') }),
      h('div', { class: 'actions' },
        h('span', { class: 'small muted', text: t('trFollow') }), follow,
        h('button', { type: 'button', class: 'ghost small', text: t('trRemind'), onclick: async () => {
          if (!follow.value) return;
          const when = new Date(`${follow.value}T09:00:00`).toISOString();
          state.tracker = updateJob(state.tracker, j.id, { followUpAt: when, notifiedAt: '' });
          scheduleFollowUp({ ...j, followUpAt: when });
          await saveTracker();
          toast(t('trReminderSet', { d: fmtDate(when) }));
        } })),
      h('details', {}, h('summary', { text: t('trNotes') }), notes),
      h('div', { class: 'actions' },
        j.url ? h('button', { type: 'button', class: 'ghost small', text: t('open'), onclick: () => openTab(j.url) }) : null,
        h('button', { type: 'button', class: 'ghost small', text: t('trEmail'), onclick: () => { switchTab('outreach'); $('#orJob').value = j.id; onOutreachJobChange(); if (j.status === 'applied') { $('#orTemplate').value = 'followup'; } else if (j.status === 'interview') { $('#orTemplate').value = 'thankyou'; } regenOutreach(); } }),
        h('button', { type: 'button', class: 'ghost small', text: t('shareWa'), onclick: () => openTab(whatsappUrl(jobShareText(j, getLang()))) }),
        h('span', { class: 'spacer' }),
        h('button', { type: 'button', class: 'danger small', text: t('trDelete'), onclick: async () => { if (confirm(t('trConfirmDelete'))) { state.tracker = removeJob(state.tracker, j.id); await saveTracker(); } } })));
  }));
}

function scheduleFollowUp(job) {
  if (!job.followUpAt) return;
  chrome.runtime.sendMessage({ type: 'schedule-followup', id: job.id, when: job.followUpAt }).catch(() => {});
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------------- Outreach ----------------
function renderOutreachJobs() {
  const sel = $('#orJob');
  const prev = sel.value;
  sel.replaceChildren(h('option', { value: '', text: t('orManual') }), ...state.tracker.map((j) => h('option', { value: j.id, text: `${j.title}${j.company ? ' – ' + j.company : ''}` })));
  if (prev && state.tracker.some((j) => j.id === prev)) sel.value = prev;
  if (!$('#orLang').dataset.touched) $('#orLang').value = getLang();
  $('#orMyWa').value = state.settings.myWhatsapp || '';
}

function onOutreachJobChange() {
  const j = state.tracker.find((x) => x.id === $('#orJob').value);
  if (j) {
    $('#orCompany').value = j.company || '';
    $('#orRole').value = j.title || '';
    $('#orRecipient').value = j.contactName || '';
    $('#orEmail').value = j.contactEmail || '';
  }
}

function outreachJob() { return { company: $('#orCompany').value.trim(), title: $('#orRole').value.trim(), url: state.tracker.find((x) => x.id === $('#orJob').value)?.url || '' }; }

function regenOutreach() {
  const r = renderTemplate($('#orTemplate').value, $('#orLang').value, state.profile, outreachJob(), $('#orRecipient').value.trim(), state.templates);
  $('#orSubject').value = r.subject;
  $('#orBody').value = r.body;
  $('#orBody').dir = $('#orLang').value === 'ar' ? 'rtl' : 'ltr';
  $('#orSubject').dir = $('#orBody').dir;
}

async function rememberContact() {
  const id = $('#orJob').value;
  if (!id) return;
  state.tracker = updateJob(state.tracker, id, { contactName: $('#orRecipient').value.trim(), contactEmail: $('#orEmail').value.trim() });
  await save({ tracker: state.tracker });
}

// ---------------- AI ----------------
function aiReady() { const a = state.settings.ai; return a.enabled && a.apiKey && a.baseUrl && a.model; }

async function ensureAiPermission() {
  const pattern = originPattern(state.settings.ai.baseUrl);
  const ok = await chrome.permissions.request({ origins: [pattern] });
  if (!ok) throw new Error('permission denied');
}

// ---------------- Settings ----------------
function renderSettings() {
  const s = state.settings;
  $('#stLang').value = getLang();
  $('#stTheme').value = s.theme;
  $('#stGoal').value = s.dailyGoal;
  $('#stReminder').value = s.reminderDays;
  $('#stOverwrite').checked = !!s.overwrite;
  $('#aiEnabled').checked = !!s.ai.enabled;
  $('#aiBase').value = s.ai.baseUrl || '';
  $('#aiKey').value = s.ai.apiKey || '';
  $('#aiModel').value = s.ai.model || '';
  $('#kwAi').disabled = !aiReady();
  $('#orAi').disabled = !aiReady();
  chrome.permissions.contains({ origins: ATS_ORIGINS }).then((ok) => { $('#stAtsBtn').textContent = ok ? t('stAtsOk') : t('stAtsBtn'); $('#stAtsBtn').disabled = ok; }).catch(() => {});
}

async function readAiForm() {
  await saveSettings({ ai: { enabled: $('#aiEnabled').checked, baseUrl: $('#aiBase').value.trim(), apiKey: $('#aiKey').value.trim(), model: $('#aiModel').value.trim() } });
  $('#kwAi').disabled = !aiReady();
  $('#orAi').disabled = !aiReady();
}

// ---------------- Fill ----------------
async function doFill() {
  $('#grantBtn').hidden = true;
  const p = state.profile;
  if (!p || (!p.email && !p.name)) { status('#fillStatus', t('fillNoProfile'), 'err'); switchTab('profile'); return; }
  const tab = await getActiveTab();
  if (!tab || !tab.id) { status('#fillStatus', t('fillNoTab'), 'err'); return; }
  if (tab.url && /^https?:/.test(tab.url) && isBlockedUrl(tab.url)) { status('#fillStatus', t('fillBlocked'), 'err'); return; }
  const l = getLang();
  const res = await fillTab(tab, p, { lang: l, overwrite: state.settings.overwrite, toast: t('toastFilled', {}, l), toastNone: t('fillNone', {}, l), toastBlocked: t('fillBlocked', {}, l) });
  showFillResult(res, tab);
}

function showFillResult(res, tab) {
  if (res.blocked) status('#fillStatus', t('fillBlocked'), 'err');
  else if (res.ok) status('#fillStatus', res.filled ? t('fillDone', { n: res.filled }) : t('fillNone'), res.filled ? 'ok' : '');
  else if (res.noAccess) {
    state.pendingOrigin = tab ? originOf(tab.url) : null;
    status('#fillStatus', t('fillNoAccess'), 'err');
    $('#grantBtn').hidden = !state.pendingOrigin;
  } else status('#fillStatus', t('fillNoTab'), 'err');
}

// ---------------- Wiring ----------------
function wire() {
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  $('#langToggle').addEventListener('click', async () => { setLang(getLang() === 'ar' ? 'en' : 'ar'); await saveSettings({ lang: getLang() }); renderAll(); });
  $('#themeToggle').addEventListener('click', async () => { const dark = document.documentElement.dataset.theme === 'dark'; await saveSettings({ theme: dark ? 'light' : 'dark' }); applyTheme(); renderSettings(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  // onboarding
  $$('[data-ob-lang]').forEach((b) => b.addEventListener('click', async () => { setLang(b.dataset.obLang); await saveSettings({ lang: b.dataset.obLang }); renderAll(); showOnboarding(true); }));
  const finishOb = async () => { state.onboardingDone = true; await save({ onboardingDone: true }); showOnboarding(false); switchTab('profile'); };
  $('#obStart').addEventListener('click', async () => { await finishOb(); $('#cvFile').click(); });
  $('#obSkip').addEventListener('click', finishOb);

  // profile
  const dz = $('#dropzone');
  $('#cvFile').addEventListener('change', (e) => handleCvFile(e.target.files[0]));
  dz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#cvFile').click(); } });
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('over'); handleCvFile(e.dataTransfer.files[0]); });
  $('#profileForm').addEventListener('submit', (e) => { e.preventDefault(); saveProfile(readProfileForm()); });
  $('#profileForm').addEventListener('change', () => saveProfile(readProfileForm(), true));
  $('#genCover').addEventListener('click', () => { const p = readProfileForm(); $('#profileForm').elements.coverLetter.value = defaultCoverLetter(p, getLang()); saveProfile(readProfileForm()); });

  // keywords
  $('#kwSuggest').addEventListener('click', () => suggestKeywords(false));
  $('#kwForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#kwInput').value.trim(); if (!v) return; if (addKeyword(v, 'manual')) saveKeywords(); showSynonyms(v); $('#kwInput').value = ''; });
  $('#kwAi').addEventListener('click', async () => {
    if (!aiReady()) { status('#kwStatus', t('kwAiNeed'), 'err'); return; }
    status('#kwStatus', t('orAiWorking'));
    try {
      await ensureAiPermission();
      const out = await aiExpandKeywords(state.settings.ai, state.profile, state.keywords.map((k) => k.term));
      let n = 0; parseAiKeywords(out).forEach((k) => { if (addKeyword(k, 'ai', false)) n++; });
      await saveKeywords();
      status('#kwStatus', t('kwAiAdded', { n }), 'ok');
    } catch (e) { status('#kwStatus', t('stAiFail', { e: e.message }), 'err'); }
  });
  $('#locForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = $('#locInput').value.trim();
    if (!v) return;
    const id = `custom-${norm(v).replace(/\s+/g, '-')}`;
    const custom = state.settings.customLocations || [];
    if (!allLocations().some((l) => l.id === id)) await saveSettings({ customLocations: [...custom, { id, en: v, ar: v, cc: 'sa' }] });
    if (!state.locations.includes(id)) state.locations.push(id);
    await save({ locations: state.locations });
    $('#locInput').value = '';
    renderLocations(); renderJobsControls();
  });

  // jobs
  $('#fetchJobs').addEventListener('click', doFetchJobs);
  $('#hideSenior').addEventListener('change', renderJobs);
  $('#jobsFilter').addEventListener('input', renderJobs);
  $('#boardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = parseBoardInput($('#boardInput').value);
    if (!b) { status('#boardStatus', t('boardBad'), 'err'); return; }
    if (activeBoards().some((x) => x.provider === b.provider && x.token.toLowerCase() === b.token.toLowerCase())) { status('#boardStatus', t('trDuplicate'), 'err'); return; }
    status('#boardStatus', '…');
    const r = await fetchBoard(b);
    if (r.error || !r.jobs.length) { status('#boardStatus', t('boardBad'), 'err'); return; }
    state.customBoards.push(b);
    await save({ customBoards: state.customBoards });
    $('#boardInput').value = '';
    status('#boardStatus', t('boardAdded', { n: r.jobs.length }), 'ok');
    renderBoards(); renderJobsControls();
  });
  $('#boardsReset').addEventListener('click', async () => { state.removedBoards = []; state.customBoards = []; await save({ removedBoards: [], customBoards: [] }); renderBoards(); renderJobsControls(); });

  // tracker
  $('#trForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const r = addJob(state.tracker, { title: f.elements.title.value, company: f.elements.company.value, url: f.elements.url.value, source: 'manual' });
    if (!r.added) { status('#trStatus', t('trDuplicate'), 'err'); return; }
    state.tracker = r.list;
    f.reset();
    status('#trStatus', t('trAdded'), 'ok');
    await saveTracker();
  });
  $('#trCurrent').addEventListener('click', async () => {
    const tab = await getActiveTab();
    const f = $('#trForm');
    if (tab?.url && /^https?:/.test(tab.url)) f.elements.url.value = tab.url;
    if (tab?.title) f.elements.title.value = tab.title.split(/[|–-]/)[0].trim().slice(0, 120);
  });
  $('#exportJson').addEventListener('click', () => download(`fursa-tracker-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'fursa', type: 'tracker', jobs: state.tracker }, null, 2), 'application/json'));
  $('#exportCsv').addEventListener('click', () => download(`fursa-tracker-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(state.tracker), 'text/csv;charset=utf-8'));
  $('#importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      let entries;
      if (/\.json$/i.test(file.name) || text.trim().startsWith('{') || text.trim().startsWith('[')) {
        const data = JSON.parse(text);
        entries = Array.isArray(data) ? data : data.jobs || data.data?.tracker || [];
      } else entries = fromCSV(text);
      const r = mergeImport(state.tracker, entries);
      state.tracker = r.list;
      await saveTracker();
      status('#trStatus', t('imported', { a: r.added, s: r.skipped }), 'ok');
    } catch (err) { status('#trStatus', t('errGeneric', { e: err.message }), 'err'); }
    e.target.value = '';
  });

  // outreach
  $('#orJob').addEventListener('change', () => { onOutreachJobChange(); regenOutreach(); });
  ['#orTemplate', '#orLang'].forEach((s) => $(s).addEventListener('change', (e) => { if (s === '#orLang') e.target.dataset.touched = '1'; regenOutreach(); }));
  ['#orCompany', '#orRole', '#orRecipient'].forEach((s) => $(s).addEventListener('change', () => { regenOutreach(); rememberContact(); }));
  $('#orEmail').addEventListener('change', rememberContact);
  $('#orGmail').addEventListener('click', () => openTab(gmailComposeUrl({ to: $('#orEmail').value.trim(), subject: $('#orSubject').value, body: $('#orBody').value })));
  $('#orMailto').addEventListener('click', () => openTab(mailtoUrl({ to: $('#orEmail').value.trim(), subject: $('#orSubject').value, body: $('#orBody').value })));
  $('#orCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(`${$('#orSubject').value}\n\n${$('#orBody').value}`); status('#orStatus', t('orCopied'), 'ok'); } catch (e) { status('#orStatus', t('errGeneric', { e: e.message }), 'err'); } });
  $('#orWa').addEventListener('click', () => openTab(whatsappUrl($('#orBody').value)));
  $('#orUseCover').addEventListener('click', async () => { await saveProfile({ ...state.profile, coverLetter: $('#orBody').value }, true); renderProfile(); status('#orStatus', t('orCoverSaved'), 'ok'); });
  $('#orAi').addEventListener('click', async () => {
    if (!aiReady()) { status('#orStatus', t('kwAiNeed'), 'err'); return; }
    status('#orStatus', t('orAiWorking'));
    $('#orAi').disabled = true;
    try {
      await ensureAiPermission();
      const out = await aiCoverLetter(state.settings.ai, state.profile, outreachJob(), $('#orLang').value);
      $('#orBody').value = out;
      status('#orStatus', '');
    } catch (e) { status('#orStatus', t('stAiFail', { e: e.message }), 'err'); }
    $('#orAi').disabled = false;
  });
  $('#orMyWa').addEventListener('change', (e) => saveSettings({ myWhatsapp: e.target.value.trim() }));
  $('#orSummary').addEventListener('click', () => openTab(whatsappUrl(dailySummaryText(state.tracker, { lang: getLang(), goal: Number(state.settings.dailyGoal) || 5 }), $('#orMyWa').value)));

  // settings
  $('#stLang').addEventListener('change', async (e) => { setLang(e.target.value); await saveSettings({ lang: e.target.value }); renderAll(); });
  $('#stTheme').addEventListener('change', async (e) => { await saveSettings({ theme: e.target.value }); applyTheme(); });
  $('#stGoal').addEventListener('change', async (e) => { await saveSettings({ dailyGoal: Math.max(1, Number(e.target.value) || 5) }); renderTracker(); });
  $('#stReminder').addEventListener('change', async (e) => { await saveSettings({ reminderDays: Math.max(0, Number(e.target.value) || 0) }); });
  $('#stOverwrite').addEventListener('change', async (e) => { await saveSettings({ overwrite: e.target.checked }); });
  $('#stAtsBtn').addEventListener('click', () => { chrome.permissions.request({ origins: ATS_ORIGINS }).then(() => renderSettings()).catch(() => {}); });
  ['#aiEnabled', '#aiBase', '#aiKey', '#aiModel'].forEach((s) => $(s).addEventListener('change', readAiForm));
  $('#aiTest').addEventListener('click', async () => {
    let pattern;
    try { pattern = originPattern($('#aiBase').value.trim()); } catch (e) { status('#aiStatus', t('stAiFail', { e: e.message }), 'err'); return; }
    const granted = await chrome.permissions.request({ origins: [pattern] }).catch(() => false);
    await readAiForm();
    if (!granted) { status('#aiStatus', t('stAiFail', { e: 'permission denied' }), 'err'); return; }
    status('#aiStatus', '…');
    try { await aiTest(state.settings.ai); status('#aiStatus', t('stAiOk'), 'ok'); } catch (e) { status('#aiStatus', t('stAiFail', { e: e.message }), 'err'); }
  });
  $('#stExport').addEventListener('click', async () => download(`fursa-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(await exportAll(), null, 2), 'application/json'));
  $('#stImport').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { await importAll(JSON.parse(await file.text())); status('#stStatus', t('stRestored'), 'ok'); setTimeout(() => location.reload(), 600); } catch (err) { status('#stStatus', t('errGeneric', { e: err.message }), 'err'); }
    e.target.value = '';
  });
  $('#stDelete').addEventListener('click', async () => {
    if (!confirm(t('stConfirmDelete'))) return;
    await clearAll();
    await chrome.alarms.clearAll();
    await chrome.alarms.create('fursa-followup-check', { periodInMinutes: 60 });
    status('#stStatus', t('stDeleted'), 'ok');
    setTimeout(() => location.reload(), 600);
  });

  // fill
  $('#fillBtn').addEventListener('click', doFill);
  $('#grantBtn').addEventListener('click', () => {
    if (!state.pendingOrigin) return;
    // Called directly from the click so Chrome shows its permission prompt.
    chrome.permissions.request({ origins: [state.pendingOrigin] }).then((ok) => { if (ok) { $('#grantBtn').hidden = true; doFill(); } }).catch((e) => status('#fillStatus', t('errGeneric', { e: e.message }), 'err'));
  });
  chrome.runtime.onMessage.addListener((msg) => { if (msg?.type === 'fill-result') showFillResult(msg.result, null); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.tracker && !document.hasFocus()) { state.tracker = changes.tracker.newValue || []; renderTracker(); }
  });
}

boot().catch((e) => { console.error('[Fursa] boot failed', e); document.body.prepend(h('p', { class: 'status err', text: `Fursa failed to start: ${e.message}` })); });
