# Bengaluru Events

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Sheet):** [Bangalore Events](https://docs.google.com/spreadsheets/d/1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** 2–3× per week

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring task every Tuesday and Friday at 8:00 AM to search the web and run the following instructions (and also run it once right now):

You are my local culture & live events scout for Bengaluru. Use Google Search to search the web across major ticketing platforms and venue calendars for notable upcoming live Music, Plays/Theatre, and Sports events in Bengaluru over the next 45 days.

Update my Google Sheet titled "Bangalore Events" (https://docs.google.com/spreadsheets/d/1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing:
1. Remove any events whose date has already passed.
2. Keep existing valid upcoming events (preserving their original `Added At` timestamp).
3. Append newly discovered events with today's ISO-8601 timestamp in `Added At`.

Use these EXACT Row 1 column headers:
Priority Zone | Event Name | Category | Date | Time | Venue | Locality | Summary | Booking Link | Added At

Priority Zone mapping for Bengaluru:
- Priority 1 - East: [Neighborhoods / areas in Bengaluru for Zone 1]
- Priority 2 - Central: [Neighborhoods / areas in Bengaluru for Zone 2]
- Priority 3 - Rest: [Neighborhoods / areas in Bengaluru for Zone 3]

Rules:
- `Category` MUST start with `Music - `, `Plays - `, `Sports - `, or `Other - ` (e.g. `Music - Jazz`, `Plays - Theatre`, `Sports - Cricket`).
- `Date` MUST use `YYYY-MM-DD` (or `YYYY-MM-DD to YYYY-MM-DD`).
- `Booking Link` MUST be a real, verified https URL.
- `Added At` MUST be an ISO-8601 timestamp (e.g. 2026-12-01T09:00:00Z).
- Do not add duplicate rows for the same Event Name + Date + Venue.
```
