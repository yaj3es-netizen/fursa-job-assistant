# Changelog

## v1.1.0 — 2026-12-17
Simple, Arabic-first, and fills almost any form.
- **Simple mode (default):** Arabic-first 4-step wizard (CV → name/phone/email/city → job types → done) and a home screen with three big buttons (ابحث عن وظائف / عبّئ هذه الصفحة / تابع طلباتي); large fonts, tooltips, advanced tabs behind "وضع متقدم". Arabic UI by default in Arabic browsers.
- **Universal form filling:** Google Forms and Microsoft Forms adapters; generic ARIA support (radio, checkbox, switch, listbox, combobox), contenteditable, React/Angular/Vue inputs, open shadow DOM, same-origin iframes, Workday-style dropdowns; question-title matching in Arabic and English; date/time fields; never ticks consent boxes; never clicks Next/Submit.
- **Auto-fill each step** (per tab, optional): MutationObserver + URL watcher in the page for single-page forms, and background re-fill after full page loads (e.g. Google Forms "Next"); stops on tab close or switch-off.
- **Smart answer bank** ("Answers" tab): capture with consent (ask / auto / off), fuzzy Arabic/English matching (alef/ya/ta-marbuta/hamza variants, diacritics, tatweel, Arabic digits, bilingual concept map), private data refused, editable list, common questions.
- **Free AI with automatic rotation** (optional): Chrome built-in AI (Prompt API, on-device) → user's own keys for Google AI Studio (Gemini), Groq, OpenRouter (:free), Cerebras, Mistral or any OpenAI-compatible endpoint; fallback on 429/5xx/timeouts/auth errors, per-provider cooldowns and daily counters; AI drafts for open questions (highlighted), cover letter/answer polish, keywords, summary rewrite, translation. No shared keys. v1.0 AI settings migrate automatically.
- **Apply kit:** tailored cover letter + 6 screening answers + follow-up email (Gmail compose) + tracker entry with a 5-day reminder; "I applied ✓".
- **Daily nudge:** "N new jobs match you" notification once a day (opt-out).
- AI buttons for CV-summary rewrite and Arabic⇄English translation (Profile and Apply kit), shown as drafts.
- Docs: README (EN+AR) with free-AI provider guide, PRIVACY (AI providers), store listing and permission justifications updated.
- Tests: 241 checks per pass (127 unit + browser fixtures, 64 E2E v1.0 flows, 50 E2E v1.1 flows), 6 full passes on the release zip.
- Zip SHA-256: `bd2c7c111ccd0608cab59ad4a4543c30e60aa1c1f47a1fcf3f9cd82fcde3942e` (808,623 bytes, 42 files)

## v1.0.0 — 2026-12-16
First public release.
- Side panel app with Profile, Keywords, Jobs, Tracker, Outreach and Settings tabs, English/Arabic with full RTL, light/dark theme, first-run onboarding, help/FAQ and privacy pages.
- Local CV parsing (PDF via pdf.js 4.10.38, DOCX via mammoth 1.8.0 + built-in fallback, TXT) with Gulf profile fields.
- Bilingual keyword broadening (73 job families) and city selection.
- Search links for LinkedIn, Indeed, Bayt, GulfTalent, Naukrigulf, Google Jobs and Jadarat; live jobs from 40 public Greenhouse/Lever/SmartRecruiters boards with match scores.
- On-demand autofill (Greenhouse, Lever, Workday, SmartRecruiters, generic EN/AR, iframes, shadow DOM, React inputs). It never submits.
- Tracker with reminders, dedupe and CSV/JSON import/export; outreach templates (EN/AR) via Gmail, mailto and WhatsApp; optional OpenAI-compatible AI.
- Zip SHA-256: `72aaf9312122470e19e85d7d3d32060bcd4421f47a2a2ee2a5aa19567955e67f`
