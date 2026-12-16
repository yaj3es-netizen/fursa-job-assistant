# Permission justifications (Chrome Web Store "Privacy practices" → "Permission justification")

| Permission | Justification (paste-ready) |
|---|---|
| `storage` | Saves the user's profile, search keywords, tracked applications and settings locally in chrome.storage.local so they persist between sessions. No data is sent to any server. |
| `sidePanel` | The extension's whole user interface (profile, keywords, jobs, tracker, outreach, settings) is shown in Chrome's side panel next to the job page the user is viewing. |
| `activeTab` | When the user presses "Fill form on this page" or the keyboard shortcut, Fursa gets temporary access to the current tab only, to fill the application form the user is looking at. No access to other tabs or browsing history. |
| `scripting` | Used together with activeTab to inject the autofill script (bundled in the package) into the current tab when, and only when, the user asks. The script fills form fields and never submits the form. |
| `alarms` | Schedules follow-up reminders for applications on the date the user chooses (default 7 days after applying). |
| `notifications` | Shows the follow-up reminder as a Chrome notification. Clicking it opens the saved job. |
| Host: `https://boards-api.greenhouse.io/*` | Downloads public job listings from the official Greenhouse Job Board API for the companies in the user's list. Requests contain no personal data. |
| Host: `https://api.lever.co/*` | Downloads public job listings from Lever's official public Postings API. Requests contain no personal data. |
| Host: `https://api.smartrecruiters.com/*` | Downloads public job listings from SmartRecruiters' public Posting API (optionally filtered by country, e.g. "sa"). Requests contain no personal data. |
| Optional host: `https://*.greenhouse.io/*`, `https://jobs.lever.co/*`, `https://*.myworkdayjobs.com/*`, `https://*.smartrecruiters.com/*` | Requested at runtime only if the user clicks "Allow" in Settings, so that one-click autofill also works on embedded employer application forms on these applicant-tracking systems. |
| Optional host: `https://*/*` | Requested per site at runtime (Chrome shows the exact site) when the user presses "Allow on this site" to autofill a specific employer careers site, or when the user configures their own AI provider address in Settings. Never requested at install. |

**Remote code:** none. All JavaScript is in the package (CSP `script-src 'self'`). pdf.js and mammoth.js are vendored, pinned and unmodified. AI responses are treated as plain text and never executed.

**Single purpose:** help job seekers find relevant jobs and prepare, fill and track their own applications. Search links, autofill, the tracker and outreach drafts all serve that purpose. Nothing is sent or submitted without the user's action.
