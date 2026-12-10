# Biscope — Personal Live-Synced Newspaper on GitHub Pages

Turn a folder of **Google Docs & Google Sheets** into a multi-page, broadsheet-style personal newspaper hosted for free on **GitHub Pages**—with zero backend, zero build steps, and zero API keys.

Populate your Google Docs and Sheets automatically using **Gemini Scheduled Tasks** (ready-to-use prompts included in [`prompts/`](prompts/)), or plug in any automation workflow you prefer (Apps Script, n8n, Make, Zapier, GitHub Actions, or cron).

---

## Features

- **Single-File Configuration ([`config.js`](config.js)):** Change your newspaper title, edition city, accent color, Google Drive folder, and Doc/Sheet IDs in one file—or generate it visually with the built-in **[Setup Wizard (`setup.html`)](setup.html)**.
- **5 Built-In Desk Templates + Unlimited Custom Topics:**
  - **Daily Morning Briefing** (`template: "briefing"` — Google Doc): Weather & global overview banner, lead story with drop cap, privacy-sanitized inbox links, health sidebar, and multi-column topic grids.
  - **Weekly Research & Reading Digest** (`template: "research"` — Google Doc): Part I research papers + Part II long-form essays with instant keyword search and filter pills.
  - **Health & Longevity Digest** (`template: "health"` — Google Doc): Clinical deep dives + full-width actionable summary table.
  - **Local Events Tracker** (`type: "events-sheet"` — Google Sheet): Interactive Cards, Timeline, and Table views with neighborhood priority zones, 24h "New" highlights, shortlisting, and Google Calendar / Maps export.
  - **Brand / Competitor Pulse** (`type: "pulse-sheet"` — Google Sheet): Daily organic sentiment score, day-over-day delta, 4-channel breakdown, Chart.js trend lines, competitor benchmarking, and notable mentions.
  - **Any Custom Topic Desk** (`template: "editorial"` via `desk.html?slug=<id>`): Add as many extra Google Doc desks as you want in `config.js` without writing any HTML or JavaScript.
- **Fast Live Sync:** Fetches directly from Google Docs (`export?format=md`) and Google Sheets (`export?format=xlsx` / `gviz`), caches today's live edition in `localStorage` for instant repeat loads, and renders each front-page desk progressively as it arrives.

---

## Launch Your Own Newspaper in 5 Minutes

### 1. Create Your Copy on GitHub
Click **Use this template** (or **Fork**) on `pranavtiwari/biscope-template` to create your own repository (e.g., `biscope` or `my-newspaper`).

> **Important:** Delete the [`CNAME`](CNAME) file in your copy unless you are connecting your own custom domain.

### 2. Share ONE Google Drive Folder
1. Create a folder in Google Drive (e.g., `My Newspaper`).
2. Share the **folder** as **Anyone with the link → Viewer** (all Docs & Sheets placed inside inherit view-only access automatically).
3. Inside that folder, create your Google Docs / Sheets named to match your desks (e.g., `Morning Briefing`, `Weekly Research`, `Health & Longevity`, `Local Events`, `Brand Pulse`) — or let your Gemini Scheduled Tasks create them for you.

