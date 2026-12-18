> **Fursa is now part of Wazifati AI.** Get the latest version at https://github.com/yaj3es-netizen/wazifati-ai — your Fursa data carries over automatically.
>
> **فرصة أصبحت جزءاً من وظيفتي AI.** حمّل أحدث إصدار من https://github.com/yaj3es-netizen/wazifati-ai — بياناتك تنتقل تلقائياً.

# Fursa (فرصة): Job Search Assistant

**A bilingual (Arabic / English) Chrome extension for job seekers in Saudi Arabia and the Gulf, made dead simple.**
Upload your CV, tap one of three big buttons, and Fursa finds matching jobs, fills application forms (including Google Forms and Microsoft Forms) and keeps track of every application. **Your data stays in your browser, and you review and submit every application yourself.**

[⬇️ Download Fursa v1.1.0 (zip)](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.1.0.zip) · [Release notes](https://github.com/yaj3es-netizen/fursa-job-assistant/releases/tag/v1.1.0) · [Privacy policy](PRIVACY.md) · [Test report](TESTING.md) · [العربية](#بالعربية)

| Simple mode (Arabic) | Apply kit | Simple mode (English) |
|---|---|---|
| ![Simple mode in Arabic](store/screenshots/raw/v11-ar-simple-home.png) | ![Apply kit](store/screenshots/raw/v11-ar-kit.png) | ![Simple mode in English](store/screenshots/raw/v11-en-simple-home.png) |

## What's new in 1.1

- **Simple mode (on by default):** an Arabic-first 4-step wizard (upload CV → confirm name/phone/email/city → pick job types from big buttons → done), then a home screen with three huge buttons: **ابحث عن وظائف** (find jobs), **عبّئ هذه الصفحة** (fill this page), **تابع طلباتي** (my applications). Everything else lives behind **وضع متقدم** (advanced mode).
- **Universal form filling:** Google Forms, Microsoft Forms, and any site that uses custom widgets (ARIA radios, checkboxes, switches, listboxes and comboboxes, `contenteditable`, React/Angular/Vue inputs, open shadow DOM, same-origin iframes, Workday-style dropdowns). Questions are matched by their title in Arabic or English.
- **Auto-fill each step:** an optional switch for the current tab. When you press *Next* on a multi-page form, Fursa fills the new fields too. It never presses Next or Submit.
- **Smart answer bank (Answers tab):** Fursa remembers your own answers to new questions (it asks first, or saves automatically if you choose) and reuses them when a form asks something similar, even across languages (*"ما هو راتبك المتوقع؟"* ↔ *"Expected salary"*).
- **Free AI with automatic rotation (optional):** Chrome's built-in on-device AI, then your own free-tier keys (Google AI Studio, Groq, OpenRouter, Cerebras, Mistral, or any OpenAI-compatible endpoint). If one is busy or out of free quota, Fursa switches to the next automatically. No shared keys are bundled.
- **One-click Apply kit** per job: cover letter, answers to common screening questions, a follow-up email draft (Gmail) and a tracker entry with a **5-day follow-up reminder**.
- **Daily nudge:** one morning notification such as *"3 new jobs match you"* (opt-out in Settings).

## Features

| | |
|---|---|
| 📄 **CV → profile** | PDF, DOCX or TXT, parsed **locally** (pdf.js / mammoth.js): name, email, phone (normalised to +966), city, education, degree, graduation year, GPA, skills, experience, links, plus Gulf fields (nationality, ID/Iqama type, notice period, expected salary in SAR, relocation). |
| 🔑 **Keywords** | 73 graduate job families with Arabic and English titles (محاسب ↔ Accountant, محلل بيانات ↔ Data Analyst…), matched to your CV, with GCC cities. Optional AI ideas. |
| 💼 **Jobs** | One-click searches on LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf, Google Jobs and Jadarat (links only), and **live jobs** from 40 public company boards (Greenhouse, Lever, SmartRecruiters) with a match score. |
| ✦ **Autofill** | Greenhouse, Lever, Workday, SmartRecruiters, **Google Forms, Microsoft Forms** and generic forms in Arabic or English, including custom widgets, shadow DOM and iframes. Highlights every field it filled. **Never submits.** Refuses to run on LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf and Jadarat. Never ticks consent/terms boxes. |
| 💬 **Answers** | Your answer bank, editable, with fuzzy Arabic/English matching (alef/ya/ta-marbuta variants, diacritics, tatweel, Arabic digits). Private data (passwords, card or ID numbers) is never stored. |
| 🧳 **Apply kit** | Cover letter + 6 screening answers + follow-up email + tracker entry with a 5-day reminder. Your saved answers win over templates. Optional AI polish, shown as a highlighted draft. |
| 📋 **Tracker** | Saved → Applied → Interview → Offer / Rejected, reminders, daily goal, CSV/JSON export and import. |
| ✉️ **Outreach** | Arabic/English templates via Gmail compose, your email app or WhatsApp (`wa.me`). You press Send. |
| 🌐 **Arabic first** | Full RTL, Arabic UI by default in an Arabic browser, large fonts in simple mode, Arabic CV parsing and templates. |

## Install (unpacked, about 1 minute)

1. **Download** [`fursa-1.1.0.zip`](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.1.0.zip) and **unzip** it into a folder you will keep.
2. Open **`chrome://extensions`** (Edge: `edge://extensions`, Brave: `brave://extensions`).
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json`).
5. Pin Fursa from the puzzle-piece menu and click its icon. The side panel opens with the wizard.

Updating from 1.0.0: unzip 1.1.0 over the same folder and press the reload icon on `chrome://extensions`. Your data is kept, and an AI key from 1.0 is moved into the new provider list automatically.

SHA-256: [`dist/SHA256SUMS.txt`](dist/SHA256SUMS.txt). Requires Chrome 116+ (Chrome's built-in AI needs Chrome 138+ on a supported desktop; everything else works without it).

## Free AI (optional)

Fursa works fully without AI. If you add AI, it is used for: drafting answers to open questions on a form (highlighted in orange for you to review), improving the Apply kit cover letter and answers, broadening keywords, rewriting your CV summary, and Arabic↔English translation. Prompts are short and outputs small to stay inside free limits. Fursa tries providers **in this order** and switches automatically on rate limits (HTTP 429), server errors, timeouts or rejected keys, with a cooldown per provider and a daily counter (both shown in Settings).

| # | Provider | Free? (checked 17 Dec 2026) | Default model | Get a key |
|---|---|---|---|---|
| 1 | **Chrome built-in AI** (Gemini Nano, on-device) | Free, no key. Needs Chrome 138+ on Windows/macOS/Linux/ChromeOS Plus with ≥22 GB free disk and >4 GB VRAM or 16 GB RAM. **English only for now** (the Prompt API supports en/ja/es/de/fr), so Arabic tasks go to the next provider. | – | – ([docs](https://developer.chrome.com/docs/ai/prompt-api)) |
| 2 | **Google AI Studio** (Gemini) | Free tier, no card; per-model limits shown in AI Studio. On the free tier Google may use prompts to improve its products. | `gemini-3.5-flash-lite` | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| 3 | **Groq** | Free plan: 10 requests/min, 100/day per model. | `openai/gpt-oss-20b` | [console.groq.com/keys](https://console.groq.com/keys) ([limits](https://console.groq.com/docs/rate-limits)) |
| 4 | **OpenRouter** `:free` models | Free: 20 requests/min, 50/day (1,000/day after buying $10 credit once). | `openrouter/free` (picks a free model) | [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) ([limits](https://openrouter.ai/docs/api-reference/limits)) |
| 5 | **Cerebras** | **Not permanently free any more:** one-time $5 trial credit (30 days) after adding a payment method. | `gpt-oss-120b` | [cloud.cerebras.ai](https://cloud.cerebras.ai/) ([limits](https://inference-docs.cerebras.ai/support/rate-limits)) |
| 6 | **Mistral** | **No free API since Nov 2026:** Free mode keys return HTTP 402 until pay-as-you-go credits are added. Kept for users who already pay. | `mistral-small-latest` | [console.mistral.ai/api-keys](https://console.mistral.ai/api-keys) ([plans](https://docs.mistral.ai/admin/user-management-finops/tier)) |
| 7 | **Any OpenAI-compatible endpoint** | Your own server or another provider. | you choose | – |

Base URLs used: Gemini `https://generativelanguage.googleapis.com/v1beta/openai`, Groq `https://api.groq.com/openai/v1`, OpenRouter `https://openrouter.ai/api/v1`, Cerebras `https://api.cerebras.ai/v1`, Mistral `https://api.mistral.ai/v1`. Free tiers change often; you can type a different model name in Settings at any time. The recommended free setup is **Gemini + Groq + OpenRouter** (three independent daily quotas).

**Setup:** Advanced mode ⚙ → Settings → *Free AI* → paste a key → tick the provider → press **Test AI**. Chrome asks once for permission to contact that provider.

## Privacy and safety by design

- **No servers, no accounts, no analytics.** Everything is in `chrome.storage.local`; delete it all from Settings.
- **Minimal permissions:** `storage`, `sidePanel`, `activeTab`, `scripting`, `alarms`, `notifications`, plus host access only to the three public job APIs. Employer sites, form sites and AI providers are **optional permissions** that Chrome asks you about at runtime.
- **AI data:** nothing is sent to an AI provider unless you enable that provider and press an AI button. Chrome's built-in AI runs on your device.
- **No remote code:** CSP `script-src 'self'`, vendored and pinned libraries ([licenses](licenses/)). No API keys are bundled.
- **Review-then-submit:** Fursa never submits forms, never presses Next/Submit, never sends emails or messages, and never automates job boards.

Full policy: [PRIVACY.md](PRIVACY.md).

## Development

```bash
npm ci && npx playwright install chromium
npm run test:unit            # unit + browser fixture tests (tests/run-unit.mjs, unit-v11.mjs, autofill.test.mjs)
npm run test:e2e             # v1.0 flows in the real extension (tests/e2e.mjs)
npm run test:e2e11           # v1.1 flows: wizard, simple mode, kit, answers, AI rotation, auto-step, nudge (tests/e2e-v11.mjs)
sh tools/test-pass.sh <n>    # full pass on the unzipped release zip
npm run build                # dist/fursa-<version>.zip + SHA256SUMS.txt
```

Layout: `extension/` (vanilla JS ES modules, no build step) · `tests/` · `tools/` · `store/` · `licenses/`. Test counts are in [TESTING.md](TESTING.md).

## License

MIT © 2026 yaj3es-netizen. Third-party: pdf.js (Apache-2.0), mammoth.js (BSD-2-Clause). See [`licenses/`](licenses/).

---

<div dir="rtl" lang="ar">

## بالعربية

**فرصة إضافة بسيطة جدًا لمتصفح Chrome، بالعربية أولًا، للباحثين عن عمل في السعودية والخليج.**
ارفع سيرتك الذاتية واضغط أحد ثلاثة أزرار كبيرة: تبحث فرصة عن وظائف تناسبك، وتعبّئ نماذج التقديم (ومنها نماذج Google وMicrosoft)، وتتابع كل طلباتك. **بياناتك تبقى في متصفحك، وأنت من يراجع ويضغط «إرسال» دائمًا.**

[⬇️ تنزيل فرصة الإصدار 1.1.0 (zip)](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.1.0.zip)

### الجديد في الإصدار 1.1

- **الوضع البسيط (مفعّل تلقائيًا):** معالج من ٤ خطوات: ارفع سيرتك ← تأكد من اسمك وجوالك وبريدك ومدينتك ← اختر نوع الوظائف من أزرار كبيرة ← تم. ثم شاشة رئيسية بثلاثة أزرار كبيرة: **ابحث عن وظائف**، **عبّئ هذه الصفحة**، **تابع طلباتي**. وبقية الأدوات في «وضع متقدم».
- **تعبئة أي نموذج:** نماذج Google ونماذج Microsoft وأي موقع يستخدم أزرارًا وقوائم مخصّصة، مع مطابقة عناوين الأسئلة بالعربية والإنجليزية.
- **عبّئ كل خطوة تلقائيًا:** مفتاح اختياري للتبويب الحالي؛ عندما تضغط «التالي» تعبّئ فرصة الحقول الجديدة. فرصة لا تضغط «التالي» ولا «إرسال» أبدًا.
- **إجاباتي:** تحفظ فرصة إجاباتك عن الأسئلة الجديدة (بعد سؤالك) وتعيد استخدامها عندما يتكرر سؤال مشابه، حتى لو كان بلغة أخرى.
- **ذكاء اصطناعي مجاني مع تبديل تلقائي (اختياري):** ذكاء Chrome المدمج على جهازك، ثم مفاتيحك المجانية. إذا انشغلت خدمة أو انتهت حصتها انتقلت فرصة للتالية تلقائيًا.
- **حقيبة التقديم بنقرة:** خطاب تقديم، وإجابات الأسئلة الشائعة، وبريد متابعة جاهز في Gmail، وتسجيل الطلب مع تذكير بالمتابعة بعد ٥ أيام.
- **تنبيه يومي:** إشعار صباحي مثل «٣ وظائف جديدة تناسبك» (يمكن إيقافه من الإعدادات).

### طريقة التثبيت

١. نزّل الملف [`fursa-1.1.0.zip`](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.1.0.zip) وفك ضغطه في مجلد دائم.
٢. افتح `chrome://extensions` في Chrome.
٣. فعّل **وضع المطوّر** (Developer mode) أعلى الصفحة.
٤. اضغط **تحميل إضافة غير مُجمّعة** (Load unpacked) واختر المجلد الذي يحتوي `manifest.json`.
٥. ثبّت أيقونة فرصة وانقرها، وسيظهر لك المعالج بالعربية.

### الذكاء الاصطناعي المجاني: خطوة بخطوة

فرصة تعمل بدون ذكاء اصطناعي. إذا أردت إضافته، فالأسهل والأوفر مجانًا: **Gemini ثم Groq ثم OpenRouter**.

**مفتاح Google AI Studio (Gemini) المجاني:**
١. افتح [aistudio.google.com/apikey](https://aistudio.google.com/apikey) وسجّل الدخول بحساب Google.
٢. اضغط **Create API key** (إنشاء مفتاح)، ثم انسخ المفتاح.
٣. في فرصة: وضع متقدم ⚙ ← الإعدادات ← «ذكاء اصطناعي مجاني» ← الصق المفتاح في بطاقة Gemini ← ضع علامة ✓ بجانب الاسم.
٤. اضغط **اختبر الذكاء الاصطناعي** ووافق عندما يطلب Chrome الإذن.

**مفتاح Groq المجاني:**
١. افتح [console.groq.com/keys](https://console.groq.com/keys) وأنشئ حسابًا مجانيًا (بلا بطاقة).
٢. اضغط **Create API Key** وانسخه.
٣. الصقه في بطاقة Groq في فرصة وفعّلها.

**مفتاح OpenRouter المجاني:**
١. افتح [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) وسجّل الدخول.
٢. اضغط **Create Key** وانسخه.
٣. الصقه في بطاقة OpenRouter. النموذج `openrouter/free` يختار نموذجًا مجانيًا تلقائيًا (حتى ٥٠ طلبًا يوميًا).

**ملاحظات صادقة:** ذكاء Chrome المدمج مجاني وعلى جهازك لكنه يدعم الإنجليزية فقط حاليًا ويحتاج جهازًا قويًا. Cerebras لم يعد مجانيًا دائمًا (رصيد تجريبي ٥ دولارات بعد إضافة وسيلة دفع)، وMistral لم يعد يقدّم واجهة برمجية مجانية منذ نوفمبر ٢٠٢٦. لا توجد مفاتيح مشتركة داخل فرصة؛ مفتاحك يبقى في متصفحك ويُرسل فقط للخدمة نفسها عند ضغطك زر الذكاء الاصطناعي.

### الخصوصية

لا خوادم ولا حسابات ولا تتبّع. كل شيء محفوظ في متصفحك ويمكن حذفه من الإعدادات. لا تُرسل أي بيانات لأي خدمة ذكاء اصطناعي إلا إذا فعّلتها بنفسك وضغطت زر الذكاء الاصطناعي، أما ذكاء Chrome المدمج فيعمل على جهازك. التفاصيل في [سياسة الخصوصية](PRIVACY.md).

</div>
