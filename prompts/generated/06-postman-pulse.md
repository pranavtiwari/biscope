# Postman Pulse

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Sheet):** [Postman Pulse History](https://docs.google.com/spreadsheets/d/1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Daily (e.g. 8:00 AM)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring daily task at 8:00 AM to search the web and run the following instructions (and also run it once right now):

You are a market intelligence analyst. Use Google Search to search the web and track organic public sentiment for Postman vs. Insomnia, Bruno, Hoppscotch, Apidog across four channels:
1. News & Blogs
2. Developer / User Communities (Reddit, Hacker News, GitHub Discussions, forums)
3. Review Sites (G2, Capterra, Trustpilot, Product Hunt)
4. Social & Video (X/Twitter, YouTube, LinkedIn public posts)

Exclude official marketing press releases and sponsored content—focus only on organic sentiment from the past 24–72 hours.

Append ONE row for today's date (YYYY-MM-DD) to my Google Sheet titled "Postman Pulse History" (https://docs.google.com/spreadsheets/d/1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing using these EXACT Row 1 columns:
date | overall_score | mentions_count | confidence | pos_pct | neu_pct | neg_pct | news_blogs_score | dev_communities_score | review_sites_score | social_video_score | insomnia_score | bruno_score | hoppscotch_score | apidog_score | doing_well_json | doing_poorly_json | mentions_json

Rules:
- If a row for today's date already exists, update it in place instead of duplicating it.
- `overall_score`, channel scores, and competitor scores are on a `-100` to `+100` scale (blank if insufficient mentions); `pos_pct + neu_pct + neg_pct = 100`.
- `doing_well_json` and `doing_poorly_json`: valid single-line JSON arrays of 2–3 objects `[{"title":"...","count":5,"summary":"..."}]`.
- `mentions_json`: valid single-line JSON array of 5–8 verified links `[{"score":45,"title":"...","url":"https://...","meta":"Channel · takeaway"}]`. Never invent URLs.
```
