# Gemini Scheduled Task Prompts

These prompts are designed to work out of the box with **Gemini Scheduled Actions** (with the Google Workspace / Google Drive extension enabled) to automatically populate the Google Docs and Google Sheets that power your Biscope newspaper.

> **Using another automation tool?** You can feed these exact same prompts to Google Apps Script, n8n, Make, Zapier, GitHub Actions, or a cron script using any LLM API—as long as the output lands in your Google Doc or Google Sheet in the same format, Biscope will render it automatically.

## Auto-Generated Prompts (Recommended)

You do **not** need to replace `[PLACEHOLDERS]` by hand:

1. **In your browser (`setup.html`):** Opening `setup.html` on your site automatically loads [`config.js`](../config.js) and [`drive-manifest.js`](../drive-manifest.js) and generates every prompt (including a **0. Bootstrap Drive Folder** prompt) pre-filled with your Google Drive folder URL, exact Doc/Sheet titles, and direct file links.
2. **In GitHub (`prompts/generated/`):** Whenever you commit `config.js`, the GitHub Action runs [`scripts/generate-prompts.mjs`](../scripts/generate-prompts.mjs) and writes personalized prompt files into [`prompts/generated/`](generated/).

## Manual Reference Templates

1. **Create a Google Drive folder** for your newspaper (e.g., `My Biscope Newspaper`).
2. **Share the folder as view-only:** Click **Share → General access → Anyone with the link → Viewer**. (Your GitHub Pages site is 100% static and reads public export URLs directly in the browser—no backend or OAuth keys required.)
3. **Run the Bootstrap prompt** (or create one Google Doc / Google Sheet per desk inside that folder).
4. **Schedule each prompt** in Gemini (e.g. Daily at 7:00 AM for Morning Briefing, Weekly on Sunday for Research & Health, Twice Weekly for Local Events, Daily for Brand Pulse).

## Prompt Catalog

| # | Prompt File | Target Type | Recommended Cadence | Biscope Template |
| :--- | :--- | :--- | :--- | :--- |
| 01 | [01-daily-briefing.md](01-daily-briefing.md) | Google Doc | Daily (e.g., 7:00 AM) | `briefing` |
| 02 | [02-weekly-research.md](02-weekly-research.md) | Google Doc | Weekly (Sunday) | `research` |
| 03 | [03-health-longevity.md](03-health-longevity.md) | Google Doc | Weekly (Sunday) | `health` |
| 04 | [04-local-events.md](04-local-events.md) | Google Sheet | 2–3× per week | `events-sheet` |
| 05 | [05-brand-pulse.md](05-brand-pulse.md) | Google Sheet | Daily | `pulse-sheet` |
