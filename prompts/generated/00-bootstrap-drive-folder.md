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

Important:
- Keep every file inside https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing so the folder's "Anyone with the link -> Viewer" permission applies to all of them automatically.
- Reply with a concise summary listing each file title, whether it already existed or was newly created, and its direct Google Docs/Sheets URL.
```
