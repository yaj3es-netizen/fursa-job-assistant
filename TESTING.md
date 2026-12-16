# Fursa v1.0.0 – Test report

**Result: all green on the release artifact.** Final pass (pass 6), run against the **unzipped `dist/fursa-1.0.0.zip`** (SHA-256 `72aaf9312122470e19e85d7d3d32060bcd4421f47a2a2ee2a5aa19567955e67f`):
**Unit + autofill: 67/67 passed · E2E (extension loaded in Chromium): 63/63 passed · 0 unexpected console errors · zip validated (38 files, 0.77 MB).**

## Environment
- Linux aarch64 sandbox, Node v22.23.5.
- **Browser:** Puppeteer's Chrome for Testing has no linux-arm64 build (its binary failed to execute), so tests use **Playwright 1.x Chromium 160 (arm64)**, with the extension loaded via `--disable-extensions-except` / `--load-extension` in the new headless mode. The side panel page is opened directly at `chrome-extension://<id>/sidepanel.html`.
- An authenticated egress proxy is passed to Chromium from the environment (credentials never printed).

## How to run
```bash
npm ci && npx playwright install chromium
npm run test:unit                 # tests/run-unit.mjs (includes tests/autofill.test.mjs)
npm run test:e2e                  # tests/e2e.mjs (recorded job-API responses)
E2E_LIVE=1 npm run test:e2e       # same, against the real public job APIs
FURSA_EXT=/path/to/unzipped npm run test:e2e   # test a built zip
sh tools/test-pass.sh <n>         # full pass: build zip → unit → E2E on the unzipped zip
node tools/verify-boards.mjs      # live check of the 40 starter company boards
```

## What is covered
1. **CV parser** on 8 inputs: English and Arabic CVs × TXT, PDF (Chromium-printed, including a visually ordered Arabic glyph PDF), DOCX via mammoth, and DOCX via the built-in fallback reader. Checks name, email, phone (normalised to +966), city, nationality, GPA, graduation year, degree, skills, education, experience, titles and links. Also edge cases (phone formats, Arabic-Indic digits, GPA variants, presentation forms, empty input).
2. **Keyword expansion:** dictionary integrity (73 families, each with EN + AR titles and skills), CV → family scoring, EN↔AR synonyms, fresh-graduate terms, AI response parsing.
3. **URL builders** for LinkedIn, Indeed (per-country subdomain), Bayt (EN slug / AR query), GulfTalent, Naukrigulf, Google Jobs and Jadarat; remote and country variants; blocked-host list; Gmail compose, mailto and wa.me links.
4. **Match scoring and filtering:** title/skills/location weights, senior penalty, Saudi-wide/city/remote location logic, dedupe.
5. **Tracker:** URL-normalised duplicate protection, status flow, 7-day follow-up, due list, CSV export (BOM, quoting, Arabic, formula-injection guard), CSV/JSON import merge.
6. **Outreach:** 4 templates × 2 languages with every variable filled; daily summary and share text.
7. **AI client** with a mocked fetch (request shape, URL normalisation, https-only, error handling).
8. **Job providers** with mocked responses (Greenhouse, Lever, SmartRecruiters normalisers, board-input parser, per-country plan).
9. **Static checks:** manifest (MV3, required fields, exact permission list, no `<all_urls>`/`tabs`/static content scripts, CSP, icons have correct pixel sizes), every permission used in code, no `eval`/`new Function`/remote or inline scripts in Fursa sources, `node --check` on every JS file, i18n key parity EN/AR (including placeholders), `_locales` store length limits, pinned vendored versions + licenses.
10. **Autofill fixtures** (Chromium, `tests/fixtures/*.html`): Greenhouse, Lever, Workday (React-style controlled inputs that only accept values via events), SmartRecruiters (open shadow DOM web components), an Arabic RTL generic form, and an embedded iframe form (E2E). Asserts values, highlights, toast text (EN/AR), user edits kept on re-run, unrelated fields untouched, **form never submitted**, and **refusal on linkedin.com**.
11. **E2E in the real extension:** install → onboarding tab, first-run overlay, AR/EN switch (RTL), PDF/DOCX/TXT upload through pdf.js worker + mammoth under the extension CSP, GCC fields saved to `chrome.storage.local`, keywords (suggest, add Arabic, synonyms, toggle, locations), all 7 board links, live/recorded job fetch with scores, save to tracker, custom-board validation, tracker add/duplicate/status/alarm/CSV+JSON export/import, follow-up notification path in the service worker, outreach (template from tracker, Arabic RTL, Gmail/WhatsApp/daily summary URLs, mailto), settings (dark theme, goal, Arabic UI with no missing keys, backup export), autofill through `chrome.scripting` on 4 fixture pages + iframe, LinkedIn refusal, fill-button feedback, the help/onboarding/privacy pages, delete-all, and **zero console errors** across all extension pages and the service worker.

