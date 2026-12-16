// Fursa – service worker: side panel behaviour, keyboard shortcut autofill, follow-up reminders.
import { fillTab } from './js/fill.js';
import { t, detectLang } from './js/i18n.js';
import { getSettings, load, save } from './js/storage.js';
import { dueFollowUps } from './js/tracker.js';

const CHECK_ALARM = 'fursa-followup-check';

async function lang() {
  const s = await getSettings();
  return s.lang || detectLang(self.navigator?.language);
}

chrome.runtime.onInstalled.addListener(async (details) => {
  try { await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }); } catch (_) { /* older Chrome */ }
  chrome.alarms.create(CHECK_ALARM, { periodInMinutes: 60, delayInMinutes: 1 });
  if (details.reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.get(CHECK_ALARM, (a) => { if (!a) chrome.alarms.create(CHECK_ALARM, { periodInMinutes: 60, delayInMinutes: 1 }); });
});

// Keyboard shortcut (Alt+Shift+F): grants activeTab for the current tab, then fills it. Never submits.
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'fill-form') return;
  const l = await lang();
  const { profile } = await load(['profile']);
  const s = await getSettings();
  const target = tab && tab.id ? tab : (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
  const res = await fillTab(target, profile || {}, {
    lang: l, overwrite: s.overwrite, toast: t('toastFilled', {}, l), toastNone: t('fillNone', {}, l), toastBlocked: t('fillBlocked', {}, l),
  });
  if (!res.ok && (res.noAccess || res.error)) {
    chrome.notifications.create(`fursa-fill-${Date.now()}`, { type: 'basic', iconUrl: 'icons/icon128.png', title: 'Fursa', message: res.error === 'no-tab' ? t('fillNoTab', {}, l) : t('fillNoAccess', {}, l) });
  }
  chrome.runtime.sendMessage({ type: 'fill-result', result: res }).catch(() => {});
});

async function checkFollowUps() {
  const { tracker = [] } = await load(['tracker']);
  const due = dueFollowUps(tracker).filter((j) => !j.notifiedAt);
  if (!due.length) return;
  const l = await lang();
  for (const j of due.slice(0, 3)) {
    chrome.notifications.create(`fursa-follow-${j.id}`, {
      type: 'basic', iconUrl: 'icons/icon128.png', priority: 1,
      title: t('notifTitle', {}, l), message: t('notifBody', { role: j.title, company: j.company || '' }, l),
    });
  }
  const ids = new Set(due.map((j) => j.id));
  const now = new Date().toISOString();
  await save({ tracker: tracker.map((j) => (ids.has(j.id) ? { ...j, notifiedAt: now } : j)) });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === CHECK_ALARM || alarm.name.startsWith('fursa-follow-')) checkFollowUps();
});

chrome.notifications.onClicked.addListener(async (id) => {
  if (!id.startsWith('fursa-follow-')) return;
  const jobId = id.replace('fursa-follow-', '');
  const { tracker = [] } = await load(['tracker']);
  const job = tracker.find((j) => j.id === jobId);
  if (job && job.url) chrome.tabs.create({ url: job.url });
  chrome.notifications.clear(id);
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'schedule-followup' && msg.id && msg.when) {
    const when = new Date(msg.when).getTime();
    if (when > Date.now()) chrome.alarms.create(`fursa-follow-${msg.id}`, { when });
    sendResponse({ ok: true });
  } else if (msg && msg.type === 'check-followups') {
    checkFollowUps().then(() => sendResponse({ ok: true }));
    return true;
  }
  return false;
});
