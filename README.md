# Fursa (فرصة): Job Search Assistant

**A bilingual (Arabic / English) Chrome extension for job seekers, especially fresh graduates in Saudi Arabia and the Gulf.**
Upload your CV, broaden your search keywords in both languages, open job searches in one click, find live jobs from company career pages, fill application forms faster, track every application and send polite follow-ups. **Your data stays in your browser, and you review and submit every application yourself.**

[⬇️ Download Fursa v1.0.0 (zip)](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.0.0.zip) · [Release notes](https://github.com/yaj3es-netizen/fursa-job-assistant/releases/tag/v1.0.0) · [Privacy policy](PRIVACY.md) · [Test report](TESTING.md) · [العربية](#بالعربية)

![Fursa autofill and side panel](store/screenshots/store-1.png)

## Features

| | |
|---|---|
| 📄 **CV → profile** | PDF, DOCX or TXT, parsed **locally** (pdf.js / mammoth.js). Extracts name, email, phone (Saudi numbers normalised to +966), city, education, degree, graduation year, GPA, skills, experience and LinkedIn/GitHub/portfolio links. Adds Gulf fields: nationality, ID/Iqama type, notice period, expected salary (SAR), willingness to relocate, optional gender. |
| 🔑 **Keyword broadening** | Built-in dictionary of **73 graduate job families** with English and Arabic titles and related skills (محاسب ↔ Accountant / GL Accountant / Finance Officer, مهندس برمجيات ↔ Software Engineer, محلل بيانات ↔ Data Analyst …), matched to your CV. Add or remove titles and pick cities (Riyadh, Jeddah, Dammam, Khobar, Dubai, Doha, Remote …). Optional AI ideas. |
| 💼 **Jobs** | One-click searches on **LinkedIn Jobs, Indeed, Bayt, GulfTalent, Naukrigulf, Google Jobs and Jadarat** (links only, no scraping). **Live jobs** from the public APIs of **40 company boards** on Greenhouse, Lever and SmartRecruiters (Tamara, Careem, Delivery Hero/HungerStation, Bosch, Veolia, Stripe, Datadog …), filtered by your keywords and locations, with a **match score** against your CV. Add any other company. |
| ✦ **Autofill** | On an employer's application form, press **Fill form on this page** or **Alt+Shift+F**. Fills names, email, phone, city, country, LinkedIn, GitHub, website, salary, notice period, nationality, GPA, graduation year, university, relocation and cover letter. Matches English and Arabic labels, has dedicated support for **Greenhouse, Lever, Workday and SmartRecruiters** (including shadow DOM and React forms), highlights what it filled and shows "*X fields filled, please review and submit*". **It never clicks Submit**, and it refuses to run on LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf and Jadarat. |
| 📋 **Tracker** | Saved → Applied → Interview → Offer / Rejected, with dates, notes, a daily goal, **follow-up reminders** (Chrome notifications, 7 days by default), duplicate protection by URL, and JSON/CSV export and import (CSV opens in Excel with Arabic intact). |
| ✉️ **Outreach** | Application, 7-day follow-up, post-interview thank-you and networking templates in **Arabic and English**, with `{name}`, `{company}`, `{role}` and `{myName}` filled in. Opens **Gmail compose** or your email app, shares a job or your **daily summary on WhatsApp** (`wa.me`). You press Send. Optional AI-tailored cover letter. |
| ⚙️ **Settings** | Language, light/dark theme, daily goal, reminder days, autofill options, an optional AI provider (any OpenAI-compatible URL + key + model, with a Test button), full backup/restore and delete-all, and a privacy notice. |
| 🌐 **Arabic first-class** | Full RTL interface, Arabic CV parsing (including visually ordered Arabic PDFs), Arabic templates, Arabic form labels and `_locales/ar`. |

## Install (now: unpacked, a 1-minute setup)

1. **Download** [`fursa-1.0.0.zip`](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.0.0.zip) and **unzip** it into a folder you will keep (for example `Documents/fursa`).
2. Open **`chrome://extensions`** in Chrome (or Edge: `edge://extensions`, Brave: `brave://extensions`).
3. Turn on **Developer mode** (top-right switch).
4. Click **Load unpacked** and select the unzipped folder (the one that contains `manifest.json`).
5. Pin Fursa from the puzzle-piece menu and click its icon. The side panel opens.

> Chrome Web Store listing is coming. When it is published, you will be able to install it with one click and get automatic updates.

SHA-256 of the zip: see [`dist/SHA256SUMS.txt`](dist/SHA256SUMS.txt). Requires Chrome 116 or newer.

## Privacy and safety by design

- **No servers, no accounts, no analytics.** Everything is stored in `chrome.storage.local` on your device. You can delete all of it in Settings.
- **Minimal permissions:** `storage`, `sidePanel`, `activeTab`, `scripting`, `alarms` and `notifications`, plus host access only to the three public job APIs. Employer sites and your AI provider are **optional permissions** that Chrome asks you about at runtime.
- **No remote code:** CSP `script-src 'self'`, with vendored, pinned libraries ([licenses](licenses/)).
- **Review-then-submit:** Fursa never submits applications and never sends emails or messages on its own. It never automates or scrapes job boards.

Full policy: [PRIVACY.md](PRIVACY.md).

## Development

```bash
npm ci                       # dev tooling only (pdfjs-dist, mammoth, playwright)
npm run vendor               # copy pinned libs into extension/lib + licenses
npx playwright install chromium
npm run test:unit            # 67 checks: 36 unit (parser, keywords, URLs, scoring, CSV, templates, AI mock, manifest…) + 31 autofill fixture checks
npm run test:e2e             # loads the unpacked extension in Chromium and exercises every tab
npm run build                # dist/fursa-<version>.zip + SHA256SUMS.txt
node tools/verify-boards.mjs # re-check the 40 starter company boards against the live APIs
```

Layout: `extension/` (the unpacked extension, no build step, vanilla JS ES modules) · `tests/` · `tools/` · `store/` (listing text, permission justifications, screenshots) · `licenses/`.

## Roadmap ideas

Bilingual CV generator, Hijri dates, Workday CXS job feeds for large Saudi employers, SuccessFactors/Taleo adapters, a screening-answers library in both languages.

## License

MIT © 2026 yaj3es-netizen. Third-party: pdf.js (Apache-2.0), mammoth.js (BSD-2-Clause). See [`licenses/`](licenses/).

---

<div dir="rtl" lang="ar">

## بالعربية

**فرصة إضافة لمتصفح Chrome بالعربية والإنجليزية للباحثين عن عمل، وخاصة حديثي التخرج في السعودية والخليج.**
ارفع سيرتك الذاتية، ووسّع كلمات البحث باللغتين، وافتح نتائج البحث بنقرة، واعثر على وظائف مباشرة من صفحات الشركات، واملأ نماذج التقديم أسرع، وتابع كل طلب، وأرسل رسائل متابعة مهذبة. **بياناتك تبقى في متصفحك، وأنت من يراجع كل طلب ويرسله.**

[⬇️ تنزيل فرصة الإصدار 1.0.0 (zip)](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.0.0.zip)

### المزايا

- **السيرة الذاتية:** تُقرأ ملفات PDF وDOCX وTXT على جهازك، وتُستخرج منها البيانات: الاسم، والبريد، والجوال (بصيغة ‎+966)، والمدينة، والتعليم، وسنة التخرج، والمعدل، والمهارات، والخبرات، والروابط. وتُضاف الحقول الخليجية: الجنسية، ونوع الهوية/الإقامة، وفترة الإشعار، والراتب المتوقع بالريال، والاستعداد للانتقال.
- **توسيع الكلمات:** قاموس مدمج لـ ٧٣ مجالًا وظيفيًا بمسميات عربية وإنجليزية (محاسب ↔ Accountant، مهندس برمجيات ↔ Software Engineer، محلل بيانات ↔ Data Analyst…) مع اختيار المدن.
- **الوظائف:** روابط بحث جاهزة في LinkedIn وIndeed وبيت.كوم وGulfTalent وNaukrigulf وGoogle Jobs وجدارات (دون أي استخراج للبيانات)، ووظائف مباشرة من ٤٠ شركة مع نسبة تطابق مع سيرتك.
- **التعبئة التلقائية:** في نموذج التقديم لدى جهة العمل اضغط «املأ نموذج هذه الصفحة» أو Alt+Shift+F. تُملأ الحقول وتُظلَّل، ثم **تراجعها وتضغط «إرسال» بنفسك**. ولا تعمل التعبئة على مواقع التوظيف الكبرى.
- **المتابعة:** محفوظة ← تم التقديم ← مقابلة ← عرض، مع تذكير بالمتابعة بعد ٧ أيام، وحماية من التكرار، وتصدير CSV/JSON.
- **التواصل:** قوالب عربية وإنجليزية لرسالة التقديم والمتابعة والشكر والتواصل المهني. تُفتح في Gmail أو واتساب وأنت من يضغط «إرسال».

### طريقة التثبيت

١. نزّل الملف [`fursa-1.0.0.zip`](https://github.com/yaj3es-netizen/fursa-job-assistant/raw/main/dist/fursa-1.0.0.zip) وفك ضغطه في مجلد دائم.
٢. افتح `chrome://extensions` في Chrome.
٣. فعّل **وضع المطوّر** (Developer mode) أعلى الصفحة.
٤. اضغط **تحميل إضافة غير مُجمّعة** (Load unpacked) واختر المجلد الذي يحتوي `manifest.json`.
٥. ثبّت أيقونة فرصة من قائمة الإضافات وانقرها لتفتح اللوحة الجانبية.

> قريبًا على متجر Chrome الإلكتروني لتثبيت أسهل وتحديثات تلقائية.

### الخصوصية

لا خوادم ولا حسابات ولا تتبّع. كل شيء محفوظ في متصفحك ويمكن حذفه من الإعدادات. التفاصيل في [سياسة الخصوصية](PRIVACY.md).

</div>
