// Fursa – inject the autofill script into the active tab on demand (side panel button or keyboard shortcut).
import { isBlockedUrl } from './urls.js';
import { defaultCoverLetter } from './outreach.js';

export const ATS_ORIGINS = ['https://*.greenhouse.io/*', 'https://jobs.lever.co/*', 'https://*.myworkdayjobs.com/*', 'https://*.smartrecruiters.com/*'];

export async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tab || null;
}

/** Profile as sent to the page (adds a default cover letter if none). */
export function profileForFill(profile, lang) {
  const p = { ...(profile || {}) };
  if (!p.coverLetter) p.coverLetter = defaultCoverLetter(p, lang);
  return p;
}

/**
 * Fill the given tab. Returns {ok, filled, blocked, noAccess, platform, error}.
 * Only runs when the user explicitly asks; never submits.
 */
export async function fillTab(tab, profile, { lang = 'en', overwrite = false, toast, toastNone, toastBlocked } = {}) {
  if (!tab || !tab.id) return { ok: false, error: 'no-tab' };
  if (tab.url && isBlockedUrl(tab.url) && /^https?:/.test(tab.url)) return { ok: false, blocked: true };
  if (tab.url && !/^https?:/.test(tab.url) && !/^file:/.test(tab.url)) return { ok: false, error: 'no-tab' };
  const target = { tabId: tab.id, allFrames: true };
  try {
    await chrome.scripting.executeScript({ target, files: ['content/autofill.js'] });
  } catch (e) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content/autofill.js'] });
      target.allFrames = false;
    } catch (e2) {
      return { ok: false, noAccess: true, error: e2.message };
    }
  }
  const p = profileForFill(profile, lang);
  let results = [];
  try {
    // Fill every accessible frame silently, then show ONE summary toast in the top frame (forms often live in iframes).
    results = await chrome.scripting.executeScript({
      target,
      func: (prof, opts) => (globalThis.__fursaAutofill ? globalThis.__fursaAutofill(prof, opts) : null),
      args: [p, { lang, overwrite, silent: true }],
    });
  } catch (e) {
    return { ok: false, noAccess: true, error: e.message };
  }
  const rs = results.map((r) => r.result).filter(Boolean);
  const blocked = rs.some((r) => r.blocked);
  const filled = rs.reduce((a, r) => a + (r.filled || 0), 0);
  const platform = (rs.find((r) => r.filled) || rs[0] || {}).platform || 'generic';
  const msg = blocked ? toastBlocked : filled ? (toast || '{n} fields filled – please review and submit.').replace('{n}', String(filled)) : toastNone;
  if (msg) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (m, l) => globalThis.__fursaToast && globalThis.__fursaToast(m, l), args: [msg, lang] });
    } catch (_) { /* toast is best-effort */ }
  }
  if (blocked) return { ok: false, blocked: true };
  return { ok: true, filled, platform, frames: rs.length };
}

export function originOf(url) {
  try { const u = new URL(url); return /^https?:$/.test(u.protocol) ? `${u.origin}/*` : null; } catch (_) { return null; }
}
