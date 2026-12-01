# Biscope

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Doc):** [Biscope](https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Daily (e.g. 7:00 AM)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
You are my personal morning newspaper editor. Research today's latest news (last 24 hours) and replace the entire contents of my Google Doc titled "Biscope" (https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing with today's briefing using this EXACT Markdown structure:

### Good Morning, Alex!

**[Weekday, DD Month YYYY | HH:MM AM — Bengaluru]**

* **Local Weather**: Concise forecast for Bengaluru today (high/low, conditions) with source links.
* **Global Overview**: 2–3 sentence synthesis of today's top developments with source links.

### Geopolitics

* **Lead Editorial — [Headline] (**[Source](https://...)): 4–5 sentence analytical lead story.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Markets & AI

* **[Story 1 Headline] (**[Source](https://...)): 3–4 sentences with concrete facts.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Hacker News

* **[Story 1 Headline] (**[Source](https://...)): 3–4 sentences with concrete facts.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Sports

* **[Story 1 Headline] (**[Source](https://...)): 3–4 sentences with concrete facts.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Health & Longevity

* **[Recent Study 1] (**[Source](https://...)): 2–3 sentences with concrete findings.
* **[Recent Study 2] (**[Source](https://...)): 2–3 sentences.

Rules:
- Use only real, verified news from the past 24–48 hours with working hyperlinks.
- Keep `### Good Morning` first and `### Health & Longevity` last (it renders in the sidebar).
- Do NOT include personal email subjects or private data in the public doc.
```
