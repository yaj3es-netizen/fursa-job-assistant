// Captures side panel screenshots (EN + AR, light + dark) for visual QA and the store listing.
// Output: store/screenshots/raw/*.png  (then tools/compose_store_images.py builds 1280x800 store images)
import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const EXT = path.join(root, 'extension');
const out = path.join(root, 'store/screenshots/raw');
fs.mkdirSync(out, { recursive: true });
let proxy;
const pv = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
if (pv) { const u = new URL(pv); proxy = { server: `${u.protocol}//${u.host}`, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), bypass: '127.0.0.1,localhost' }; }
const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'fursa-shot-')), {
  channel: 'chromium', headless: true, proxy, viewport: { width: 400, height: 820 }, deviceScaleFactor: 2,
  args: ['--no-sandbox', `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent('serviceworker');
const id = new URL(sw.url()).host;
const P = await ctx.newPage();
const warnings = [];
P.on('console', (m) => { if (['error', 'warning'].includes(m.type())) warnings.push(`${m.type()}: ${m.text()}`); });
await P.goto(`chrome-extension://${id}/sidepanel.html`);
await P.waitForSelector('#onboarding:not([hidden])');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-0-onboarding.png') });
await P.click('[data-ob-lang="ar"]');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'ar-0-onboarding.png') });
await P.click('[data-ob-lang="en"]');
await P.click('#obSkip');
await P.evaluate(() => { chrome.tabs.create = async () => ({ id: -1 }); });
await P.setInputFiles('#cvFile', path.join(root, 'tests/fixtures/cv-en.docx'));
await P.waitForFunction(() => document.querySelector('#cvStatus').classList.contains('ok'), null, { timeout: 30000 });
await P.selectOption('#profileForm [name=idType]', 'Saudi National ID');
await P.selectOption('#profileForm [name=noticePeriod]', 'Immediately');
await P.fill('#profileForm [name=expectedSalary]', '9000');
await P.click('#profileForm button[type=submit]');
await P.evaluate(() => window.scrollTo(0, 0));
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-1-profile.png') });
await P.click('[data-tab="keywords"]');
await P.click('#locChips .chip >> text=Riyadh');
await P.fill('#kwInput', 'محاسب');
await P.click('#kwForm button');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-2-keywords.png') });
await P.click('[data-tab="jobs"]');
await P.click('#fetchJobs');
await P.waitForFunction(() => !document.querySelector('#fetchJobs').disabled && !/…/.test(document.querySelector('#jobsStatus').textContent), null, { timeout: 90000 });
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-3-jobs.png') });
await P.evaluate(() => document.querySelector('#jobsList').scrollIntoView());
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-3b-jobs-list.png') });
for (let i = 0; i < 3; i++) { const b = await P.$(`#jobsList .card >> nth=${i} >> button.primary`); if (b) await b.click(); }
await P.click('[data-tab="tracker"]');
const sel = await P.$$('#trList .card select');
if (sel[0]) await sel[0].selectOption('applied');
if (sel[1]) await P.$$('#trList .card select').then((s) => s[1] && s[1].selectOption('interview'));
await P.evaluate(() => window.scrollTo(0, 0));
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-4-tracker.png') });
await P.click('[data-tab="outreach"]');
await P.selectOption('#orJob', { index: 1 }).catch(() => {});
await P.dispatchEvent('#orJob', 'change');
await P.evaluate(() => window.scrollTo(0, 0));
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-5-outreach.png') });
await P.click('[data-tab="settings"]');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-6-settings.png') });
// Arabic
await P.selectOption('#stLang', 'ar');
for (const [i, tab] of [[1, 'profile'], [2, 'keywords'], [3, 'jobs'], [4, 'tracker'], [5, 'outreach'], [6, 'settings']]) {
  await P.click(`[data-tab="${tab}"]`);
  if (tab === 'outreach') { await P.selectOption('#orLang', 'ar'); await P.dispatchEvent('#orLang', 'change'); }
  await P.evaluate(() => window.scrollTo(0, 0));
  await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, `ar-${i}-${tab}.png`) });
}
// Dark
await P.selectOption('#stTheme', 'dark');
await P.click('[data-tab="jobs"]');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'ar-7-jobs-dark.png') });
await P.click('[data-tab="settings"]');
await P.selectOption('#stLang', 'en');
await P.click('[data-tab="tracker"]');
await P.waitForTimeout(300); await P.screenshot({ path: path.join(out, 'en-7-tracker-dark.png') });
await P.click('[data-tab="settings"]');
await P.selectOption('#stTheme', 'light');
// A filled application form (Greenhouse-like fixture) for the store image
const F = await ctx.newPage();
await F.setViewportSize({ width: 880, height: 820 });
await F.goto('file://' + path.join(root, 'tests/fixtures/greenhouse.html'));
await F.addStyleTag({ content: 'body{font:15px system-ui;margin:0;background:#f8fafc} form{max-width:640px;margin:24px auto;background:#fff;padding:24px 28px;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,.08);display:grid;gap:6px} input,textarea{padding:9px;border:1px solid #cbd5e1;border-radius:8px;font:inherit} textarea{min-height:90px} label{font-weight:600;font-size:13px;margin-top:6px} button{margin-top:12px;padding:10px;border-radius:8px;border:0;background:#24292f;color:#fff;font-weight:600}' });
await F.addScriptTag({ path: path.join(EXT, 'content/autofill.js') });
const profile = (await P.evaluate(() => chrome.storage.local.get('profile'))).profile;
profile.coverLetter = profile.coverLetter || 'Dear Hiring Team, ...';
await F.evaluate((p) => window.__fursaAutofill(p, { lang: 'en', toast: '{n} fields filled – please review and submit.' }), profile);
await F.screenshot({ path: path.join(out, 'form-filled.png') });
fs.writeFileSync(path.join(out, 'console.txt'), warnings.join('\n') || '(no warnings or errors)');
console.log('screenshots done; console warnings/errors:', warnings.length);
await ctx.close();
