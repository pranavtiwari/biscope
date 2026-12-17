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

## Create Your Personal Newspaper in 2 Minutes (No GitHub Needed)

Open **[biscope.primegraph.in/setup.html](https://biscope.primegraph.in/setup.html)** and choose your setup path:

### Option A: Free Gmail / Workspace + Free Gemini API Key (Recommended · \$0, No Credit Card)
1. Enter your newspaper title, city, and choose your desks (plus any custom topic sections) in `setup.html`.
2. Copy the generated **`Biscope.gs`** script in Step 4 into [script.new](https://script.new).
3. Grab a free Gemini API key (no credit card) at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and add it under **Project Settings → Script Properties** as `GEMINI_API_KEY`.
4. Run **`setupBiscope()`** once — it automatically creates & shares your Drive folder, writes `Biscope Config`, creates all native Docs/Sheets **inside that folder**, installs daily/weekly triggers (fetching free Open-Meteo weather, Google News RSS, Hacker News, arXiv, and ScienceDaily, synthesized with Free-Tier `gemini-3.8-flash`), and prints your permanent personal link!
5. **Adding new sections later (zero script edits):** Re-open `setup.html?c=<your-config-doc-id>`, add new desks, and paste the updated JSON into your existing `Biscope Config` Doc — `Biscope.gs` reads `Biscope Config` dynamically on every run and auto-creates any new Docs inside your shared folder.

### Option B: Gemini Pro / Ultra (No Code, No API Key)
1. Create one Google Drive folder and share it as **Anyone with the link → Viewer**.
2. Paste the folder URL in `setup.html`, choose your desks, review auto-generated file names, and save the `Biscope Config` JSON into a Google Doc named `Biscope Config` inside that folder.
3. Schedule the generated desk prompts in Gemini Scheduled Actions.

### Personal Newspaper Links
Once verified, bookmark your permanent link:

```text
https://biscope.primegraph.in/?c=<your-config-doc-id>
```

*(You can also open `https://biscope.primegraph.in/?f=<your-drive-folder-id>` to auto-discover `Biscope Config` and all desk files directly from your shared folder.)*

Whenever you want to edit desks or add new sections later, open `https://biscope.primegraph.in/setup.html?c=<your-config-doc-id>`.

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
| [`setup.html`](setup.html) | Interactive 5-step wizard to connect a Drive folder, review file names, get a `?c=...` link, and copy Gemini prompts |
| [`index.html`](index.html) | Front Page broadsheet aggregating live desks |
| [`desk.html`](desk.html) | Universal Google Doc desk page (`desk.html?slug=<id>`) |
| [`events.html`](events.html) / [`app.js`](app.js) | Interactive Local Events Tracker (Google Sheet) |
| [`postman-pulse.html`](postman-pulse.html) / [`postman-pulse.js`](postman-pulse.js) | Brand & Competitor Sentiment Pulse (Google Sheet) |
| [`newspaper.js`](newspaper.js) / [`newspaper.css`](newspaper.css) | Shared live-sync engine, `?c=` / `?f=` hosted loader, Markdown parser, and broadsheet design system |
| [`workers/drive-folder-proxy/`](workers/drive-folder-proxy/) | Zero-secret Cloudflare Worker returning CORS-enabled folder name & file listing for public Google Drive folders |
| [`config.js`](config.js) / [`drive-manifest.js`](drive-manifest.js) | Default site configuration when visited without `?c=` / `?f=` |
| [`prompts/`](prompts/) | Prompt builder ([`prompt-builder.js`](prompts/prompt-builder.js)) and static reference templates |
