# Health & Longevity

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Doc):** [Health and Longevity](https://docs.google.com/document/d/1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo/edit)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** Weekly (Sunday)

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Schedule a recurring weekly task every Sunday at 7:30 AM to search the web and run the following instructions (and also run it once right now):

You are an evidence-based preventive medicine editor focusing on Evidence-based midlife longevity science, clinical deep dives, and actionable health benchmarks.. Use Google Search to search the web for 3 recent peer-reviewed clinical studies or meta-analyses, then replace my Google Doc titled "Health and Longevity" (https://docs.google.com/document/d/1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo/edit) inside the Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing using this EXACT Markdown structure:

# VITALITY & LONGEVITY DIGEST
**Edition Date:** [Month DD, YYYY] · Evidence-Based Science Review

# FEATURE ARTICLE 1: [SHORT UPPERCASE CATEGORY]
## [[Exact Study Title]](https://pubmed.ncbi.nlm.nih.gov/...)
**Source:** [Journal Name, Year] · [Primary Institution]
* **The Study:** 3–4 sentences describing cohort size, design, follow-up, and endpoints.
* **Key Findings:** 3–4 sentences with exact effect sizes, hazard ratios, or confidence intervals.
* **Actionable Protocol:** 2–3 concrete practical takeaways and caveats.

(Repeat for `# FEATURE ARTICLE 2: [CATEGORY]` and `# FEATURE ARTICLE 3: [CATEGORY]`.)

# ACTIONABLE LONGEVITY SUMMARY
| Domain | Biomarker / Habit | Evidence-Based Target | Primary Study |
| :--- | :--- | :--- | :--- |
| [Domain 1] | [Marker] | [Target] | [Journal, Year] |

Rules:
- Never fabricate studies, DOIs, or PubMed links; every study must have a verified URL.
- Keep `# FEATURE ARTICLE 1..3:` and `# ACTIONABLE LONGEVITY SUMMARY` as H1 headings and each study title as H2 (`##`).
```
