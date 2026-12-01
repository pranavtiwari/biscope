/* ==========================================================================
   Biscope — Active Site Configuration
   ==========================================================================
   Edit this single file (or use setup.html) to customize your personal
   newspaper: title, edition city, Google Drive folder, topics/desks, and
   Google Doc / Google Sheet IDs.

   New to Biscope? Copy config.example.js -> config.js or open setup.html
   in your browser to generate a ready-to-paste config.js interactively.
   ========================================================================== */

window.BISCOPE_CONFIG = {
  site: {
    title: "The Primegraph Chronicle",
    motto: "World Dispatch · Markets · AI Research · Vitality · Bengaluru · Postman Pulse",
    editionLabel: "Bengaluru Edition",
    city: "Bengaluru",
    locale: "en-IN",
    accentColor: "#b5381b",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing",
  },

  frontPage: {
    leadDesk: "biscope",
    secondaryDesk: "portfolio",
    featureDesks: ["ai-research", "health", "events"],
  },

  desks: [
    {
      id: "biscope",
      type: "doc",
      template: "briefing",
      name: "Biscope",
      shortName: "Biscope",
      kicker: "World & Morning Dispatch",
      subtitle:
        "Daily morning briefing covering Bengaluru weather, inbox triage, global geopolitics, markets, tech, security, and sports.",
      description:
        "Morning briefing, weather, inbox triage, world news & quick hits.",
      page: "biscope.html",
      docId: "1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg",
      fallback: "data/biscope.md",
      weatherLabel: "Bengaluru",
      sanitizeInbox: true,
    },
    {
      id: "portfolio",
      type: "doc",
      template: "portfolio",
      name: "Portfolio Advice",
      shortName: "Portfolio",
      kicker: "Markets & Wealth Desk",
      subtitle:
        "Daily market overview, SIP guidance, priority actions, and filterable India portfolio decision table.",
      description:
        "Market overview, SIP guidance, priority actions & India decision table.",
      page: "portfolio.html",
      docId: "1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w",
      fallback: "data/portfolio-advice.md",
    },
    {
      id: "ai-research",
      type: "doc",
      template: "research",
      name: "AI Research",
      shortName: "AI Research",
      kicker: "Science & AI Desk",
      subtitle:
        "Weekly high-impact arXiv research papers and long-form AI safety & systems essays.",
      description:
        "Weekly high-impact arXiv papers and long-form AI safety essays.",
      page: "ai-research.html",
      docId: "1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM",
      fallback: "data/ai-research.md",
    },
    {
      id: "health",
      type: "doc",
      template: "health",
      name: "Health & Longevity",
      shortName: "Health & Longevity",
      kicker: "Vitality & Science Desk",
      subtitle:
        "Evidence-based midlife longevity science, clinical deep dives, and actionable health benchmarks.",
      description:
        "Evidence-based midlife longevity science and clinical takeaways.",
      page: "health.html",
      docId: "1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo",
      fallback: "data/health-and-longevity.md",
    },
    {
      id: "events",
      type: "events-sheet",
      name: "Bengaluru Events",
      shortName: "Bengaluru Events",
      kicker: "City Culture & Listings",
      subtitle:
        "Curated guide to live performances, concerts, plays, and sports prioritized by location.",
      description:
        "Interactive live tracker for concerts, theatre, and sports by zone.",
      page: "events.html",
      sheetId: "1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q",
      gid: "0",
      fallback: "data/fallback-events.json",
      city: "Bengaluru",
      zones: [
        { match: "Priority 1", shortLabel: "P1 · East", label: "Priority 1 · East" },
        { match: "Priority 2", shortLabel: "P2 · Central", label: "Priority 2 · Central" },
        { match: "Priority 3", shortLabel: "P3 · Rest", label: "Priority 3 · Rest" },
      ],
    },
    {
      id: "postman-pulse",
      type: "pulse-sheet",
      name: "Postman Pulse",
      shortName: "Postman Pulse",
      kicker: "Developer Market Intelligence",
      subtitle:
        "Daily organic sentiment, themes, and competitor benchmarking across developer channels.",
      description:
        "Developer market intelligence, sentiment trends & competitor tracking.",
      page: "postman-pulse.html",
      sheetId: "1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ",
      fallback: "data/postman-pulse-fallback.json",
      brandName: "Postman",
      competitors: [
        { key: "insomnia_score", label: "Insomnia", color: "#6d28d9" },
        { key: "bruno_score", label: "Bruno", color: "#9a5204" },
        { key: "hoppscotch_score", label: "Hoppscotch", color: "#166534" },
        { key: "apidog_score", label: "Apidog", color: "#1e40af" },
      ],
    },
  ],
};