## Pass history
```
pass 1 21:28:31Z build=ok unit: UNIT: 67/67 passed
pass 1 21:28:57Z e2e (unzipped release zip): E2E: 61/61 checks passed in 22.3 s
pass 2 21:30:01Z build=ok unit: UNIT: 67/67 passed
pass 2 21:30:32Z e2e (unzipped release zip): E2E: 61/62 checks passed in 27.5 s
pass 2 21:31:32Z e2e (unzipped release zip): E2E: 63/63 checks passed in 16.7 s
pass 3 21:31:42Z build=ok unit: UNIT: 67/67 passed
pass 3 21:32:02Z e2e (unzipped release zip): E2E: 63/63 checks passed in 16.6 s
pass 4 21:32:25Z build=ok unit: UNIT: 67/67 passed
pass 4 21:32:38Z e2e (unzipped release zip): E2E: 63/63 checks passed in 17.5 s
pass 5 21:32:51Z build=ok unit: UNIT: 67/67 passed
pass 5 21:33:03Z e2e (unzipped release zip): E2E: 63/63 checks passed in 17.2 s
pass 6 21:34:01Z build=ok unit: UNIT: 67/67 passed
pass 6 21:34:14Z e2e (unzipped release zip): E2E: 63/63 checks passed in 17.1 s
```
- **Iteration before pass 1** (counted separately, while developing): 4 E2E runs and 3 unit runs exposed and fixed: tabs opened by the extension are not intercepted by Playwright routing (fixed: spy on `chrome.tabs.create`); the sandbox proxy needs auth (fixed: proxy passed from env); the Jadarat clipboard `await` blocked opening the tab in headless (fixed in product: copy is fire-and-forget); a burst of SmartRecruiters calls hit HTTP 429 (fixed in product: per-provider concurrency caps); the Arabic "للانتقال" relocate label was missed (regex fixed); the skill weight was too low for a perfect match; the networking subject lacked the role.
- **Pass 2:** the first E2E run failed only on console errors: Greenhouse returned **HTTP 403** to the sandbox IP after many test runs (CloudFront throttling of this environment, also seen with plain curl). Fixes: E2E now uses **recorded API responses** by default (`tests/fixtures/api/`, Lever/SmartRecruiters captured live and Greenhouse a sample in the real schema), with `E2E_LIVE=1` for live runs; product gained a 30-minute per-board cache. Re-run: 63/63. An iframe-embedded form test was added, and the product now fills all frames silently and shows one summary toast in the top frame.
- **Passes 3–6:** all green. Pass 6 (after capping Greenhouse/Lever concurrency at 3) is the release build.

## Live-network checks
- `tools/verify-boards.mjs`: **40/40 boards returned 200 with jobs** (24 Greenhouse, 6 Lever, 10 SmartRecruiters) during the final pass. The starter list was first verified with curl at the start of the build.
- **Live E2E** (`E2E_LIVE=1`): pass 1 ran fully live, 61/61, with ~40 boards fetched by the extension itself. A later live run fetched and scored jobs, but Greenhouse answered **406** to the throttled sandbox IP (plain `curl` got 406 too), so Chrome logged network errors. This is an environment rate limit, not a product defect. The extension counts unreachable boards and shows "N boards could not be reached".

