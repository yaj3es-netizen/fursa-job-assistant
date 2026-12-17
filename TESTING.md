# Fursa v1.1.0 – Test report

**Result: all green on the release artifact.** Six full passes (passes 1–6), each run against the **unzipped `dist/fursa-1.1.0.zip`** (SHA-256 `bd2c7c111ccd0608cab59ad4a4543c30e60aa1c1f47a1fcf3f9cd82fcde3942e`, 42 files, 0.81 MB; the zip is reproducible: passes 3–6 produced the identical hash).

**Per pass: unit + browser-fixture tests 127/127 · E2E v1.0 flows 64/64 · E2E v1.1 flows 50/50 = 241 checks · 0 unexpected console errors.**

## Environment
- Linux aarch64 sandbox, Node v22.23.5, **Playwright 1.x Chromium (arm64)** in the new headless mode with the extension loaded via `--load-extension` (Puppeteer's Chrome for Testing has no linux-arm64 build). Chromium system libraries were re-installed for this run (`playwright install-deps`).
- The E2E copy of the extension gets `http://127.0.0.1/*` and the two mocked AI hosts as host permissions to stand in for the user's runtime grants (automation cannot click Chrome permission prompts). Job APIs use recorded responses (`tests/fixtures/api/`); AI providers are mocked with Playwright routing (Gemini returns HTTP 429, Groq answers). No real API key is used anywhere.

## How to run
```bash
npm ci && npx playwright install chromium
npm run test:unit        # tests/run-unit.mjs → v1.0 unit checks + tests/unit-v11.mjs + tests/autofill.test.mjs (browser fixtures)
npm run test:e2e         # tests/e2e.mjs: v1.0 flows in the real extension (through the new wizard → advanced mode)
npm run test:e2e11       # tests/e2e-v11.mjs: fresh Arabic browser profile, simple mode end to end
sh tools/test-pass.sh N  # build zip → all three suites on the unzipped zip → test-output/passes-v11.txt
```

## What v1.1 adds to the coverage
1. **Arabic normalisation + fuzzy matching** (`content/textmatch.js`): alef/hamza seats, ya/alef maqsura, ta marbuta, diacritics, tatweel, Arabic-Indic digits; similarity for EN↔EN, AR↔AR with diacritics, and AR↔EN through a bilingual concept map; strengths vs weaknesses must NOT match; option picking for yes/no, Arabic/English cities, degrees, nationality.
2. **Answer bank:** add / dedupe / edit / delete / usage counts / merge; refuses passwords, card numbers and ID/Iqama numbers; cross-language reuse.
3. **Free-AI rotation** with mocked `fetch` and a mocked Chrome Prompt API: 429 → fallback with Retry-After cooldown, cooling provider skipped then retried after the cooldown, daily caps reset at midnight, 5xx/timeout/empty/401 fallbacks with long auth cooldown, "all busy" and "none set up" errors, Chrome AI used on-device when available and skipped when unavailable, missing, or for Arabic (Prompt API languages: en/ja/es/de/fr), preset request shape (Groq `reasoning_effort`, OpenRouter title header), prompt-size limits, v1.0 settings migration, and a scan proving **no API keys are embedded**.
4. **Apply kit** (EN/AR, saved answers beat templates, 5-day reminder, dedupe) and **daily nudge** (only new, relevant, non-senior jobs; seen-list; 10:00 schedule).
5. **Browser fixtures** (`tests/fixtures/`): **Google Forms clone** (Arabic + English questions, ARIA radios/checkboxes/listbox, date/time, consent box), **Microsoft Forms clone** (radio, checkbox, combobox dropdown, date, text), **custom widgets** (open shadow DOM, contenteditable `role=textbox`, editable ARIA combobox with suggestions, `role=switch`, same-origin iframe, Arabic labels), and a **multi-step SPA wizard** that renders new fields after Next (React-like state, Workday-style `aria-haspopup=listbox` dropdown) to verify **auto-fill each step**, answer capture (auto and ask-first), private-data refusal, AI draft placement, and that Fursa never clicks Next/Submit.
6. **E2E v1.1 (real extension, Arabic browser):** Arabic UI by default, wizard (CV upload → details → job types → done), simple home, find jobs, apply kit (tracker + 5-day alarm + Gmail draft + "I applied"), Answers tab CRUD and consent setting, free-AI settings with **Gemini 429 → Groq fallback**, cooldown shown, AI translate + summary rewrite drafts, **AI drafts placed into a real page**, **auto-step** (SPA watcher, background re-fill after a full navigation, off = untouched, closed tab = cleared), capture from a page into the bank, daily nudge (count, no repeats, opt-out), English simple mode, persistence after reload, no missing translations, zero unexpected console errors (the only tolerated line is Chrome's log of the deliberate mocked 429).

## Screenshot review
`tests/e2e-v11.mjs` captures simple mode in Arabic and English (`store/screenshots/raw/v11-*.png`; composed into `store/screenshots/store-6.png` and `store-7.png`). Reviewed: wizard steps 1–4, Arabic home, Arabic job list, Arabic apply kit, Answers tab, Free-AI settings, English home/jobs/kit. Fixes made from the review: a stale Arabic status line survived a language switch on the home screen (all status lines now clear on re-render); provider errors were shown as raw HTTP text (now plain words such as "busy or free limit reached").

## Pass history (v1.1.0)
```
pass 1 08:18:01Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 17.0 s | E2E-v11: 48/48 checks passed in 10.9 s
pass 2 08:20:03Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 17.1 s | E2E-v11: 50/50 checks passed in 10.8 s
pass 3 08:20:48Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 16.7 s | E2E-v11: 50/50 checks passed in 11.0 s
pass 4 08:21:34Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 17.3 s | E2E-v11: 50/50 checks passed in 11.1 s
pass 5 08:22:29Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 19.9 s | E2E-v11: 50/50 checks passed in 12.4 s
pass 5 08:23:19Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 17.2 s | E2E-v11: 50/50 checks passed in 11.2 s
pass 6 08:24:05Z v1.1.0 build=ok | UNIT: 127/127 passed | E2E: 64/64 checks passed in 17.2 s | E2E-v11: 50/50 checks passed in 11.0 s
```
- Pass 1 ran before the translate/summary buttons were added (E2E-v11 had 48 checks); passes 2–6 are the final code. An earlier attempt at passes 5–6 accidentally ran in parallel and shared the unzip folder; those results were discarded and both passes were re-run sequentially.
- **Iteration before pass 1** (development runs): fuzzy-matching tuning (Arabic "نقاط" filler made strengths/weaknesses look alike; "expect" missing from the concept map), date questions now fall back to the answer bank when the profile value is not a date, "tell us about" narrowed so a project question is not given the cover letter, AI-draft detection limited to long/open questions, controls inside same-origin iframes handled with tag checks instead of `instanceof` (other JS realm), captured question text uses the visible label only, kit "Back" returns to the job list.

## Not automatable here (manual checks recommended)
- **Real Google Forms / Microsoft Forms pages:** tested against faithful local clones of their DOM (role=listitem/heading, ARIA radio/checkbox/listbox; data-automation-id question items). Both products change their markup without notice; a quick manual check on a live form is recommended before store upload.
- **Chrome built-in AI on real hardware:** the Prompt API is mocked in unit tests; headless Chromium reports it as not available, which the UI shows correctly. Needs Chrome 138+ on a capable desktop.
- **Real provider keys:** rotation is verified with mocked HTTP responses. Model names and free tiers were verified on the providers' pages on 2026-12-17 (see README).
- **Chrome permission prompts, the toolbar activeTab grant and Alt+Shift+F** cannot be clicked/pressed by automation (same as v1.0).
- **Daily nudge timing:** the alarm (first run at the next 10:00 local, then every 24 h) is created and verified; the notification path is exercised by message, not by waiting a day.

## Unit tests (v1.1 additions, 19)
| | Check |
|---|---|
| ✅ | textmatch: Arabic normalisation (alef/ya/ta marbuta/hamza seats, diacritics, tatweel, digits) |
| ✅ | textmatch: fuzzy question similarity (EN, AR with diacritics, AR↔EN, unrelated) |
| ✅ | textmatch: bestMatch threshold + pickOption (yes/no, AR/EN cities, degrees, nationality) |
| ✅ | answers: add, dedupe near-identical questions, edit, remove, mark used, merge |
| ✅ | answers: refuses private data (passwords, card numbers, ID/Iqama numbers) |
| ✅ | answers: reuse across languages via fuzzy matching; common questions in both languages |
| ✅ | ai: enabledProviders uses presets (base URL/model), skips disabled or key-less, Chrome AI first |
| ✅ | ai: 429 → automatic fallback to the next provider, cooldown from Retry-After, daily counters |
| ✅ | ai: daily cap per provider, reset on a new day |
| ✅ | ai: 5xx, timeouts, empty answers and auth errors fall back; auth gets a long cooldown |
| ✅ | ai: all providers busy → clear error listing what was tried; none set up → "none" |
| ✅ | ai: Chrome built-in AI — used on-device when available, skipped when unavailable/missing or for Arabic |
| ✅ | ai: tasks keep prompts short and outputs small; v1.0 settings migrate to the provider list |
| ✅ | ai: OpenRouter preset sends an app title header; chat() rejects non-https and maps errors |
| ✅ | kit: cover letter + 6 screening answers + follow-up email, in English and Arabic, honest (profile only) |
| ✅ | kit: the user’s saved answers win over templates (cross-language) |
| ✅ | kit: tracker entry with a 5-day follow-up reminder; re-running reuses the entry |
| ✅ | nudge: only NEW, relevant, non-senior matches are counted; seen list capped; 10:00 schedule |
| ✅ | security: no API keys embedded anywhere in the extension |

## Browser fixture tests (v1.1 additions, 41)
| | Check |
|---|---|
| ✅ | gforms: platform detected |
| ✅ | gforms: Arabic + English text questions (name/email/phone) |
| ✅ | gforms: ARIA listbox dropdown → الرياض (Riyadh in Arabic) |
| ✅ | gforms: ARIA radio from profile (relocate → نعم) |
| ✅ | gforms: ARIA radio from answer bank (licence → Yes) |
| ✅ | gforms: ARIA checkboxes from answer bank (Excel + Power BI only) |
| ✅ | gforms: date + time fields from answer bank |
| ✅ | gforms: open question gets cover letter; unrelated question untouched |
| ✅ | gforms: consent checkbox NEVER ticked |
| ✅ | gforms: never clicks Next/Submit |
| ✅ | gforms: answers used are reported |
| ✅ | gforms: no page errors |
| ✅ | gforms: re-run keeps the user’s own radio choice |
| ✅ | msforms: platform detected |
| ✅ | msforms: text questions by title (first/last/mobile) |
| ✅ | msforms: choice (radio) → Bachelor from “BSc Computer Science” |
| ✅ | msforms: multi choice (checkbox) from answer bank → Arabic + English |
| ✅ | msforms: dropdown (combobox → listbox) → Saudi |
| ✅ | msforms: years of experience from answer bank |
| ✅ | msforms: no invented graduation date; open project question left for the user/AI |
| ✅ | msforms: not submitted / no errors |
| ✅ | widgets: open shadow DOM inputs (Arabic labels) |
| ✅ | widgets: contenteditable (role=textbox) from answer bank |
| ✅ | widgets: editable ARIA combobox picks suggestion الرياض |
| ✅ | widgets: role=switch turned on from answer bank (licence) |
| ✅ | widgets: same-origin iframe fields (phone + experience) |
| ✅ | widgets: not submitted / no errors |
| ✅ | wizard: step 1 filled (React-like state via events) |
| ✅ | wizard: step 2 auto-filled after Next (city, Workday-style dropdown, salary) |
| ✅ | wizard: step 3 auto-filled (cover letter + answer bank) |
| ✅ | wizard: step toast shown in the page |
| ✅ | wizard: Fursa never pressed Next/Submit itself (step 3 reached only by test clicks; not submitted) |
| ✅ | capture: the user’s own answer to a new question is offered to the answer bank |
| ✅ | capture: ID numbers are never captured |
| ✅ | watch: can be turned off |
| ✅ | wizard: no page errors |
| ✅ | capture (ask): page shows “Save this answer?” prompt first |
| ✅ | capture (ask): saved only after the user clicks Save |
| ✅ | AI drafts: open questions detected (not profile fields) |
| ✅ | AI drafts: placed in the field and highlighted as a draft for review |
| ✅ | blocked: step watcher refuses on linkedin.com |

## E2E v1.1 (50)
| | Check |
|---|---|
| ✅ | Arabic browser → Arabic UI + RTL by default |
| ✅ | wizard: tabs and fill bar hidden (no jargon on first run) |
| ✅ | wizard step 2: upload CV |
| ✅ | wizard step 3: name/phone/email/city pre-filled from the Arabic CV |
| ✅ | wizard: name required (friendly message) |
| ✅ | wizard step 4: big job-type buttons, CV family pre-selected (accountant) |
| ✅ | wizard done: keywords from chosen job types (AR + EN, active) |
| ✅ | wizard done: profile saved (city corrected to الرياض) + onboarding finished |
| ✅ | “ابحث عن وظائف”: matching jobs listed with big buttons |
| ✅ | simple home: 3 huge buttons in Arabic |
| ✅ | simple home: greeting uses first name |
| ✅ | apply kit: Arabic cover letter + 6 screening answers + follow-up email |
| ✅ | apply kit: tracker entry + 5-day follow-up reminder (alarm scheduled) |
| ✅ | apply kit: follow-up alarm + daily nudge alarm exist |
| ✅ | apply kit: Gmail compose draft (not sent) |
| ✅ | apply kit: “قدّمت ✓” marks applied and keeps the 5-day reminder |
| ✅ | apply kit: answer saved to the answer bank |
| ✅ | kit “back” returns to the job list |
| ✅ | “تابع طلباتي”: application listed with status |
| ✅ | Answers tab: common questions offered in Arabic |
| ✅ | Answers tab: add answer |
| ✅ | Answers tab: private data refused |
| ✅ | Answers tab: edit in place |
| ✅ | Answers tab: delete |
| ✅ | Answers tab: capture consent setting saved |
| ✅ | Free AI: Chrome built-in AI feature-detected (status shown, no crash) |
| ✅ | Free AI: provider cards with “get a free key” links (Gemini, Groq, OpenRouter, Cerebras, Mistral, custom) |
| ✅ | Free AI: AI buttons disabled while no provider is set up |
| ✅ | Free AI: keys saved locally for enabled providers |
| ✅ | Free AI: Gemini 429 → automatic fallback to Groq |
| ✅ | Free AI: daily counters + cooldown recorded (Gemini resting ~120 s) |
| ✅ | Free AI: cooldown shown on the Gemini card |
| ✅ | Free AI: AI buttons enabled once a provider is set |
| ✅ | Free AI: translate cover letter AR → EN (draft, highlighted, saved) |
| ✅ | Free AI: rewrite CV summary (draft) |
| ✅ | AI drafts: open question drafted via rotation (Gemini cooling → Groq), highlighted for review |
| ✅ | auto-step ON: step 1 filled immediately |
| ✅ | auto-step state kept per tab (session) |
| ✅ | auto-step: new fields after “Next” filled automatically (SPA); salary reused from the Arabic answer saved in the kit |
| ✅ | answer capture: typed answer saved to the bank from the page (consent: auto) |
| ✅ | auto-step: next page after a full navigation filled by the background (e.g. Google Forms “Next”) |
| ✅ | auto-step: never submits |
| ✅ | auto-step OFF: next page is not touched |
| ✅ | auto-step: tab closed → state cleared |
| ✅ | daily nudge: “N new jobs match you” computed in the service worker; same jobs never nudge twice |
| ✅ | daily nudge: opt-out setting respected |
| ✅ | back to simple mode from advanced |
| ✅ | simple mode persists after reopening the panel |
| ✅ | no missing translation keys |
| ✅ | ZERO unexpected console errors across extension pages, fixture pages and the service worker (1 expected 429 log from the mocked rate limit) |

## Carried over from v1.0 (still passing): unit + fixture (67)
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

## E2E v1.0 flows (64)
| | Check |
|---|---|
| ✅ | job APIs mode: recorded fixtures |
| ✅ | service worker running |
| ✅ | onboarding page opened on install |
| ✅ | first-run wizard visible (simple, step 1) |
| ✅ | Arabic: html dir=rtl |
| ✅ | Arabic: wizard title translated |
| ✅ | English: html dir=ltr |
| ✅ | wizard skipped → simple home with 3 big buttons |
| ✅ | advanced mode → profile tab shown |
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
