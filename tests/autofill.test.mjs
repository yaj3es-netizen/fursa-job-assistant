// Autofill integration test: runs content/autofill.js inside Chromium against local ATS-like fixtures.
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, '../extension/content/autofill.js');
const textmatch = path.join(here, '../extension/content/textmatch.js');
const fx = (f) => 'file://' + path.join(here, 'fixtures', f);

export const PROFILE = {
  name: 'Sara Al-Qahtani', firstName: 'Sara', lastName: 'Al-Qahtani', email: 'sara.qahtani@example.com', phone: '+966551234567',
  city: 'Riyadh', country: 'Saudi Arabia', nationality: 'Saudi', idType: 'National ID', expectedSalary: 9000, noticePeriod: 'Immediately',
  gpa: '4.6/5.0', graduationYear: '2023', relocate: 'yes', university: 'King Saud University', degree: 'BSc Computer Science',
  links: { linkedin: 'https://linkedin.com/in/sara-qahtani', github: 'https://github.com/saraq', portfolio: 'https://saraq.dev' },
  coverLetter: 'Dear Hiring Team, I am excited to apply.',
};

export async function runAutofillTests() {
  const results = [];
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext();
  const check = (name, cond, detail = '') => { results.push({ name, ok: !!cond, detail }); };
  async function fillOn(file, extra = {}) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(fx(file));
    await page.addScriptTag({ path: textmatch });
    await page.addScriptTag({ path: script });
    const res = await page.evaluate(([p, o]) => window.__fursaAutofill(p, o), [PROFILE, { lang: 'en', ...extra }]);
    await page.waitForTimeout(150);
    return { page, res, errors };
  }
  // Greenhouse
  {
    const { page, res, errors } = await fillOn('greenhouse.html');
    const v = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('input[type=text],textarea')].map((e) => [e.id, e.value])));
    check('greenhouse: platform detected', res.platform === 'greenhouse', res.platform);
    check('greenhouse: first/last/email/phone', v.first_name === 'Sara' && v.last_name === 'Al-Qahtani' && v.email === PROFILE.email && v.phone === PROFILE.phone, JSON.stringify(v));
    check('greenhouse: city, linkedin, website, salary', v['candidate-location'] === 'Riyadh' && v.q1 === PROFILE.links.linkedin && v.q2 === PROFILE.links.portfolio && v.q3 === '9000', JSON.stringify(v));
    check('greenhouse: cover letter', v.cover_letter_text.startsWith('Dear Hiring'), v.cover_letter_text);
    check('greenhouse: not submitted', !(await page.evaluate(() => window.__submitted)));
    check('greenhouse: toast shown', await page.evaluate(() => !!document.getElementById('fursa-toast-host')));
    check('greenhouse: highlighted', (await page.evaluate(() => document.querySelectorAll('[data-fursa-filled]').length)) === res.filled, String(res.filled));
    check('greenhouse: no page errors', errors.length === 0, errors.join('; '));
    // idempotent: running again does not overwrite user edits
    await page.fill('#first_name', 'Edited');
    await page.evaluate((p) => window.__fursaAutofill(p, { silent: true }), PROFILE);
    check('greenhouse: keeps user edits on re-run', (await page.inputValue('#first_name')) === 'Edited');
    await page.close();
  }
  // Lever
  {
    const { page, res, errors } = await fillOn('lever.html');
    const v = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('input,textarea')].map((e) => [e.name, e.value])));
    check('lever: platform detected', res.platform === 'lever', res.platform);
    check('lever: name/email/phone/location', v.name === 'Sara Al-Qahtani' && v.email === PROFILE.email && v.phone === PROFILE.phone && v.location === 'Riyadh', JSON.stringify(v));
    check('lever: urls', v['urls[LinkedIn]'] === PROFILE.links.linkedin && v['urls[GitHub]'] === PROFILE.links.github && v['urls[Portfolio]'] === PROFILE.links.portfolio, JSON.stringify(v));
    check('lever: comments + org untouched', v.comments.startsWith('Dear') && v.org === '', JSON.stringify(v));
    check('lever: not submitted / no errors', !(await page.evaluate(() => window.__submitted)) && !errors.length, errors.join(';'));
    await page.close();
  }
  // Workday (React-like controlled inputs)
  {
    const { page, res, errors } = await fillOn('workday.html');
    await page.waitForTimeout(200); // let the fake React re-render from state
    const st = await page.evaluate(() => ({ ...window.state }));
    const dom = await page.evaluate(() => [...document.querySelectorAll('input')].map((e) => e.value));
    check('workday: platform detected', res.platform === 'workday', res.platform);
    check('workday: controlled state updated via events', st.first === 'Sara' && st.last === 'Al-Qahtani' && st.email === PROFILE.email && st.phone === PROFILE.phone && st.city === 'Riyadh', JSON.stringify(st));
    check('workday: values survive re-render', dom[0] === 'Sara' && dom[4] === 'Riyadh', JSON.stringify(dom));
    check('workday: country select chosen', st.country === 'Saudi Arabia', st.country);
    check('workday: not submitted / no errors', !(await page.evaluate(() => window.__submitted)) && !errors.length, errors.join(';'));
    await page.close();
  }
  // SmartRecruiters (shadow DOM)
  {
    const { page, res, errors } = await fillOn('smartrecruiters.html');
    const v = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('spl-form-field')].map((h) => [h.id, h.shadowRoot.querySelector('input').value])));
    check('smartrecruiters: platform detected', res.platform === 'smartrecruiters', res.platform);
    check('smartrecruiters: shadow DOM fields', v['sr-first'] === 'Sara' && v['sr-last'] === 'Al-Qahtani' && v['sr-email'] === PROFILE.email && v['sr-confirm'] === PROFILE.email && v['sr-phone'] === PROFILE.phone && v['sr-loc'] === 'Riyadh' && v['sr-li'] === PROFILE.links.linkedin, JSON.stringify(v));
    check('smartrecruiters: no errors', !errors.length, errors.join(';'));
    await page.close();
  }
  // Arabic generic form
  {
    const { page, res, errors } = await fillOn('arabic-form.html', { lang: 'ar', toast: 'تم ملء {n} حقول – راجعها ثم أرسل الطلب.' });
    const v = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('input,textarea,select')].map((e) => [e.id, e.value])));
    check('arabic: platform generic', res.platform === 'generic', res.platform);
    check('arabic: name/email/phone/city', v.a1 === 'Sara Al-Qahtani' && v.a2 === PROFILE.email && v.a3 === PROFILE.phone && v.a4 === 'Riyadh', JSON.stringify(v));
    check('arabic: nationality/salary/notice/gpa/year', v.a5 === 'Saudi' && v.a6 === '9000' && v.a7 === 'Immediately' && v.a8 === '4.6/5.0' && v.a9 === '2023', JSON.stringify(v));
    check('arabic: relocate select = نعم', v.a10 === '1', v.a10);
    check('arabic: cover letter', v.a11.startsWith('Dear'), v.a11);
    check('arabic: unrelated field untouched', v.a12 === '', v.a12);
    const toast = await page.evaluate(() => document.getElementById('fursa-toast-host')?.shadowRoot.textContent || '');
    check('arabic: Arabic toast with count', toast.includes(`تم ملء ${res.filled}`), toast);
    check('arabic: no errors / not submitted', !errors.length && !(await page.evaluate(() => window.__submitted)), errors.join(';'));
    await page.close();
  }
  // Blocked job board host (simulated via route on a linkedin.com URL)
  {
    const page = await ctx.newPage();
    await page.route('https://www.linkedin.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<form><label for=e>Email</label><input id=e></form>' }));
    await page.goto('https://www.linkedin.com/jobs/view/1');
    await page.addScriptTag({ path: textmatch });
    await page.addScriptTag({ path: script });
    const res = await page.evaluate((p) => window.__fursaAutofill(p, {}), PROFILE);
    const val = await page.inputValue('#e');
    check('blocked: refuses on linkedin.com', res.blocked === true && val === '', JSON.stringify(res));
    await page.close();
  }
  await browser.close();
  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runAutofillTests();
  for (const x of r) console.log(`${x.ok ? 'PASS' : 'FAIL'}  ${x.name}${x.ok ? '' : '  -> ' + x.detail}`);
  const failed = r.filter((x) => !x.ok).length;
  console.log(`\n${r.length - failed}/${r.length} autofill checks passed`);
  process.exit(failed ? 1 : 0);
}