## Not automatable here (manual checks recommended before store upload)
- **Keyboard shortcut (Alt+Shift+F)** and the **toolbar-click activeTab grant**: automation cannot press browser-level shortcuts or grant `activeTab`. The shortcut handler runs the same `fillTab()` code that E2E exercises, and the E2E copy of the extension gets `http://127.0.0.1/*` host permission only to stand in for the user's grant.
- **Chrome permission prompts** (optional host permissions, AI provider): prompts cannot be clicked in headless mode. The AI client is covered by mocked unit tests.
- **Visual review:** screenshots of every tab in EN/AR and light/dark were taken and reviewed (`store/screenshots/raw/`).

## Unit + autofill checks (final pass)
| | Check |
|---|---|
| ✅ | parser: EN txt CV → core fields |
| ✅ | parser: EN pdf CV → core fields |
| ✅ | parser: EN docx CV → core fields |
| ✅ | parser: EN docx-fallback CV → core fields |
| ✅ | parser: AR txt CV → core fields |
| ✅ | parser: AR pdf CV → core fields |
| ✅ | parser: AR docx CV → core fields |
| ✅ | parser: AR docx-fallback CV → core fields |
| ✅ | parser: phone formats (Saudi local/intl, UAE, Arabic-Indic digits) |
| ✅ | parser: GPA variants |
| ✅ | parser: links, city, Arabic normalisation |
| ✅ | parser: empty / garbage input does not throw |
| ✅ | dictionary: ≥60 families, each with EN + AR titles and skills, unique ids |
| ✅ | keywords: EN CV expands to data/software titles in EN + AR |
| ✅ | keywords: Arabic accounting CV → accountant family, English synonyms |
| ✅ | keywords: synonyms / toEnglish / family lookup / fresh graduate |
| ✅ | keywords: AI response parser (JSON array, list, junk) |
| ✅ | urls: every board link for EN keyword + Riyadh |
| ✅ | urls: Arabic keyword, remote, Dubai, country-level |
| ✅ | urls: blocked hosts and compose/share links |
| ✅ | match: title + skills + location scoring and ordering |
| ✅ | match: location filter (city, Saudi-wide, remote) and dedupe in filterAndRank |
| ✅ | tracker: duplicate protection by normalised URL |
| ✅ | tracker: status flow, follow-up scheduling, counts, due list |
| ✅ | CSV: export with BOM, quoting, Arabic, formula-injection guard; round-trip import |
| ✅ | outreach: 4 templates × EN/AR, all variables replaced |
| ✅ | ai: OpenAI-compatible request shape, URL handling, errors |
| ✅ | jobs: normalisers for Greenhouse, Lever, SmartRecruiters + board input parser + plan |
| ✅ | jobs: starter board list is well-formed (≥30, unique, known providers) |
| ✅ | i18n: EN and AR have identical key sets; placeholders preserved |
| ✅ | _locales: en + ar messages complete, store limits respected |
| ✅ | manifest: valid MV3, required fields, minimal permissions, all referenced files exist |
| ✅ | permissions are all actually used in code |
| ✅ | no remote code: no eval/new Function/remote scripts in Fursa sources; HTML loads only local scripts |
| ✅ | node --check passes for every JS/MJS file |
| ✅ | vendored libraries pinned with licenses |
| ✅ | greenhouse: platform detected |
| ✅ | greenhouse: first/last/email/phone |
| ✅ | greenhouse: city, linkedin, website, salary |
| ✅ | greenhouse: cover letter |
| ✅ | greenhouse: not submitted |
| ✅ | greenhouse: toast shown |
| ✅ | greenhouse: highlighted |
| ✅ | greenhouse: no page errors |
| ✅ | greenhouse: keeps user edits on re-run |
| ✅ | lever: platform detected |
| ✅ | lever: name/email/phone/location |
| ✅ | lever: urls |
| ✅ | lever: comments + org untouched |
| ✅ | lever: not submitted / no errors |
| ✅ | workday: platform detected |
| ✅ | workday: controlled state updated via events |
| ✅ | workday: values survive re-render |
| ✅ | workday: country select chosen |
| ✅ | workday: not submitted / no errors |
| ✅ | smartrecruiters: platform detected |
| ✅ | smartrecruiters: shadow DOM fields |
| ✅ | smartrecruiters: no errors |
| ✅ | arabic: platform generic |
| ✅ | arabic: name/email/phone/city |
| ✅ | arabic: nationality/salary/notice/gpa/year |
| ✅ | arabic: relocate select = نعم |
| ✅ | arabic: cover letter |
| ✅ | arabic: unrelated field untouched |
| ✅ | arabic: Arabic toast with count |
| ✅ | arabic: no errors / not submitted |
| ✅ | blocked: refuses on linkedin.com |

