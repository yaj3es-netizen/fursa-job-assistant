// Fursa – chrome.storage.local wrapper. All user data lives here, on the user's device.

export const DEFAULT_SETTINGS = {
  lang: '', // '' = follow browser language
  theme: 'system',
  dailyGoal: 5,
  reminderDays: 7,
  overwrite: false,
  ai: { enabled: false, baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini' },
  myWhatsapp: '',
};

export const KEYS = ['profile', 'keywords', 'locations', 'tracker', 'settings', 'customBoards', 'removedBoards', 'jobsCache', 'onboardingDone', 'templates'];

const area = () => (globalThis.chrome && chrome.storage && chrome.storage.local) || null;

export async function load(keys = KEYS) {
  const a = area();
  if (!a) return {};
  return a.get(keys);
}

export async function save(obj) {
  const a = area();
  if (!a) return;
  await a.set(obj);
}

export async function getSettings() {
  const { settings } = await load(['settings']);
  return { ...DEFAULT_SETTINGS, ...(settings || {}), ai: { ...DEFAULT_SETTINGS.ai, ...((settings || {}).ai || {}) } };
}

export async function clearAll() {
  const a = area();
  if (a) await a.clear();
}

/** Full backup (API key excluded unless includeSecrets). */
export async function exportAll({ includeSecrets = false } = {}) {
  const data = await load(KEYS);
  delete data.jobsCache;
  if (data.settings?.ai && !includeSecrets) data.settings = { ...data.settings, ai: { ...data.settings.ai, apiKey: '' } };
  return { app: 'fursa', version: 1, exportedAt: new Date().toISOString(), data };
}

export async function importAll(backup) {
  if (!backup || backup.app !== 'fursa' || typeof backup.data !== 'object') throw new Error('Not a Fursa backup file');
  const clean = {};
  for (const k of KEYS) if (k in backup.data && k !== 'jobsCache') clean[k] = backup.data[k];
  await save(clean);
  return Object.keys(clean).length;
}