### 3. Configure `config.js` (Right in GitHub — No Git or Doc IDs Needed)
Choose whichever method you prefer:
- **Option A — Interactive Setup Wizard (Easiest):**
  1. Open [biscope-template.primegraph.in/setup.html](https://biscope-template.primegraph.in/setup.html) *(runs 100% in your browser—nothing is sent to a server)*.
  2. Fill in your publication name, city, and paste your **Google Drive Folder URL** (no individual Doc/Sheet IDs needed!), then click **Copy `config.js`**.
  3. In your GitHub repo, open [`config.js`](config.js) → click the **Edit (pencil) icon** → select all & paste → click **Commit changes**.
- **Option B — Manual Edit on GitHub:** Copy [`config.example.js`](config.example.js) into [`config.js`](config.js) using GitHub's **Edit (pencil) icon**, paste your `driveFolderUrl`, adjust your desk names, and click **Commit changes**.

> **Automatic Drive Discovery & Prompt Generation:** As soon as you commit `config.js`, the included GitHub Action ([`sync-drive-folder.yml`](.github/workflows/sync-drive-folder.yml)) scans your shared Drive folder (zero API keys needed), maps every Doc & Sheet by desk name into `drive-manifest.js`, generates personalized ready-to-copy prompts (including your Drive folder URL and file links) in [`prompts/generated/`](prompts/generated/), and re-checks every 6 hours—so dropping a new Google Doc into that folder automatically creates a new page on your newspaper!

### 4. Enable GitHub Pages (and Actions)
1. In your repo, go to **Actions** and click **I understand my workflows, go ahead and enable them** (if prompted), then run **Sync Google Drive Folder & Prompts** once (or it runs automatically on your next `config.js` edit).
2. Go to **Settings → Pages**, set **Source** to **Deploy from a branch** (`main` / `/ (root)`), and click **Save**.
3. Your newspaper will be live in ~1 minute at `https://<your-username>.github.io/<your-repo-name>/` (or your custom domain if you add your own `CNAME`).

### 5. Automate Content With Gemini Scheduled Tasks
Open **`setup.html` on your own live site** (e.g. `https://<your-username>.github.io/<your-repo-name>/setup.html`) or [`prompts/generated/`](prompts/generated/) to copy prompts **already pre-filled with your Google Drive folder URL, exact Doc/Sheet titles, and direct file links** from `config.js` and `drive-manifest.js` (including a one-time **Bootstrap Drive Folder** prompt to create any missing files automatically). Static reference templates remain in [`prompts/README.md`](prompts/README.md). Schedule each prompt as a **Gemini Scheduled Action** with the Google Workspace / Drive extension enabled:

| Desk | Prompt Template | Target | Recommended Cadence |
| :--- | :--- | :--- | :--- |
| Daily Morning Briefing | [`prompts/01-daily-briefing.md`](prompts/01-daily-briefing.md) | Google Doc | Daily (morning) |
| Weekly Research Digest | [`prompts/02-weekly-research.md`](prompts/02-weekly-research.md) | Google Doc | Weekly (Sunday) |
| Health & Longevity | [`prompts/03-health-longevity.md`](prompts/03-health-longevity.md) | Google Doc | Weekly (Sunday) |
| Local Events Tracker | [`prompts/04-local-events.md`](prompts/04-local-events.md) | Google Sheet | 2–3× per week |
| Brand / Competitor Pulse | [`prompts/05-brand-pulse.md`](prompts/05-brand-pulse.md) | Google Sheet | Daily |

---

## Staying Up to Date

Repos created via **Use this template** receive updates from [`pranavtiwari/biscope-template`](https://github.com/pranavtiwari/biscope-template) automatically. The included [`sync-template.yml`](.github/workflows/sync-template.yml) workflow runs **every Monday** (or on demand via **Actions → Sync Upstream Template → Run workflow**) and opens or updates a Pull Request on the `sync/biscope-template` branch listing the upstream changes. If nothing changed upstream, no PR is opened.

- **Your configuration is never overwritten:** `config.js`, `drive-manifest.js`, `CNAME`, and `prompts/generated/` are always skipped.
- **Your own files are kept:** files you added yourself are never deleted.
- **Workflow files are skipped:** files in `.github/workflows/` are not synced because the default `GITHUB_TOKEN` cannot modify them. Copy upstream workflow changes manually if desired.
- **No secrets needed:** runs with the built-in `GITHUB_TOKEN`.

> **One-time setup:** Go to **Settings → Actions → General → Workflow permissions** and enable **Allow GitHub Actions to create and approve pull requests**. Without this, the workflow cannot open the update PR.

---

## Adding a Custom Topic Desk

No HTML changes are needed to add a new Google Doc desk. Add an entry to `desks` in `config.js`:

```js
{
  id: "climate",
  type: "doc",
  template: "editorial",
  name: "Climate & Energy",
  shortName: "Climate",
  kicker: "Energy & Policy Desk",
  subtitle: "Weekly grid, clean tech, and climate policy briefings.",
  description: "Grid, renewables, and climate policy briefings.",
  page: "desk.html?slug=climate",
  docId: "YOUR_GOOGLE_DOC_ID",
}
```

It will automatically appear in the sticky navigation bar, the Front Page section directory, and render as a full broadsheet at `desk.html?slug=climate`.

---

## Project Structure

| File | Purpose |
| :--- | :--- |
| [`config.js`](config.js) | Active newspaper configuration (edit this file) |
| [`config.example.js`](config.example.js) | Clean starter template for new forks |
| [`setup.html`](setup.html) | Interactive wizard to generate `config.js` & tailored Gemini prompts |
| [`index.html`](index.html) | Front Page broadsheet aggregating live desks |
| [`desk.html`](desk.html) | Universal Google Doc desk page (`desk.html?slug=<id>`) |
| [`events.html`](events.html) / [`app.js`](app.js) | Interactive Local Events Tracker (Google Sheet) |
| [`postman-pulse.html`](postman-pulse.html) / [`postman-pulse.js`](postman-pulse.js) | Brand & Competitor Sentiment Pulse (Google Sheet) |
| [`newspaper.js`](newspaper.js) / [`newspaper.css`](newspaper.css) | Shared live-sync engine, Markdown parser, and broadsheet design system |
| [`prompts/`](prompts/) | Copy-paste Gemini Scheduled Task prompts for all 5 desk templates |
| [`.github/workflows/sync-template.yml`](.github/workflows/sync-template.yml) | Weekly PR with upstream template updates (preserves your config) |
