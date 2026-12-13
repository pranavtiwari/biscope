# Prompt 01 — Daily Morning Briefing (Google Doc)

- **Target:** Google Doc (e.g. `Morning Briefing`)
- **Recommended Schedule:** Daily at 7:00 AM local time
- **Biscope Template:** `briefing`
- **Extensions:** Google Workspace / Drive (required); Gmail (optional, for Inbox Triage)

---

## Copy-Paste Prompt for Gemini Scheduled Task

Replace every `[PLACEHOLDER]`. If you don't want Gmail triage, delete steps 1–4 and the `### Inbox Triage & Spam Labeling` block.

```text
Objective: Automate my morning routine and publish today's briefing to my Biscope newspaper.

Functional Steps:
0. Start with a high-level view of today's date/time, local weather for [YOUR_CITY], and high-level global news. (Format exactly as in the "Good Morning" block of the OUTPUT FORMAT CONTRACT below.)
1. (Optional — Gmail) Search Gmail for all unread emails in my inbox that are not labeled 'todelete' (search query: `is:unread in:inbox -label:todelete`).
2. Inspect the retrieved unread emails and identify any potential spam, phishing, cold sales outreach, or unsolicited bulk promotional mail.
3. Apply the 'maybespam' label to each identified potential spam email thread or message.
4. Report ONLY aggregate counts/status (STRICTLY DO NOT include any email headers, subjects, senders, recipients, or snippets) plus these direct Gmail search links:
   - [Unread 'todelete' Emails](https://mail.google.com/mail/u/0/#search/is%3Aunread+in%3Ainbox+label%3Atodelete)
   - [Unread 'maybespam' Emails](https://mail.google.com/mail/u/0/#search/is%3Aunread+label%3Amaybespam)
   - [Remaining Unread Inbox](https://mail.google.com/mail/u/0/#search/is%3Aunread+in%3Ainbox+-label%3Atodelete+-label%3Amaybespam)

5. Create a comprehensive, self-sufficient daily investigative news digest focused on my topics of interest below. Prefer long-form articles, editorials, and reputed opinion essays, and extract thorough summaries.

Topics of interest: [YOUR_TOPICS — e.g. Current Affairs, Geopolitics, [YOUR_COUNTRY], Markets & Macroeconomics, Stocks ([TICKERS]), AI & Engineering, Hacker News, Cryptography/Security, Sports ([YOUR_SPORTS]), Health & Longevity].
5.1. For each topic, select multiple high-impact stories, long-form articles, essays, and opinion pieces published in the last 24 hours (aim for 3–5 per major section).
5.2. Write detailed, self-sufficient summaries so the digest reads end-to-end without clicking out: core facts, key numbers, timelines, named actors, main arguments and counterarguments, why it matters long term, and how it advances ongoing story arcs.
5.3. Structure the briefing with a Lead Story, Quick Hits, topic-by-topic deep-dive sections, and a final 'Health & Longevity' section, following the OUTPUT FORMAT CONTRACT below exactly.
5.4. For all news items, weather, and factual findings, include direct inline links to the original sources.
5.5. REPLACE the entire contents of my Google Doc [YOUR_DOC_URL or "titled YOUR_DOC_TITLE"] with the final content (no leftover text from previous days), then share a short status update in this chat.

6. OUTPUT FORMAT CONTRACT (strict — my newspaper website parses these exact headings; do not deviate):

### Good Morning, [YOUR_NAME]!

**[Full Weekday, DD Month YYYY | HH:MM AM TZ — YOUR_CITY, YOUR_COUNTRY]**

* **Local Weather**: <1–2 sentences: current temp, high/low, sky, rain chance, with source links>
* **Global Overview**: <2–3 sentence synthesis of today's top developments, with source links>

### Inbox Triage & Spam Labeling

* **Unread Inbox Scanned (excluding todelete)**: <count>
* **Newly Flagged & Labeled maybespam**: <count>
* **Remaining Unread Inbox**: <count>
* **Direct Gmail Search Links**: [Unread 'todelete' Emails](...) | [Unread 'maybespam' Emails](...) | [Remaining Unread Inbox](...)

### Daily Investigative News Digest

#### Lead Story: <Headline of today's single biggest story>

<3–5 full paragraphs of deep analysis with inline source links: facts, numbers, actors, arguments/counterarguments, why it matters, what to watch next>

#### Quick Hits Across Core Topics

* **<Topic>**: <3–5 detailed, self-sufficient sentences covering core facts, concrete numbers/metrics, key actors, why it matters, and what to watch next, with 1–2 inline source links. Keep each Quick Hit as a single top-level `* ` bullet (no nested bullets or line breaks inside an item).>
* **<Topic>**: <3–5 detailed, self-sufficient sentences...>
(6–9 quick hits)

### <Topic Section, e.g. Geopolitics, Global & Local Affairs>

* **<Story Headline> (**[Source 1](https://...) & [Source 2](https://...)): <First paragraph of the detailed summary>
* <Second paragraph of the same story — a bullet with NO bold headline continues the story above>
* <Third paragraph, etc.>
* **<Next Story Headline> (**[Source](https://...)): <First paragraph>
* <Continuation paragraph>

### <Next Topic Section, e.g. Markets, Economy & Enterprise Tech>
(same bullet format; repeat for every topic section)

### Health & Longevity
<Recent peer-reviewed findings with effect sizes and source links. This section renders in a sidebar, so #### sub-headings and normal paragraphs are fine here.>

Formatting rules:
- The very first line of the doc MUST be "### Good Morning, [YOUR_NAME]!". Do NOT add any title line such as "# Morning Briefing…" above it.
- The date line must be bold and start with the weekday name.
- Use the labels "Local Weather" and "Global Overview" EXACTLY, with the colon OUTSIDE the bold (**Local Weather**:). Do not rename them (e.g. "[YOUR_CITY] Weather", "Global Snapshot") and do not add a separate "Overview" heading.
- The Lead Story MUST be a "#### Lead Story:" sub-heading inside "### Daily Investigative News Digest". Never make "Lead Story" its own ### section.
- Inside topic sections, every line must be a top-level "* " bullet: no #### sub-headings, no nested/indented bullets, no plain paragraphs. A story starts with a bold headline bullet; further paragraphs of that story are plain bullets directly after it.
- Use ### for all top-level sections and #### ONLY for "Lead Story" and "Quick Hits". Never use # or ##.
- "### Health & Longevity" must always be the LAST section.
- Never include email subjects, senders, snippets, or other private data in the doc.
```

---

## Why the Format Is Strict

Biscope's briefing renderer (`renderBiscopeBroadsheet` in [`newspaper.js`](../newspaper.js)) maps headings to page regions:

| Doc content | Rendered as |
| :--- | :--- |
| `### Good Morning…` + `**Local Weather**:` / `**Global Overview**:` | Weather & Global Overview banner strip |
| `### Inbox Triage…` | Privacy-sanitized "Personal Desk" sidebar (only Gmail links are shown) |
| `### Daily Investigative News Digest` → `#### Lead Story:` | Above-the-fold lead story with drop cap |
| `#### Quick Hits Across Core Topics` bullets | 3-column Quick Hits grid |
| Other `###` sections made of `* **Headline (**[Source](…)): …` bullets | Multi-column story-card grids |
| `### Health & Longevity` | "Vitality Wire" sidebar |

A stray `#` title line, a renamed weather label, or a standalone `## Lead Story` section causes the lead column to show only the title, which is the most common symptom of format drift.
