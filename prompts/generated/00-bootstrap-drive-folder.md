# Bootstrap Drive Folder

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Drive Folder):** [All configured Drive files](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** One-time setup

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
You are setting up the Google Drive workspace for my personal newspaper "The Primegraph Chronicle" (Bengaluru).

Target Google Drive folder: https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing

STEP 1 — Create or verify all section files directly inside that folder:
Check that folder and ensure ALL of the following Google Docs and Google Sheets exist directly inside it with the exact titles below (create any missing files inside that folder and set Row 1 headers for Sheets; do not overwrite existing populated files):

1. **Google Doc:** `Biscope`
   - Status: Already exists: https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit (verify it sits in this folder and keep its exact title)
   - Initial content if newly created: `# Biscope`

2. **Google Doc:** `Portfolio Advice`
   - Status: Already exists: https://docs.google.com/document/d/1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w/edit (verify it sits in this folder and keep its exact title)
   - Initial content if newly created: `# Portfolio Advice`

3. **Google Doc:** `AI Research`
   - Status: Already exists: https://docs.google.com/document/d/1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM/edit (verify it sits in this folder and keep its exact title)
   - Initial content if newly created: `# AI Research`

4. **Google Doc:** `Health and Longevity`
   - Status: Already exists: https://docs.google.com/document/d/1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo/edit (verify it sits in this folder and keep its exact title)
   - Initial content if newly created: `# Health and Longevity`

5. **Google Sheet:** `Bangalore Events`
   - Status: Already exists: https://docs.google.com/spreadsheets/d/1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q/edit (verify it sits in this folder and keep its exact title)
   - Row 1 headers: `Priority Zone | Event Name | Category | Date | Time | Venue | Locality | Summary | Booking Link | Added At`

6. **Google Sheet:** `Postman Pulse History`
   - Status: Already exists: https://docs.google.com/spreadsheets/d/1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ/edit (verify it sits in this folder and keep its exact title)
   - Row 1 headers: `date | overall_score | mentions_count | confidence | pos_pct | neu_pct | neg_pct | news_blogs_score | dev_communities_score | review_sites_score | social_video_score | insomnia_score | bruno_score | hoppscotch_score | apidog_score | doing_well_json | doing_poorly_json | mentions_json`

STEP 2 — Create (or update) a Google Doc titled "Biscope Config" directly inside the SAME folder:
Replace its contents with ONLY the JSON below inside a ```json code block, substituting every `REPLACE_WITH_DOC_ID_FOR_...` and `REPLACE_WITH_SHEET_ID_FOR_...` placeholder with the actual Google Doc/Sheet ID from Step 1 (the long ID between `/d/` and `/edit` in each file's URL):

```json
{
  "site": {
    "title": "The Primegraph Chronicle",
    "motto": "World Dispatch · Markets · AI Research · Vitality · Bengaluru · Postman Pulse",
    "editionLabel": "Bengaluru Edition",
    "city": "Bengaluru",
    "readerName": "Reader",
    "locale": "en-IN",
    "accentColor": "#b5381b",
    "driveFolderUrl": "https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing"
  },
  "frontPage": {
    "leadDesk": "biscope",
    "secondaryDesk": "portfolio",
    "featureDesks": [
      "ai-research",
      "health",
      "events"
    ]
  },
  "desks": [
    {
      "id": "biscope",
      "type": "doc",
      "template": "briefing",
      "name": "Biscope",
      "shortName": "Biscope",
      "kicker": "World & Morning Dispatch",
      "subtitle": "Daily morning briefing covering Bengaluru weather, inbox triage, global geopolitics, markets, tech, security, and sports.",
      "description": "Morning briefing, weather, inbox triage, world news & quick hits.",
      "page": "biscope.html",
      "docId": "1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg",
      "weatherLabel": "Bengaluru",
      "sanitizeInbox": true
    },
    {
      "id": "portfolio",
      "type": "doc",
      "template": "portfolio",
      "name": "Portfolio Advice",
      "shortName": "Portfolio",
      "kicker": "Markets & Wealth Desk",
      "subtitle": "Daily market overview, SIP guidance, priority actions, and filterable India portfolio decision table.",
      "description": "Market overview, SIP guidance, priority actions & India decision table.",
      "page": "portfolio.html",
      "docId": "1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w"
    },
    {
      "id": "ai-research",
      "type": "doc",
      "template": "research",
      "name": "AI Research",
      "shortName": "AI Research",
      "kicker": "Science & AI Desk",
      "subtitle": "Weekly high-impact arXiv research papers and long-form AI safety & systems essays.",
      "description": "Weekly high-impact arXiv papers and long-form AI safety essays.",
      "page": "ai-research.html",
      "docId": "1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM"
    },
    {
      "id": "health",
      "type": "doc",
      "template": "health",
      "name": "Health & Longevity",
      "shortName": "Health & Longevity",
      "kicker": "Vitality & Science Desk",
      "subtitle": "Evidence-based midlife longevity science, clinical deep dives, and actionable health benchmarks.",
      "description": "Evidence-based midlife longevity science and clinical takeaways.",
      "page": "health.html",
      "docId": "1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo"
    },
    {
      "id": "events",
      "type": "events-sheet",
      "name": "Bengaluru Events",
      "shortName": "Bengaluru Events",
      "kicker": "City Culture & Listings",
      "subtitle": "Curated guide to live performances, concerts, plays, and sports prioritized by location.",
      "description": "Interactive live tracker for concerts, theatre, and sports by zone.",
      "page": "events.html",
      "sheetId": "1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q",
      "gid": "0",
      "city": "Bengaluru",
      "zones": [
        {
          "match": "Priority 1",
          "shortLabel": "P1 · East",
          "label": "Priority 1 · East"
        },
        {
          "match": "Priority 2",
          "shortLabel": "P2 · Central",
          "label": "Priority 2 · Central"
        },
        {
          "match": "Priority 3",
          "shortLabel": "P3 · Rest",
          "label": "Priority 3 · Rest"
        }
      ]
    },
    {
      "id": "postman-pulse",
      "type": "pulse-sheet",
      "name": "Postman Pulse",
      "shortName": "Postman Pulse",
      "kicker": "Developer Market Intelligence",
      "subtitle": "Daily organic sentiment, themes, and competitor benchmarking across developer channels.",
      "description": "Developer market intelligence, sentiment trends & competitor tracking.",
      "page": "postman-pulse.html",
      "sheetId": "1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ",
      "brandName": "Postman",
      "competitors": [
        {
          "key": "insomnia_score",
          "label": "Insomnia",
          "color": "#6d28d9"
        },
        {
          "key": "bruno_score",
          "label": "Bruno",
          "color": "#9a5204"
        },
        {
          "key": "hoppscotch_score",
          "label": "Hoppscotch",
          "color": "#166534"
        },
        {
          "key": "apidog_score",
          "label": "Apidog",
          "color": "#1e40af"
        }
      ]
    }
  ]
}
```

STEP 3 — Reply to me in this chat:
- Confirm every file sits inside https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing (so the folder's "Anyone with the link → Viewer" sharing applies to all of them automatically).
- Put the direct URL of the **"Biscope Config"** Google Doc right at the top of your reply so I can paste it into https://biscope.primegraph.in/setup.html to open my personal newspaper.
```
