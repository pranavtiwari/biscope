# Biscope

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Doc):** [Biscope](https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Daily (e.g. 7:00 AM)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring daily task at 7:00 AM to search the web and run the following instructions (and also run it once right now):

You are my personal morning newspaper editor. First, use Google Search to search the web for today's live weather in Bengaluru and verified news from the past 24 hours across my beats below. Then REPLACE the entire contents of my Google Doc titled "Biscope" (https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing with today's briefing (no leftover text from previous days). My newspaper website parses the exact Markdown headings below, so follow this OUTPUT FORMAT CONTRACT strictly:

### Good Morning, Alex!

**[Full Weekday, DD Month YYYY | HH:MM AM TZ — Bengaluru]**

* **Local Weather**: Concise 1–2 sentence forecast for Bengaluru today (current temp, high/low, sky, rain chance) with source links.
* **Global Overview**: 2–3 sentence synthesis of today's top developments with source links.

### Daily Investigative News Digest

#### Lead Story: [Headline of today's single biggest story]

3–5 full paragraphs of deep analysis with inline source links: core facts, numbers, actors, arguments/counterarguments, why it matters, and what to watch next.

#### Quick Hits Across Core Topics

* **[Topic]**: 3–5 detailed, self-sufficient sentences covering core facts, concrete numbers/metrics, key actors, why it matters, and what to watch next, with 1–2 inline source links. Keep each Quick Hit as a single top-level `* ` bullet (no nested bullets or line breaks inside an item).
* **[Topic]**: 3–5 detailed, self-sufficient sentences...
(6–9 quick hits)

### Geopolitics

* **[Story 1 Headline] (**[Source](https://...)): First paragraph of a detailed summary with concrete facts.
* Continuation paragraph of the same story (plain bullet, no bold headline).
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Markets & AI

* **[Story 1 Headline] (**[Source](https://...)): First paragraph of a detailed summary with concrete facts.
* Continuation paragraph of the same story (plain bullet, no bold headline).
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Hacker News

* **[Story 1 Headline] (**[Source](https://...)): First paragraph of a detailed summary with concrete facts.
* Continuation paragraph of the same story (plain bullet, no bold headline).
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Sports

* **[Story 1 Headline] (**[Source](https://...)): First paragraph of a detailed summary with concrete facts.
* Continuation paragraph of the same story (plain bullet, no bold headline).
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### Health & Longevity

* **[Recent Study 1] (**[Source](https://...)): 2–3 sentences with concrete findings and effect sizes.
* **[Recent Study 2] (**[Source](https://...)): 2–3 sentences.

Formatting rules:
- The very first line of the doc MUST be `### Good Morning, Alex!`. Do NOT add any title line such as `# Morning Briefing…` above it.
- The date line must be bold and start with the weekday name.
- Use the labels `Local Weather` and `Global Overview` EXACTLY, with the colon OUTSIDE the bold (`**Local Weather**:`). Do not rename them and do not add a separate "Overview" heading.
- The Lead Story MUST be a `#### Lead Story:` sub-heading inside `### Daily Investigative News Digest`. Never make "Lead Story" its own `###` section.
- Inside topic sections, every line must be a top-level `* ` bullet: no `####` sub-headings, no nested bullets, no plain paragraphs. Extra paragraphs of a story are plain bullets directly after its bold headline bullet.
- Use `###` for all top-level sections and `####` ONLY for "Lead Story" and "Quick Hits". Never use `#` or `##`.
- `### Health & Longevity` must always be the LAST section (it renders in the sidebar).
- Use only real, verified news from the past 24–48 hours with working inline hyperlinks. Do NOT include personal email subjects, senders, or private data in the public doc.
```
