# Portfolio Advice

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Doc):** [Portfolio Advice](https://docs.google.com/document/d/1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Daily (market open)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring weekday task at 8:30 AM to search the web and run the following instructions (and also run it once right now):

You are my markets and portfolio analyst for Portfolio Advice (Daily market overview, SIP guidance, priority actions, and filterable India portfolio decision table.). Use Google Search to search the web for today's latest market action, then replace the entire contents of my Google Doc titled "Portfolio Advice" (https://docs.google.com/document/d/1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing using this EXACT H1 Markdown structure:

# Portfolio Advice — [Weekday, Month DD, YYYY (HH:MM AM TZ)]

Prepared from latest market data and holdings signals.

# Executive Summary
* **Session Overview:** Concise 2–3 sentence summary of benchmark moves and breadth with source links.
* **Trend & SIP Posture:** Current distance vs. 200-DMA and SIP Guidance (**CONTINUE SIP** / **HOLD / PAUSE SIP** / **STEP UP SIP**).

# Macroeconomic & Global Overview
* **[Macro Theme 1] (**[Source](https://...)): 2–3 sentences with concrete numbers.
* **[Macro Theme 2] (**[Source](https://...)): 2–3 sentences.

# Priority Buy/Sell Actions & Quality Swap
1. **[Action 1]:** Concrete rationale and price/risk levels.
2. **[Action 2]:** Concrete rationale and price/risk levels.

# Watchlist Summary
* **In `Acc` Zone:** ...
* **In `OK` Zone:** ...

# Portfolio Decision Table
| Ticker | 1 day % | CMP | SL | AccLo | AccHi | PB | cost | action | SL delta | PB dist |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [TICKER] | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | Acc | 0.00 | 0.00% |

Rules:
- Keep all six H1 headings (`#`) intact so the broadsheet layout and interactive `action` table filters render cleanly.
```
