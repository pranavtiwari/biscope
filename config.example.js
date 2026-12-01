/* ==========================================================================
   Biscope — Example Configuration (Starter Template)
   ==========================================================================
   Copy this file to `config.js` (or use `setup.html` to generate it) and
   fill in your own newspaper title, city, Google Drive folder URL, and
   Google Doc / Google Sheet IDs.

   IMPORTANT: Share each Google Doc and Google Sheet with
   "Anyone with the link -> Viewer" so your static GitHub Pages site can
   fetch live exports directly in the browser (no backend or API keys needed).

   You can enable/disable any desk, reorder them, or add brand-new custom
   Google Doc desks by pointing `page` to `desk.html?slug=<your-id>`.
   ========================================================================== */

window.BISCOPE_CONFIG = {
  site: {
    title: "The Morning Chronicle",
    motto: "World Dispatch · Research · Vitality · Local Events · Brand Pulse",
    editionLabel: "San Francisco Edition",
    city: "San Francisco",
    locale: "en-US", // e.g. "en-US", "en-GB", "en-IN"
    accentColor: "#b5381b", // Any CSS hex color for kickers, links, and active tabs
    driveFolderUrl: "https://drive.google.com/drive/folders/YOUR_DRIVE_FOLDER_ID",
  },

  frontPage: {
    // Primary large left column (recommended: your daily briefing doc)
    leadDesk: "briefing",
    // Secondary right column next to lead story (supports any doc or pulse desk)
    secondaryDesk: "research",
    // Three-column feature desks strip below the fold
    featureDesks: ["health", "events", "pulse"],
  },

  desks: [
    // 1. Daily Morning Briefing (Google Doc)
    {
      id: "briefing",
      type: "doc",
      template: "briefing", // Renders weather/overview banner, lead story, sidebars & topic grids
      name: "Morning Briefing",
      shortName: "Briefing",
      kicker: "World & Morning Dispatch",
      subtitle:
        "Daily briefing covering local weather, world news, markets, technology, security, and sports.",
      description:
        "Daily morning briefing, local weather, world news & custom beats.",
      page: "desk.html?slug=briefing",
      docId: "YOUR_DAILY_BRIEFING_DOC_ID",
      weatherLabel: "San Francisco",
      sanitizeInbox: true, // Strips personal email subjects/senders if an Inbox section is present
    },

    // 2. Weekly Research & Reading Digest (Google Doc)
    {
      id: "research",
      type: "doc",
      template: "research", // Renders searchable Part I Papers + Part II Essays with filter pills
      name: "Weekly Research",
      shortName: "Research",
      kicker: "Science & Technology Desk",
      subtitle:
        "Weekly high-impact research papers and long-form essays with full-text search.",
      description:
        "Weekly research papers and long-form essays with keyword search.",
      page: "desk.html?slug=research",
      docId: "YOUR_WEEKLY_RESEARCH_DOC_ID",
    },

    // 3. Health & Longevity Digest (Google Doc)
    {
      id: "health",
      type: "doc",
      template: "health", // Renders clinical deep dives + actionable summary table
      name: "Health & Longevity",
      shortName: "Health",
      kicker: "Vitality & Science Desk",
      subtitle:
        "Evidence-based longevity science, clinical studies, and actionable health benchmarks.",
      description:
        "Evidence-based longevity science and clinical takeaways.",
      page: "desk.html?slug=health",
      docId: "YOUR_HEALTH_LONGEVITY_DOC_ID",
    },

    // 4. Local Events Tracker (Google Sheet)
    {
      id: "events",
      type: "events-sheet",
      name: "Local Events",
      shortName: "Local Events",
      kicker: "City Culture & Listings",
      subtitle:
        "Curated guide to upcoming concerts, theatre, exhibitions, and sports prioritized by neighborhood.",
      description:
        "Interactive live tracker for concerts, theatre, and sports by zone.",
      page: "events.html",
      sheetId: "YOUR_LOCAL_EVENTS_SHEET_ID",
      gid: "0",
      city: "San Francisco",
      zones: [
        { match: "Priority 1", shortLabel: "P1 · Nearby", label: "Priority 1 · Nearby" },
        { match: "Priority 2", shortLabel: "P2 · Downtown", label: "Priority 2 · Downtown" },
        { match: "Priority 3", shortLabel: "P3 · Metro", label: "Priority 3 · Metro" },
      ],
    },

    // 5. Brand / Competitor Pulse (Google Sheet)
    {
      id: "pulse",
      type: "pulse-sheet",
      name: "Brand Pulse",
      shortName: "Brand Pulse",
      kicker: "Market & Sentiment Intelligence",
      subtitle:
        "Daily organic sentiment, themes, and competitor benchmarking across public channels.",
      description:
        "Market intelligence, sentiment trends & competitor tracking.",
      page: "postman-pulse.html",
      sheetId: "YOUR_BRAND_PULSE_SHEET_ID",
      brandName: "YourBrand",
      competitors: [
        { key: "competitor_1_score", label: "Competitor A", color: "#6d28d9" },
        { key: "competitor_2_score", label: "Competitor B", color: "#9a5204" },
        { key: "competitor_3_score", label: "Competitor C", color: "#166534" },
        { key: "competitor_4_score", label: "Competitor D", color: "#1e40af" },
      ],
    },

    // Example: Add any custom Google Doc topic desk (no HTML changes needed!)
    // {
    //   id: "climate",
    //   type: "doc",
    //   template: "editorial", // Clean multi-section broadsheet for any markdown Google Doc
    //   name: "Climate & Energy",
    //   shortName: "Climate",
    //   kicker: "Energy & Policy Desk",
    //   subtitle: "Weekly grid, clean tech, and climate policy intelligence.",
    //   description: "Grid, renewables, and climate policy briefings.",
    //   page: "desk.html?slug=climate",
    //   docId: "YOUR_CUSTOM_TOPIC_DOC_ID",
    // },
  ],
};
