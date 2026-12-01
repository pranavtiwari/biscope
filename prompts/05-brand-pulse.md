# Prompt 05 — Brand & Competitor Pulse (Google Sheet)

- **Target:** Google Sheet (e.g. `Brand Pulse History`)
- **Recommended Schedule:** Daily (e.g. 8:00 AM)
- **Biscope Template:** `pulse-sheet` (`postman-pulse.html` — Sentiment score, Day-over-Day delta, Mix of Mentions, 4-channel breakdown, Chart.js historical trend, Competitor benchmarking, and Notable Mentions)

---

## Required Google Sheet Columns (Row 1 Header)

`date` | `overall_score` | `mentions_count` | `confidence` | `pos_pct` | `neu_pct` | `neg_pct` | `news_blogs_score` | `dev_communities_score` | `review_sites_score` | `social_video_score` | `<competitor_1_key>` | `<competitor_2_key>` | `<competitor_3_key>` | `<competitor_4_key>` | `doing_well_json` | `doing_poorly_json` | `mentions_json`

> Make sure the competitor column names (e.g. `jira_score`, `asana_score`, `shortcut_score`, `height_score`) match the `key` values in `config.js`!

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
You are a market intelligence analyst tracking organic public sentiment for [YOUR_BRAND] and its key competitors: [COMPETITOR_1], [COMPETITOR_2], [COMPETITOR_3], and [COMPETITOR_4].

Search public discussions from the past 24–72 hours across four channels:
1. News & Blogs (tech press, Substack, industry blogs)
2. Developer / User Communities (Reddit, Hacker News, GitHub Discussions, forums)
3. Review Sites (G2, Capterra, Trustpilot, Product Hunt)
4. Social & Video (X/Twitter, YouTube, LinkedIn public posts)

Exclude official marketing press releases and sponsored content—focus only on organic user and analyst sentiment.

Append ONE new row for today's date (YYYY-MM-DD) to my Google Sheet titled "[YOUR_SHEET_TITLE, e.g. Brand Pulse History]" using these EXACT column headers:

- `date`: Today's date in `YYYY-MM-DD`
- `overall_score`: Net organic sentiment for [YOUR_BRAND] on a `-100` to `+100` scale
- `mentions_count`: Integer count of distinct organic mentions analyzed
- `confidence`: `high`, `medium`, or `low` based on mention volume and channel diversity
- `pos_pct`, `neu_pct`, `neg_pct`: Percentages summing to `100`
- `news_blogs_score`, `dev_communities_score`, `review_sites_score`, `social_video_score`: Channel sentiment scores (`-100` to `+100`, or blank if no data)
- `[competitor_1_key]`, `[competitor_2_key]`, `[competitor_3_key]`, `[competitor_4_key]`: Net sentiment (`-100` to `+100`, or blank if insufficient mentions) for each competitor
- `doing_well_json`: Valid JSON array of 2–3 objects:
  `[{"title":"Theme title","count":5,"summary":"1-2 sentence synthesis of what users are praising."}]`
- `doing_poorly_json`: Valid JSON array of 2–3 objects:
  `[{"title":"Pain point title","count":4,"summary":"1-2 sentence synthesis of recurring complaints or friction."}]`
- `mentions_json`: Valid JSON array of 5–8 notable verified links:
  `[{"score":45,"title":"Post or article title","url":"https://...","meta":"Reddit · r/example · 1-sentence takeaway"}]`

Rules:
- Ensure `doing_well_json`, `doing_poorly_json`, and `mentions_json` are strictly valid single-line JSON arrays (double quotes, no markdown fences).
- Never invent URLs—every item in `mentions_json` must be a real, verified link found during research.
- If a row for today's date already exists, update it in place instead of creating a duplicate.
```
