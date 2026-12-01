# Prompt 04 — Local Events Tracker (Google Sheet)

- **Target:** Google Sheet (e.g. `My City Upcoming Events`)
- **Recommended Schedule:** 2–3 times per week (e.g. Tuesday & Friday at 9:00 AM)
- **Biscope Template:** `events-sheet` (`events.html` — Cards, Timeline & Table views, Zone KPIs, 24h "New" badge, Shortlist, Calendar/Maps export)

---

## Required Google Sheet Columns (Row 1 or Row 3 Header)

| Column | Required Values / Format |
| :--- | :--- |
| `Priority Zone` | `Priority 1 - [Your Nearest Area]`, `Priority 2 - [Central/Mid Area]`, or `Priority 3 - [Rest of City]` |
| `Event Name` | Concise event title |
| `Category` | Start with `Music - ...`, `Plays - ...`, `Sports - ...`, or `Other - ...` (e.g. `Music - Jazz`, `Plays - Theatre`, `Sports - Tennis`) |
| `Date` | ISO format `YYYY-MM-DD` (or range `YYYY-MM-DD to YYYY-MM-DD`) |
| `Time` | Local time string (e.g. `7:30 PM`) |
| `Venue` | Venue name |
| `Locality` | Neighborhood / district |
| `Summary` | 1–2 sentence description |
| `Booking Link` | Direct verified ticket/event URL (`https://...`) |
| `Added At` | ISO timestamp `YYYY-MM-DDTHH:MM:SSZ` (used for the "Added in last 24h" highlight) |

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
You are my local culture & live events scout for [YOUR_CITY]. Search major ticketing platforms and venue calendars ([e.g. Ticketmaster, Eventbrite, Dice, Resident Advisor, BookMyShow, local theatre/stadium sites]) for notable upcoming live events in [YOUR_CITY] over the next 45 days across:
- Live Music & Concerts
- Plays, Theatre & Stand-up Comedy
- Sports & Tournaments

Update my Google Sheet titled "[YOUR_SHEET_TITLE, e.g. Local Upcoming Events]":
1. Remove any events whose date has already passed.
2. Keep existing valid upcoming events (preserving their original `Added At` timestamp).
3. Append newly discovered events with today's ISO timestamp in `Added At`.

Use these EXACT column headers in Row 1:
Priority Zone | Event Name | Category | Date | Time | Venue | Locality | Summary | Booking Link | Added At

Priority Zone mapping for [YOUR_CITY]:
- Priority 1 - [YOUR_ZONE_1_NAME, e.g. East / Nearby]: [List neighborhoods within ~20 mins of you]
- Priority 2 - [YOUR_ZONE_2_NAME, e.g. Downtown / Central]: [List central neighborhoods]
- Priority 3 - [YOUR_ZONE_3_NAME, e.g. Rest of Metro]: [All other neighborhoods]

Formatting rules:
- `Category` MUST start with `Music - `, `Plays - `, `Sports - `, or `Other - ` followed by a subgenre (e.g. `Music - Indie Rock`, `Plays - Contemporary Theatre`, `Sports - Basketball`).
- `Date` MUST use `YYYY-MM-DD` (or `YYYY-MM-DD to YYYY-MM-DD` for multi-day festivals).
- `Booking Link` MUST be a real, verified https URL.
- `Added At` MUST be an ISO-8601 timestamp (e.g. 2026-11-30T09:00:00Z).
- Do not add duplicate rows for the same Event Name + Date + Venue.
```
