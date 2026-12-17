# Biscope — Personal Live-Synced Newspaper

Turn one shared **Google Drive folder** (Google Docs & Sheets) into a multi-page, broadsheet-style personal newspaper at **[biscope.primegraph.in](https://biscope.primegraph.in/)** — with **no GitHub account, no login, no backend, and no API keys**.

Populate your Google Docs and Sheets automatically using **Gemini Scheduled Tasks** (ready-to-copy prompts are generated in [`setup.html`](https://biscope.primegraph.in/setup.html) and documented in [`prompts/`](prompts/)).

---

## Features

- **Zero-GitHub Personal Editions (`?c=<configDocId>`):** Anyone can create their own customized newspaper at **[biscope.primegraph.in/setup.html](https://biscope.primegraph.in/setup.html)** and bookmark their personal link (`https://biscope.primegraph.in/?c=<configDocId>`). Everything is read directly from your own Google Drive in your browser.
- **5 Built-In Desk Templates + Unlimited Custom Topics:**
  - **Daily Morning Briefing** (`template: "briefing"` — Google Doc): Weather & global overview banner, lead story with drop cap, privacy-sanitized inbox links, health sidebar, and multi-column topic grids.
  - **Weekly Research & Reading Digest** (`template: "research"` — Google Doc): Part I research papers + Part II long-form essays with instant keyword search and filter pills.
  - **Health & Longevity Digest** (`template: "health"` — Google Doc): Clinical deep dives + full-width actionable summary table.
  - **Local Events Tracker** (`type: "events-sheet"` — Google Sheet): Interactive Cards, Timeline, and Table views with neighborhood priority zones, 24h "New" highlights, shortlisting, and Google Calendar / Maps export.
  - **Brand / Competitor Pulse** (`type: "pulse-sheet"` — Google Sheet): Daily organic sentiment score, day-over-day delta, 4-channel breakdown, Chart.js trend lines, competitor benchmarking, and notable mentions.
  - **Any Custom Topic Desk** (`template: "editorial"` via `desk.html?slug=<id>`): Add as many extra Google Doc desks as you want in `setup.html` or your `Biscope Config` Doc.
- **Fast Live Sync:** Fetches directly from Google Docs (`export?format=md`) and Google Sheets (`export?format=xlsx` / `gviz`), caches today's live edition in `localStorage` for instant repeat loads, and renders each front-page desk progressively as it arrives.

---

## Create Your Personal Newspaper in 5 Minutes (No GitHub Needed)

### 0. First, Check If Your Gemini Can Edit Google Drive (10 Seconds)
1. Enable **Google Workspace** in [Gemini Apps](https://gemini.google.com/apps).
2. Run a quick test in [Gemini](https://gemini.google.com):
   > `Create a new Google Doc titled "Biscope Drive Test" and write "Hello from Gemini" inside it, then reply with its Google Docs link.`
3. Confirm Gemini returns a working `docs.google.com/document/d/...` link (you can delete the test doc afterward). If Gemini can only read Drive or drafts text in chat without editing Docs, switch to an account/plan with Google Workspace editing enabled before continuing.

### 1. Share ONE Google Drive Folder
1. Create a folder in Google Drive (e.g., `My Newspaper`).
2. Click **Share → General access → Anyone with the link → Viewer** (all Docs & Sheets placed inside inherit read-only access automatically; never put private files in this folder).
3. Copy the folder link.

### 2. Customize Your Paper in `setup.html`
Open **[biscope.primegraph.in/setup.html](https://biscope.primegraph.in/setup.html)**:
- Paste your shared Google Drive folder link.
- Enter your newspaper title, first name, city, accent color, and choose which desks (plus any custom topics) you want.

### 3. Review Your Auto-Generated Drive File Names
In Step 3 of `setup.html`, review the auto-generated Google Doc & Sheet names for each desk (override any name if you prefer a different title). You do **not** need to create blank files manually or paste individual file URLs — Biscope resolves every file **by name** inside your shared Google Drive folder automatically (via the lightweight Cloudflare Worker in [`workers/drive-folder-proxy/`](workers/drive-folder-proxy/)).

### 4. Get Your Permanent Personal Newspaper Link
Paste the **`Biscope Config`** Google Doc link into Step 4 of `setup.html` and click **Verify & Load**. You'll get your permanent personal link:

```text
https://biscope.primegraph.in/?c=<your-config-doc-id>
```

*(You can also open `https://biscope.primegraph.in/?f=<your-drive-folder-id>` to auto-discover `Biscope Config` and all desk files directly from your shared folder.)*

Bookmark it on your phone or desktop. Whenever you want to edit desks or grab updated prompts later, open `https://biscope.primegraph.in/setup.html?c=<your-config-doc-id>`.

### 5. Schedule Your Gemini Desk Prompts
In Step 5 of `setup.html`, copy each desk's pre-filled prompt and schedule it as a **Gemini Scheduled Action** (with the Google Workspace / Drive extension enabled):

| Desk | Reference Template | Target | Recommended Cadence |
| :--- | :--- | :--- | :--- |
| Daily Morning Briefing | [`prompts/01-daily-briefing.md`](prompts/01-daily-briefing.md) | Google Doc | Daily (morning) |
| Weekly Research Digest | [`prompts/02-weekly-research.md`](prompts/02-weekly-research.md) | Google Doc | Weekly (Sunday) |
| Health & Longevity | [`prompts/03-health-longevity.md`](prompts/03-health-longevity.md) | Google Doc | Weekly (Sunday) |
| Local Events Tracker | [`prompts/04-local-events.md`](prompts/04-local-events.md) | Google Sheet | 2–3× per week |
| Brand / Competitor Pulse | [`prompts/05-brand-pulse.md`](prompts/05-brand-pulse.md) | Google Sheet | Daily |

---

## Project Structure

| File | Purpose |
| :--- | :--- |
| [`setup.html`](setup.html) | Interactive 5-step wizard to check Gemini Drive editing, connect a Drive folder, review file names, get a `?c=...` link, and copy Gemini prompts |
| [`index.html`](index.html) | Front Page broadsheet aggregating live desks |
| [`desk.html`](desk.html) | Universal Google Doc desk page (`desk.html?slug=<id>`) |
| [`events.html`](events.html) / [`app.js`](app.js) | Interactive Local Events Tracker (Google Sheet) |
| [`postman-pulse.html`](postman-pulse.html) / [`postman-pulse.js`](postman-pulse.js) | Brand & Competitor Sentiment Pulse (Google Sheet) |
| [`newspaper.js`](newspaper.js) / [`newspaper.css`](newspaper.css) | Shared live-sync engine, `?c=` / `?f=` hosted loader, Markdown parser, and broadsheet design system |
| [`workers/drive-folder-proxy/`](workers/drive-folder-proxy/) | Zero-secret Cloudflare Worker returning CORS-enabled folder name & file listing for public Google Drive folders |
| [`config.js`](config.js) / [`drive-manifest.js`](drive-manifest.js) | Default site configuration when visited without `?c=` / `?f=` |
| [`prompts/`](prompts/) | Prompt builder ([`prompt-builder.js`](prompts/prompt-builder.js)) and static reference templates |
