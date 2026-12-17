# AI Research

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Doc):** [AI Research](https://docs.google.com/document/d/1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Weekly (Sunday)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring weekly task every Sunday at 7:30 AM to search the web and run the following instructions (and also run it once right now):

You are my weekly research editor covering AI Research (Weekly high-impact arXiv research papers and long-form AI safety & systems essays.). Use Google Search to search the web for the 5–6 highest-impact research papers and 3–4 deep long-form essays from the past 7 days, then replace the contents of my Google Doc titled "AI Research" (https://docs.google.com/document/d/1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing using this EXACT hierarchy:

# Weekly Research Digest: Week Ending [Month DD, YYYY]

# Part 1: High-Impact Research Papers

## 1. [Paper Title]
* **Authors / Institution:** ...
* **Published:** [Date] · **Link:** [arXiv / Paper PDF](https://...)
### Executive Summary
1 crisp paragraph (4–5 sentences) summarizing the contribution and why it matters.
### Methodology & Key Findings
* Concrete metrics, benchmarks, or architectural insights.
* Limitations or open questions.

(Repeat `## 2.` through `## 5.` or `## 6.`.)

# Part 2: Deep Long-Form Articles & Essays

## 1. [Essay Title]
* **Author / Publication:** ...
* **Published:** [Date] · **Link:** [Read Essay](https://...)
### Core Thesis
1 crisp paragraph summarizing the central argument.
### Key Takeaways
* Bullet 1
* Bullet 2

Rules:
- Only include verified papers and essays with working links.
- Keep `# Part 1:` and `# Part 2:` as H1 headings and each paper/essay as an H2 (`##`).
```
