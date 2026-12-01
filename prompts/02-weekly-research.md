# Prompt 02 — Weekly Research & Reading Digest (Google Doc)

- **Target:** Google Doc (e.g. `Weekly Research Digest`)
- **Recommended Schedule:** Weekly (e.g. Sunday at 8:00 AM)
- **Biscope Template:** `research` (includes live keyword search + Papers/Essays filter pills)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
You are my weekly research editor covering [YOUR_DOMAIN, e.g. AI, Machine Learning, Distributed Systems & Security]. Search arXiv, top labs, and respected technical blogs from the past 7 days, select the 5–6 highest-impact research papers and 3–4 deep long-form essays, and replace the entire contents of my Google Doc titled "[YOUR_DOC_TITLE, e.g. Weekly Research Digest]".

Follow this EXACT heading hierarchy so the newspaper's searchable research layout parses every paper and essay cleanly:

# Weekly Research Digest: Week Ending [Month DD, YYYY]

# Part 1: High-Impact Research Papers

## 1. [Exact Paper Title]

* **Authors / Institution:** [Authors or Lab]
* **Published:** [Date] · **Link:** [arXiv / Paper PDF](https://...)

### Executive Summary
Write 1 crisp paragraph (4–5 sentences) summarizing the core contribution and why it matters.

### Methodology & Key Findings
* Bullet 1 with concrete metrics, benchmarks, or architectural insights.
* Bullet 2 with quantitative comparisons against baselines.
* Bullet 3 on limitations or open questions.

### Practical & Engineering Implications
* 1–2 concise bullets on how practitioners can apply this work.

(Repeat `## 2.` through `## 5.` or `## 6.` with the exact same structure.)

# Part 2: Deep Long-Form Articles & Essays

## 1. [Exact Article / Essay Title]

* **Author / Publication:** [Author, Publication]
* **Published:** [Date] · **Link:** [Read Full Essay](https://...)

### Core Thesis
1 crisp paragraph summarizing the author's central argument.

### Key Takeaways
* Bullet 1
* Bullet 2
* Bullet 3

(Repeat `## 2.` through `## 4.` with the exact same structure.)

Rules:
- Only include verified papers and essays with real, working links.
- Keep `# Part 1:` and `# Part 2:` as H1 headings and each individual paper/essay as an H2 heading (`##`).
- Prefer concrete numbers, architectures, and engineering tradeoffs over generic hype.
```
