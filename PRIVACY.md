# Fursa (فرصة) – Privacy Policy

**Effective date:** 16 December 2026 · **Applies to:** the Fursa – Job Search Assistant Chrome extension, version 1.0.0 and later.

Fursa helps job seekers find jobs, broaden search keywords in Arabic and English, fill job applications faster and track them. It is built so that **your data stays on your device**.

## 1. Summary

- Fursa has **no servers, no user accounts, no analytics, no advertising and no tracking**.
- Everything you enter (your profile, keywords, tracked applications, settings) is stored **only in your browser** using `chrome.storage.local`.
- Your CV file is read **locally** in your browser. It is never uploaded by Fursa.
- Fursa **never sends emails or WhatsApp messages for you**. It only opens a draft (Gmail compose, your email app, or WhatsApp) that you review and send yourself.
- Fursa **never submits job applications**. Autofill only fills fields when you press the button or the keyboard shortcut, and you review and press Submit.
- The optional AI feature is **off by default** and uses only an API key you provide.

## 2. Data Fursa handles

| Data | Where it is kept | Who it is sent to |
|---|---|---|
| CV file | Neither the file nor its full text is stored. Only the profile fields extracted from it (below) are kept. | Nobody (parsed locally with pdf.js / mammoth.js) |
| Profile (name, email, phone, city, nationality, ID/Iqama type, notice period, expected salary, education, GPA, skills, experience, links, optional gender, cover letter) | `chrome.storage.local` | Only to the web page **you** choose to autofill, at the moment you press "Fill form" |
| Keywords and chosen locations | `chrome.storage.local` | Put into search URLs **you** open (for example a LinkedIn or Bayt search page) |
| Tracked applications, notes, reminders | `chrome.storage.local` | Nobody |
| Settings and optional AI API key | `chrome.storage.local` | The API key is sent only to the AI address you configure, and only when you press an AI button |

## 3. Network requests Fursa makes

1. **Public job feeds:** when you press "Find matching jobs", Fursa downloads public job listings from `boards-api.greenhouse.io`, `api.lever.co` and `api.smartrecruiters.com` for the listed companies. These requests contain **no personal data** (only the company identifier and, for SmartRecruiters, a country code such as `sa`).
2. **Optional AI (off by default):** if you enable AI in Settings and press an AI button, Fursa sends a short summary of your profile (degree, skills, titles, experience lines, city) and the selected job title/company to the OpenAI-compatible address you entered, using your key. Your use of that provider is governed by the provider's own privacy policy.
3. **Pages you open:** search links, Gmail compose and WhatsApp (`wa.me`) open in a normal browser tab. What you then do on those sites is governed by their own policies.

Fursa makes no other network requests. It loads no remote code.

## 4. Permissions and why they are needed

- `storage`: save your profile, keywords, tracker and settings on your device.
- `sidePanel`: show the Fursa app in Chrome's side panel.
- `activeTab` + `scripting`: when **you** press "Fill form on this page" or the shortcut, inject the autofill script into the current tab only.
- `alarms` + `notifications`: remind you to follow up on applications on the date you choose.
- Host access to `boards-api.greenhouse.io`, `api.lever.co`, `api.smartrecruiters.com`: download public job listings.
- **Optional** host access (asked at runtime, only if you agree): employer application sites (Greenhouse, Lever, Workday, SmartRecruiters or a specific careers site) so autofill can run with one click, and your AI provider's address.

## 5. What Fursa does not do

- It does not sell, rent or share your data. It does not use your data for advertising, creditworthiness or any purpose unrelated to your job search.
- It does not read, scrape or automate LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf or Jadarat. It only opens their search pages for you.
- It does not read your email, messages or browsing history.
- No human can read your data, because it never leaves your device.

## 6. Your control

- **Export:** Settings → "Download backup (JSON)"; Tracker → export JSON or CSV.
- **Delete:** Settings → "Delete all my data" removes everything immediately. Uninstalling the extension also deletes all of its stored data.
- **Correct:** edit any field in the Profile tab at any time.

## 7. Children

Fursa is intended for job seekers aged 16 and over.

## 8. Chrome Web Store Limited Use statement

The use of information received from Google APIs and Chrome extension APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## 9. Changes

If this policy changes, the new version will be published in this repository with a new effective date, and material changes will be noted in the extension's release notes.

## 10. Contact

Questions or requests: open an issue at <https://github.com/yaj3es-netizen/fursa-job-assistant/issues>.

---

## سياسة الخصوصية (ملخص بالعربية)

- لا تملك فرصة خوادم ولا حسابات مستخدمين، ولا تستخدم أدوات تحليل أو إعلانات أو تتبّع.
- كل ما تُدخله (الملف الشخصي، الكلمات، الطلبات، الإعدادات) يُحفظ في متصفحك فقط عبر `chrome.storage.local`، ولا يُحفظ ملف السيرة نفسه.
- تُقرأ سيرتك الذاتية على جهازك ولا تُرفع إلى أي مكان.
- لا ترسل فرصة أي بريد أو رسالة واتساب نيابةً عنك؛ تفتح مسودة فقط وأنت من يرسلها.
- لا ترسل فرصة طلبات التوظيف أبدًا؛ التعبئة تعمل عند ضغطك فقط، وأنت تراجع وتضغط «إرسال».
- تجلب فرصة الوظائف العامة من واجهات Greenhouse وLever وSmartRecruiters دون إرسال أي بيانات شخصية.
- ميزة الذكاء الاصطناعي اختيارية ومعطّلة افتراضيًا، وتستخدم مفتاحك الخاص فقط، ولا تُرسل البيانات إلا عند ضغطك زر الذكاء الاصطناعي.
- لا تقرأ فرصة ولا تؤتمت مواقع LinkedIn وIndeed وبيت.كوم وGulfTalent وNaukrigulf وجدارات؛ تفتح صفحات البحث فقط.
- يمكنك تصدير بياناتك أو حذفها كلها في أي وقت من الإعدادات، وإزالة الإضافة تحذف بياناتها.