## E2E checks (final pass, unzipped release zip)
| | Check |
|---|---|
| ✅ | job APIs mode: recorded fixtures |
| ✅ | service worker running |
| ✅ | onboarding page opened on install |
| ✅ | first-run onboarding visible |
| ✅ | Arabic: html dir=rtl |
| ✅ | Arabic: onboarding title translated |
| ✅ | English: html dir=ltr |
| ✅ | onboarding dismissed, profile tab shown |
| ✅ | PDF CV parsed in extension (pdf.js worker, CSP self) |
| ✅ | PDF → name/email/phone/city |
| ✅ | PDF → GPA, LinkedIn, skills, university |
| ✅ | keywords auto-suggested after first CV |
| ✅ | Arabic DOCX → name/email/phone/city/GPA/nationality |
| ✅ | Arabic PDF parsed (status ok) |
| ✅ | TXT CV parsed |
| ✅ | profile saved to chrome.storage.local with GCC fields |
| ✅ | completeness meter updates |
| ✅ | keyword suggestions (EN + AR) |
| ✅ | manual Arabic keyword shows English synonyms |
| ✅ | keyword toggle on/off |
| ✅ | location chip toggles |
| ✅ | AI button disabled without key |
| ✅ | 7 job-board search buttons |
| ✅ | LinkedIn search URL |
| ✅ | Indeed SA URL |
| ✅ | Bayt / GulfTalent / Naukrigulf / Google / Jadarat URLs |
| ✅ | live jobs fetched, filtered and scored |
| ✅ | match score shown |
| ✅ | save job to tracker |
| ✅ | duplicate board rejected (figma is a starter board) |
| ✅ | invalid board rejected |
| ✅ | duplicate URL protection |
| ✅ | status → applied stamps appliedAt + 7-day follow-up |
| ✅ | daily goal counter |
| ✅ | follow-up alarm scheduled |
| ✅ | CSV export (BOM + header + rows) |
| ✅ | JSON export |
| ✅ | CSV import skips duplicates |
| ✅ | due follow-up triggers notification (notifiedAt stamped) |
| ✅ | Email from tracker opens Outreach with follow-up template |
| ✅ | template variables filled |
| ✅ | Arabic template + RTL textarea |
| ✅ | Gmail compose URL (not sent) |
| ✅ | WhatsApp share URL |
| ✅ | daily summary to own WhatsApp number |
| ✅ | mailto builder |
| ✅ | dark theme applied |
| ✅ | settings language → Arabic UI + RTL |
| ✅ | no missing translation keys in Arabic UI |
| ✅ | full backup export |
| ✅ | extension autofill via chrome.scripting: greenhouse.html |
| ✅ | greenhouse cover letter from default template |
| ✅ | extension autofill via chrome.scripting: lever.html |
| ✅ | extension autofill via chrome.scripting: workday.html |
| ✅ | extension autofill via chrome.scripting: arabic-form.html |
| ✅ | autofill inside iframe + single summary toast in top frame |
| ✅ | autofill refuses LinkedIn before injecting |
| ✅ | fill button gives feedback |
| ✅ | onboarding.html language toggle |
| ✅ | help.html language toggle |
| ✅ | privacy.html renders |
| ✅ | delete all data |
| ✅ | ZERO console errors across extension pages + service worker (1 expected network 404 from the invalid-board negative test) |
