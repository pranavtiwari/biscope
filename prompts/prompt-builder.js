/* ==========================================================================
   Biscope — Shared Prompt Builder (Browser & Node.js)
   ==========================================================================
   Generates ready-to-use Gemini Scheduled Task prompts from `config.js`
   (`window.BISCOPE_CONFIG`) and `drive-manifest.js`
   (`window.BISCOPE_DRIVE_MANIFEST`).

   Used by:
   - `setup.html` (live interactive prompt generator in the browser)
   - `scripts/generate-prompts.mjs` (GitHub Action writing `prompts/generated/`)
   ========================================================================== */

(function (root) {
  "use strict";

  function isValidDriveId(id) {
    return Boolean(id && !/^YOUR_/i.test(String(id).trim()));
  }

  function extractFolderId(input) {
    const val = String(input || "").trim();
    if (!val || /^YOUR_/i.test(val)) return "";
    const m = val.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
    if (m) return m[1];
    const idParam = val.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (idParam) return idParam[1];
    if (/^[a-zA-Z0-9_-]{10,}$/.test(val)) return val;
    return "";
  }

  function normalizeFolderUrl(rawUrl, manifest) {
    const raw = String(rawUrl || "").trim();
    const idFromUrl = extractFolderId(raw);
    if (idFromUrl) {
      return /^https?:\/\//i.test(raw)
        ? raw
        : `https://drive.google.com/drive/folders/${idFromUrl}`;
    }
    if (manifest && isValidDriveId(manifest.folderId)) {
      return `https://drive.google.com/drive/folders/${manifest.folderId}`;
    }
    return "";
  }

  function normalizeTitleKey(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function slugify(str) {
    return (
      String(str || "desk")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "desk"
    );
  }

  function findManifestFile(desk, isSheet, manifest) {
    const files =
      manifest && Array.isArray(manifest.files) ? manifest.files : [];
    const kind = isSheet ? "sheet" : "doc";
    const candidates = files.filter((f) => f && f.kind === kind);
    if (!candidates.length) return null;

    const names = [desk.driveTitle, desk.name, desk.shortName, desk.id, desk.slug]
      .filter(Boolean)
      .map(normalizeTitleKey)
      .filter(Boolean);

    for (const target of names) {
      const exact = candidates.find(
        (f) => normalizeTitleKey(f.title) === target
      );
      if (exact) return exact;
    }

    for (const target of names) {
      const partial = candidates.find((f) => {
        const ft = normalizeTitleKey(f.title);
        return ft.includes(target) || target.includes(ft);
      });
      if (partial) return partial;
    }

    for (const target of names) {
      const targetWords = target.split(" ").filter((w) => w.length > 2);
      if (!targetWords.length) continue;
      let best = null;
      let bestScore = 0;
      for (const f of candidates) {
        const fWords = new Set(normalizeTitleKey(f.title).split(" "));
        const score = targetWords.filter((w) => fWords.has(w)).length;
        if (score > bestScore) {
          bestScore = score;
          best = f;
        }
      }
      if (best && bestScore >= Math.min(2, targetWords.length)) return best;
    }

    return null;
  }

  function buildTargetUrl(kind, id) {
    if (!isValidDriveId(id)) return "";
    return kind === "sheet"
      ? `https://docs.google.com/spreadsheets/d/${id}/edit`
      : `https://docs.google.com/document/d/${id}/edit`;
  }

  function resolveDeskTarget(desk, manifest) {
    const type = desk.type || "doc";
    const isSheet =
      type === "events-sheet" || type === "pulse-sheet" || type === "sheet";
    const kind = isSheet ? "sheet" : "doc";
    const explicitId = isSheet ? desk.sheetId : desk.docId;
    const matched = findManifestFile(desk, isSheet, manifest);
    const id = isValidDriveId(explicitId)
      ? String(explicitId).trim()
      : matched && matched.id
      ? matched.id
      : "";

    let defaultTitle = desk.driveTitle || desk.name || desk.shortName || desk.id || "Untitled";
    if (
      !desk.driveTitle &&
      type === "pulse-sheet" &&
      !/history/i.test(defaultTitle)
    ) {
      defaultTitle = `${defaultTitle} History`;
    }

    const title = (matched && matched.title) || defaultTitle;
    const url = buildTargetUrl(kind, id);
    return { kind, id, title, url, matched: Boolean(matched) };
  }

  function describeTarget(target, folderUrl) {
    const typeLabel = target.kind === "sheet" ? "Google Sheet" : "Google Doc";
    if (target.url && folderUrl) {
      return `${typeLabel} titled "${target.title}" (${target.url}) inside the Google Drive folder ${folderUrl}`;
    }
    if (folderUrl) {
      return `${typeLabel} titled "${target.title}" inside the Google Drive folder ${folderUrl} (if it does not exist yet, create a new ${typeLabel} with this exact title inside that folder)`;
    }
    if (target.url) {
      return `${typeLabel} titled "${target.title}" (${target.url})`;
    }
    return `${typeLabel} titled "${target.title}" in your Biscope Google Drive folder`;
  }

  function getRecommendedCadence(desk) {
    const type = desk.type || "doc";
    const tpl = desk.template || "editorial";
    if (type === "events-sheet") return "2–3× per week";
    if (type === "pulse-sheet") return "Daily (e.g. 8:00 AM)";
    if (tpl === "briefing") return "Daily (e.g. 7:00 AM)";
    if (tpl === "portfolio") return "Daily (market open)";
    if (tpl === "research") return "Weekly (Sunday)";
    if (tpl === "health") return "Weekly (Sunday)";
    return "Weekly";
  }

  function getCompetitorList(desk) {
    const raw = Array.isArray(desk.competitors) ? desk.competitors : [];
    const list = raw
      .map((c) => {
        if (typeof c === "string") {
          const label = c.trim();
          return { key: `${slugify(label).replace(/-/g, "_")}_score`, label };
        }
        if (c && (c.label || c.key)) {
          const label = String(c.label || c.key).trim();
          const key = String(
            c.key || `${slugify(label).replace(/-/g, "_")}_score`
          ).trim();
          return { key, label };
        }
        return null;
      })
      .filter(Boolean);

    if (list.length) return list;
    return [
      { key: "competitor_1_score", label: "Competitor A" },
      { key: "competitor_2_score", label: "Competitor B" },
      { key: "competitor_3_score", label: "Competitor C" },
      { key: "competitor_4_score", label: "Competitor D" },
    ];
  }

  function getEventZoneLines(desk, city) {
    const zones =
      Array.isArray(desk.zones) && desk.zones.length
        ? desk.zones
        : [
            { label: "Priority 1 · Nearby" },
            { label: "Priority 2 · Central" },
            { label: "Priority 3 · Metro" },
          ];
    return zones
      .slice(0, 3)
      .map((z, idx) => {
        const label = String(z.label || z.shortLabel || z.match || `Priority ${idx + 1}`)
          .replace(/\s*·\s*/g, " - ");
        return `- ${label}: [Neighborhoods / areas in ${city} for Zone ${idx + 1}]`;
      })
      .join("\n");
  }

  function buildBootstrapPrompt(config, manifest) {
    const site = (config && config.site) || {};
    const desks = Array.isArray(config && config.desks) ? config.desks : [];
    const folderUrl = normalizeFolderUrl(site.driveFolderUrl, manifest);
    const folderDisplay = folderUrl || "[YOUR_SHARED_GOOGLE_DRIVE_FOLDER_URL]";

    const fileSpecs = desks
      .map((desk, idx) => {
        const target = resolveDeskTarget(desk, manifest);
        const typeLabel = target.kind === "sheet" ? "Google Sheet" : "Google Doc";
        const status = target.url
          ? `Already exists: ${target.url} (verify it sits in this folder and keep its exact title)`
          : `Create inside this folder with exact title "${target.title}"`;

        let initNote = `Initial content if newly created: \`# ${target.title}\``;
        if (desk.type === "events-sheet") {
          initNote =
            "Row 1 headers: `Priority Zone | Event Name | Category | Date | Time | Venue | Locality | Summary | Booking Link | Added At`";
        } else if (desk.type === "pulse-sheet") {
          const compKeys = getCompetitorList(desk)
            .map((c) => c.key)
            .join(" | ");
          initNote = `Row 1 headers: \`date | overall_score | mentions_count | confidence | pos_pct | neu_pct | neg_pct | news_blogs_score | dev_communities_score | review_sites_score | social_video_score | ${compKeys} | doing_well_json | doing_poorly_json | mentions_json\``;
        }

        return `${idx + 1}. **${typeLabel}:** \`${target.title}\`\n   - Status: ${status}\n   - ${initNote}`;
      })
      .join("\n\n");

    const configTemplate = {
      site: {
        title: site.title || "My Morning Chronicle",
        motto: site.motto || "Daily Briefing · Research · Vitality · Local Events",
        editionLabel: site.editionLabel || `${site.city || "Local"} Edition`,
        city: site.city || "San Francisco",
        readerName: site.readerName || "Reader",
        locale: site.locale || "en-US",
        accentColor: site.accentColor || "#b5381b",
        driveFolderUrl: folderDisplay,
      },
      frontPage: (config && config.frontPage) || {
        leadDesk: (desks[0] && desks[0].id) || "biscope",
        secondaryDesk: (desks[1] && desks[1].id) || "",
        featureDesks: desks.slice(2, 5).map((d) => d.id),
      },
      desks: desks.map((desk) => {
        const target = resolveDeskTarget(desk, manifest);
        const clean = { ...desk };
        delete clean.fallback;
        if (target.kind === "sheet") {
          clean.sheetId = target.id || `REPLACE_WITH_SHEET_ID_FOR_${target.title}`;
          delete clean.docId;
        } else {
          clean.docId = target.id || `REPLACE_WITH_DOC_ID_FOR_${target.title}`;
          delete clean.sheetId;
        }
        return clean;
      }),
    };

    const configJsonBlock = JSON.stringify(configTemplate, null, 2);

    return `You are setting up the Google Drive workspace for my personal newspaper "${site.title || "My Newspaper"}" (${site.city || "Local Edition"}).

Target Google Drive folder: ${folderDisplay}

STEP 1 — Create or verify all section files directly inside that folder:
Check that folder and ensure ALL of the following Google Docs and Google Sheets exist directly inside it with the exact titles below (create any missing files inside that folder and set Row 1 headers for Sheets; do not overwrite existing populated files):

${fileSpecs || "1. (No desks configured yet.)"}

STEP 2 — Create (or update) a Google Doc titled "Biscope Config" directly inside the SAME folder:
Replace its contents with ONLY the JSON below inside a \`\`\`json code block, substituting every \`REPLACE_WITH_DOC_ID_FOR_...\` and \`REPLACE_WITH_SHEET_ID_FOR_...\` placeholder with the actual Google Doc/Sheet ID from Step 1 (the long ID between \`/d/\` and \`/edit\` in each file's URL):

\`\`\`json
${configJsonBlock}
\`\`\`

STEP 3 — Reply to me in this chat:
- Confirm every file sits inside ${folderDisplay} (so the folder's "Anyone with the link → Viewer" sharing applies to all of them automatically).
- Put the direct URL of the **"Biscope Config"** Google Doc right at the top of your reply so I can paste it into https://biscope.primegraph.in/setup.html to open my personal newspaper.`;
  }

  function buildDeskPrompt(desk, config, manifest, options) {
    const opts = options || {};
    const site = (config && config.site) || {};
    const city = desk.weatherLabel || desk.city || site.city || "San Francisco";
    const reader = opts.readerName || site.readerName || "Alex";
    const folderUrl = normalizeFolderUrl(site.driveFolderUrl, manifest);
    const target = resolveDeskTarget(desk, manifest);
    const targetClause = describeTarget(target, folderUrl);

    const type = desk.type || "doc";
    const tpl = desk.template || "editorial";

    if (type === "events-sheet") {
      const zoneLines = getEventZoneLines(desk, city);
      return `You are my local culture & live events scout for ${city}. Search major ticketing platforms and venue calendars for notable upcoming live Music, Plays/Theatre, and Sports events in ${city} over the next 45 days.

Update my ${targetClause}:
1. Remove any events whose date has already passed.
2. Keep existing valid upcoming events (preserving their original \`Added At\` timestamp).
3. Append newly discovered events with today's ISO-8601 timestamp in \`Added At\`.

Use these EXACT Row 1 column headers:
Priority Zone | Event Name | Category | Date | Time | Venue | Locality | Summary | Booking Link | Added At

Priority Zone mapping for ${city}:
${zoneLines}

Rules:
- \`Category\` MUST start with \`Music - \`, \`Plays - \`, \`Sports - \`, or \`Other - \` (e.g. \`Music - Jazz\`, \`Plays - Theatre\`, \`Sports - Cricket\`).
- \`Date\` MUST use \`YYYY-MM-DD\` (or \`YYYY-MM-DD to YYYY-MM-DD\`).
- \`Booking Link\` MUST be a real, verified https URL.
- \`Added At\` MUST be an ISO-8601 timestamp (e.g. 2026-12-01T09:00:00Z).
- Do not add duplicate rows for the same Event Name + Date + Venue.`;
    }

    if (type === "pulse-sheet") {
      const brand = desk.brandName || desk.name || "YourBrand";
      const comps = getCompetitorList(desk);
      const compNames = comps.map((c) => c.label).join(", ");
      const compKeys = comps.map((c) => c.key).join(" | ");
      return `You are a market intelligence analyst tracking organic public sentiment for ${brand} vs. ${compNames} across four channels:
1. News & Blogs
2. Developer / User Communities (Reddit, Hacker News, GitHub Discussions, forums)
3. Review Sites (G2, Capterra, Trustpilot, Product Hunt)
4. Social & Video (X/Twitter, YouTube, LinkedIn public posts)

Exclude official marketing press releases and sponsored content—focus only on organic sentiment from the past 24–72 hours.

Append ONE row for today's date (YYYY-MM-DD) to my ${targetClause} using these EXACT Row 1 columns:
date | overall_score | mentions_count | confidence | pos_pct | neu_pct | neg_pct | news_blogs_score | dev_communities_score | review_sites_score | social_video_score | ${compKeys} | doing_well_json | doing_poorly_json | mentions_json

Rules:
- If a row for today's date already exists, update it in place instead of duplicating it.
- \`overall_score\`, channel scores, and competitor scores are on a \`-100\` to \`+100\` scale (blank if insufficient mentions); \`pos_pct + neu_pct + neg_pct = 100\`.
- \`doing_well_json\` and \`doing_poorly_json\`: valid single-line JSON arrays of 2–3 objects \`[{"title":"...","count":5,"summary":"..."}]\`.
- \`mentions_json\`: valid single-line JSON array of 5–8 verified links \`[{"score":45,"title":"...","url":"https://...","meta":"Channel · takeaway"}]\`. Never invent URLs.`;
    }

    if (tpl === "briefing") {
      const rawBeats =
        opts.beats ||
        "Geopolitics, Markets & AI, Hacker News, Sports";
      const beats = String(rawBeats)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const beatBlocks = beats
        .map(
          (b) =>
            `### ${b}\n\n* **[Story 1 Headline] (**[Source](https://...)): First paragraph of a detailed summary with concrete facts.\n* Continuation paragraph of the same story (plain bullet, no bold headline).\n* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.\n* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.`
        )
        .join("\n\n");

      return `You are my personal morning newspaper editor. Research today's latest news (last 24 hours) and REPLACE the entire contents of my ${targetClause} with today's briefing (no leftover text from previous days). My newspaper website parses the exact Markdown headings below, so follow this OUTPUT FORMAT CONTRACT strictly:

### Good Morning, ${reader}!

**[Full Weekday, DD Month YYYY | HH:MM AM TZ — ${city}]**

* **Local Weather**: Concise 1–2 sentence forecast for ${city} today (current temp, high/low, sky, rain chance) with source links.
* **Global Overview**: 2–3 sentence synthesis of today's top developments with source links.

### Daily Investigative News Digest

#### Lead Story: [Headline of today's single biggest story]

3–5 full paragraphs of deep analysis with inline source links: core facts, numbers, actors, arguments/counterarguments, why it matters, and what to watch next.

#### Quick Hits Across Core Topics

* **[Topic]**: 1–2 sentence headline-level item with source link.
* **[Topic]**: 1–2 sentence headline-level item with source link.
(6–9 quick hits)

${beatBlocks}

### Health & Longevity

* **[Recent Study 1] (**[Source](https://...)): 2–3 sentences with concrete findings and effect sizes.
* **[Recent Study 2] (**[Source](https://...)): 2–3 sentences.

Formatting rules:
- The very first line of the doc MUST be \`### Good Morning, ${reader}!\`. Do NOT add any title line such as \`# Morning Briefing…\` above it.
- The date line must be bold and start with the weekday name.
- Use the labels \`Local Weather\` and \`Global Overview\` EXACTLY, with the colon OUTSIDE the bold (\`**Local Weather**:\`). Do not rename them and do not add a separate "Overview" heading.
- The Lead Story MUST be a \`#### Lead Story:\` sub-heading inside \`### Daily Investigative News Digest\`. Never make "Lead Story" its own \`###\` section.
- Inside topic sections, every line must be a top-level \`* \` bullet: no \`####\` sub-headings, no nested bullets, no plain paragraphs. Extra paragraphs of a story are plain bullets directly after its bold headline bullet.
- Use \`###\` for all top-level sections and \`####\` ONLY for "Lead Story" and "Quick Hits". Never use \`#\` or \`##\`.
- \`### Health & Longevity\` must always be the LAST section (it renders in the sidebar).
- Use only real, verified news from the past 24–48 hours with working inline hyperlinks. Do NOT include personal email subjects, senders, or private data in the public doc.`;
    }

    if (tpl === "research") {
      const focus =
        desk.subtitle ||
        "high-impact arXiv research papers and deep long-form technical essays";
      return `You are my weekly research editor covering ${desk.name || "Research"} (${focus}). Find the 5–6 highest-impact research papers and 3–4 deep long-form essays from the past 7 days and replace the contents of my ${targetClause} using this EXACT hierarchy:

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

(Repeat \`## 2.\` through \`## 5.\` or \`## 6.\`.)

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
- Keep \`# Part 1:\` and \`# Part 2:\` as H1 headings and each paper/essay as an H2 (\`##\`).`;
    }

    if (tpl === "health") {
      const focus =
        desk.subtitle ||
        "midlife longevity, metabolic health, cardiovascular risk, sleep, and strength";
      return `You are an evidence-based preventive medicine editor focusing on ${focus}. Select 3 recent peer-reviewed clinical studies or meta-analyses and replace my ${targetClause} using this EXACT Markdown structure:

# VITALITY & LONGEVITY DIGEST
**Edition Date:** [Month DD, YYYY] · Evidence-Based Science Review

# FEATURE ARTICLE 1: [SHORT UPPERCASE CATEGORY]
## [[Exact Study Title]](https://pubmed.ncbi.nlm.nih.gov/...)
**Source:** [Journal Name, Year] · [Primary Institution]
* **The Study:** 3–4 sentences describing cohort size, design, follow-up, and endpoints.
* **Key Findings:** 3–4 sentences with exact effect sizes, hazard ratios, or confidence intervals.
* **Actionable Protocol:** 2–3 concrete practical takeaways and caveats.

(Repeat for \`# FEATURE ARTICLE 2: [CATEGORY]\` and \`# FEATURE ARTICLE 3: [CATEGORY]\`.)

# ACTIONABLE LONGEVITY SUMMARY
| Domain | Biomarker / Habit | Evidence-Based Target | Primary Study |
| :--- | :--- | :--- | :--- |
| [Domain 1] | [Marker] | [Target] | [Journal, Year] |

Rules:
- Never fabricate studies, DOIs, or PubMed links; every study must have a verified URL.
- Keep \`# FEATURE ARTICLE 1..3:\` and \`# ACTIONABLE LONGEVITY SUMMARY\` as H1 headings and each study title as H2 (\`##\`).`;
    }

    if (tpl === "portfolio") {
      return `You are my markets and portfolio analyst for ${desk.name || "Portfolio Advice"} (${desk.subtitle || "daily market overview, SIP guidance, and portfolio decision table"}). Research today's latest market action and replace the entire contents of my ${targetClause} using this EXACT H1 Markdown structure:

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
* **In \`Acc\` Zone:** ...
* **In \`OK\` Zone:** ...

# Portfolio Decision Table
| Ticker | 1 day % | CMP | SL | AccLo | AccHi | PB | cost | action | SL delta | PB dist |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [TICKER] | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | Acc | 0.00 | 0.00% |

Rules:
- Keep all six H1 headings (\`#\`) intact so the broadsheet layout and interactive \`action\` table filters render cleanly.`;
    }

    // Generic / custom editorial desk (`template: "editorial"` or any custom doc)
    const topicDesc = desk.subtitle || desk.description || `curated briefings on ${desk.name}`;
    return `You are my dedicated editor for the "${desk.name}" desk (${topicDesc}). Research the latest verified developments from the past 7 days and replace the entire contents of my ${targetClause} using this Markdown structure:

### Lead Dispatch — [Compelling Headline of Top Development]

**[Edition Date — ${city}]**

Write 2 crisp paragraphs (3–4 sentences each) synthesizing the most important development in ${desk.name} with inline source links like ([Source](https://...)).

### [Sub-Topic 1]

* **[Story 1 Headline] (**[Source](https://...)): 3–4 sentences with concrete facts, figures, and implications.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 3 Headline] (**[Source](https://...)): 3–4 sentences.

### [Sub-Topic 2]

* **[Story 1 Headline] (**[Source](https://...)): 3–4 sentences.
* **[Story 2 Headline] (**[Source](https://...)): 3–4 sentences.

### Key Takeaways & What to Watch

* **[Takeaway 1]:** 1–2 sentences.
* **[Takeaway 2]:** 1–2 sentences.

Rules:
- Use only verified, recent developments with working hyperlinks.
- Keep the first \`###\` section as the lead narrative (it renders with a broadsheet drop cap) and subsequent \`###\` sections as topic grids.`;
  }

  function buildAllPrompts(config, manifest, options) {
    const cfg = config || {};
    const site = cfg.site || {};
    const desks = Array.isArray(cfg.desks) ? cfg.desks : [];
    const folderUrl = normalizeFolderUrl(site.driveFolderUrl, manifest);

    const entries = [
      {
        id: "__bootstrap__",
        slug: "00-bootstrap-drive-folder",
        title: "Bootstrap Drive Folder",
        shortTitle: "0. Bootstrap Folder",
        kind: "bootstrap",
        cadence: "One-time setup",
        targetTitle: folderUrl ? "All configured Drive files" : "Google Drive folder",
        targetUrl: folderUrl,
        folderUrl,
        prompt: buildBootstrapPrompt(cfg, manifest),
      },
    ];

    desks.forEach((desk, index) => {
      const target = resolveDeskTarget(desk, manifest);
      const id = desk.id || desk.slug || slugify(desk.name || `desk-${index + 1}`);
      const num = String(index + 1).padStart(2, "0");
      entries.push({
        id,
        slug: `${num}-${slugify(id)}`,
        title: desk.name || id,
        shortTitle: desk.shortName || desk.name || id,
        kind: target.kind,
        template: desk.template || desk.type || "editorial",
        cadence: getRecommendedCadence(desk),
        targetTitle: target.title,
        targetUrl: target.url,
        folderUrl,
        prompt: buildDeskPrompt(desk, cfg, manifest, options),
      });
    });

    return entries;
  }

  function formatAllPromptsMarkdown(config, manifest, options) {
    const site = (config && config.site) || {};
    const entries = buildAllPrompts(config, manifest, options);
    const folderUrl = normalizeFolderUrl(site.driveFolderUrl, manifest);

    const header = [
      `# ${site.title || "Biscope"} — Generated Gemini Scheduled Task Prompts`,
      "",
      folderUrl
        ? `- **Google Drive Folder:** ${folderUrl}`
        : "- **Google Drive Folder:** *(not yet configured in `config.js`)*",
      `- **Edition City:** ${site.city || "N/A"}`,
      "",
      "---",
      "",
    ].join("\n");

    const sections = entries
      .map((entry) => {
        const targetLine = entry.targetUrl
          ? `- **Target (${entry.kind === "bootstrap" ? "Drive Folder" : entry.kind === "sheet" ? "Google Sheet" : "Google Doc"}):** [${entry.targetTitle}](${entry.targetUrl})`
          : `- **Target:** \`${entry.targetTitle}\``;
        return [
          `## ${entry.title}`,
          "",
          `- **Recommended Cadence:** ${entry.cadence}`,
          targetLine,
          "",
          "```text",
          entry.prompt,
          "```",
          "",
        ].join("\n");
      })
      .join("\n");

    return header + sections;
  }

  root.BiscopePromptBuilder = {
    isValidDriveId,
    extractFolderId,
    normalizeFolderUrl,
    resolveDeskTarget,
    getRecommendedCadence,
    buildBootstrapPrompt,
    buildDeskPrompt,
    buildAllPrompts,
    formatAllPromptsMarkdown,
  };
})(typeof window !== "undefined" ? window : globalThis);
