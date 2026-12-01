/* ==========================================================================
   Biscope — Example Configuration (Folder-Only Starter Template)
   ==========================================================================
   You only need ONE link: your shared Google Drive folder URL!
   1. Share your Google Drive folder as "Anyone with the link -> Viewer".
   2. Paste its URL into `site.driveFolderUrl` below.
   3. Name your Google Docs / Sheets inside that folder to match your desk
      names below (the Gemini Scheduled Task prompts in `prompts/` do this
      automatically).
   4. Commit `config.js` on GitHub — the included GitHub Action automatically
      discovers every Doc & Sheet in your folder and maps them by name!

   Bonus: With `autoDiscoverDesks: true`, any extra Google Doc you drop into
   that Drive folder automatically becomes a new newspaper desk page!
   ========================================================================== */

window.BISCOPE_CONFIG = {
  site: {
    title: "The Morning Chronicle",
    motto: "World Dispatch · Research · Vitality · Local Events · Brand Pulse",
    editionLabel: "San Francisco Edition",
    city: "San Francisco",
    locale: "en-US", // e.g. "en-US", "en-GB", "en-IN"
    accentColor: "#b5381b",
    driveFolderUrl: "https://drive.google.com/drive/folders/YOUR_DRIVE_FOLDER_ID",
    autoDiscoverDesks: true, // Any extra Google Doc in the folder auto-creates a page
  },

  frontPage: {
    leadDesk: "briefing",
    secondaryDesk: "research",
    featureDesks: ["health", "events", "pulse"],
  },

  desks: [
    // 1. Daily Morning Briefing (matches Google Doc titled "Morning Briefing" in your folder)
    {
      id: "briefing",
      type: "doc",
      template: "briefing",
      name: "Morning Briefing",
      shortName: "Briefing",
      kicker: "World & Morning Dispatch",
      subtitle:
        "Daily briefing covering local weather, world news, markets, technology, security, and sports.",
      description:
        "Daily morning briefing, local weather, world news & custom beats.",
      page: "desk.html?slug=briefing",
      weatherLabel: "San Francisco",
      sanitizeInbox: true,
    },

    // 2. Weekly Research Digest (matches Google Doc titled "Weekly Research" in your folder)
    {
      id: "research",
      type: "doc",
      template: "research",
      name: "Weekly Research",
      shortName: "Research",
      kicker: "Science & Technology Desk",
      subtitle:
        "Weekly high-impact research papers and long-form essays with full-text search.",
      description:
        "Weekly research papers and long-form essays with keyword search.",
      page: "desk.html?slug=research",
    },

    // 3. Health & Longevity (matches Google Doc titled "Health & Longevity" or "Health and Longevity")
    {
      id: "health",
      type: "doc",
      template: "health",
      name: "Health & Longevity",
      shortName: "Health",
      kicker: "Vitality & Science Desk",
      subtitle:
        "Evidence-based longevity science, clinical studies, and actionable health benchmarks.",
      description:
        "Evidence-based longevity science and clinical takeaways.",
      page: "desk.html?slug=health",
    },

    // 4. Local Events Tracker (matches Google Sheet titled "Local Events" in your folder)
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
      gid: "0",
      city: "San Francisco",
      zones: [
        { match: "Priority 1", shortLabel: "P1 · Nearby", label: "Priority 1 · Nearby" },
        { match: "Priority 2", shortLabel: "P2 · Downtown", label: "Priority 2 · Downtown" },
        { match: "Priority 3", shortLabel: "P3 · Metro", label: "Priority 3 · Metro" },
      ],
    },

    // 5. Brand / Competitor Pulse (matches Google Sheet titled "Brand Pulse" or "Brand Pulse History")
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
      brandName: "YourBrand",
      competitors: [
        { key: "competitor_1_score", label: "Competitor A", color: "#6d28d9" },
        { key: "competitor_2_score", label: "Competitor B", color: "#9a5204" },
        { key: "competitor_3_score", label: "Competitor C", color: "#166534" },
        { key: "competitor_4_score", label: "Competitor D", color: "#1e40af" },
      ],
    },
  ],
};
