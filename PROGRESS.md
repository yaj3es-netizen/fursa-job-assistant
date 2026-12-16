# Fursa build progress log (append-only)

- 2026-12-16 23:45 AST — Read competitive research + feasibility report. Decisions: vanilla JS MV3, side panel UI, review-then-submit everywhere, no board automation, local-only data.
- 23:47 — Vendored pdfjs-dist 4.10.38 (legacy min build) + mammoth 1.8.0 from npm into extension/lib, licenses into /licenses.
- 23:48 — Sandbox is aarch64: puppeteer's Chrome for Testing has no linux-arm64 build (binary fails). Switched to Playwright 1.x Chromium (arm64) + installed missing system libs via apt. Extension loading with --load-extension verified.
- 23:50 — Verified public ATS boards with curl (kept only 200 + non-empty): Greenhouse, Lever, SmartRecruiters starter list.
- 23:52 — Manifest (MV3, minimal permissions), _locales en/ar, icons 16/32/48/128 + promo tile generated with Pillow. Push tool (Git Data API, one commit per milestone) at tools/push.py.
