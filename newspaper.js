/* ==========================================================================
   The Primegraph Chronicle — Shared Live-Sync & Editorial Rendering Engine
   ========================================================================== */

(function () {
  "use strict";

  const DEFAULT_CONFIG = {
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
          "Daily morning briefing covering local weather, world news, markets, tech, security, and sports.",
        description: "Morning briefing, weather, inbox triage, world news & quick hits.",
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
        subtitle: "Market overview, SIP guidance, priority actions & decision table.",
        description: "Market overview, SIP guidance, priority actions & India decision table.",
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
        subtitle: "Weekly high-impact arXiv papers and long-form essays.",
        description: "Weekly high-impact arXiv papers and long-form AI safety essays.",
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
        subtitle: "Evidence-based longevity science and clinical takeaways.",
        description: "Evidence-based midlife longevity science and clinical takeaways.",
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
        subtitle: "Interactive live tracker for concerts, theatre, and sports by zone.",
        description: "Interactive live tracker for concerts, theatre, and sports by zone.",
        page: "events.html",
        sheetId: "1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q",
        gid: "0",
        fallback: "data/fallback-events.json",
        city: "Bengaluru",
      },
      {
        id: "postman-pulse",
        type: "pulse-sheet",
        name: "Postman Pulse",
        shortName: "Postman Pulse",
        kicker: "Developer Market Intelligence",
        subtitle: "Developer market intelligence, sentiment trends & competitor tracking.",
        description: "Developer market intelligence, sentiment trends & competitor tracking.",
        page: "postman-pulse.html",
        sheetId: "1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ",
        fallback: "data/postman-pulse-fallback.json",
        brandName: "Postman",
      },
    ],
  };

  function isValidDriveId(id) {
    return Boolean(id && !/^YOUR_/i.test(String(id).trim()));
  }

  function normalizeTitleKey(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  const DEFAULT_DRIVE_PROXY_URL = "https://biscope-drive-folder-proxy.pranavtiwari.workers.dev";

  function getDriveProxyUrl(overrideUrl) {
    const raw =
      overrideUrl ||
      (typeof window !== "undefined" && window.BISCOPE_DRIVE_PROXY_URL) ||
      (typeof window !== "undefined" &&
        window.BISCOPE_CONFIG &&
        window.BISCOPE_CONFIG.site &&
        window.BISCOPE_CONFIG.site.driveProxyUrl) ||
      DEFAULT_DRIVE_PROXY_URL;
    return String(raw || "").trim().replace(/\/+$/, "");
  }

  function extractDriveFolderId(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const m = s.match(/\/folders\/([a-zA-Z0-9_-]{10,120})/);
    if (m) return m[1];
    const q = s.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
    if (q) return q[1];
    if (/^[a-zA-Z0-9_-]{10,120}$/.test(s) && isValidDriveId(s)) return s;
    return "";
  }

  function extractHostedConfigId() {
    if (typeof window === "undefined" || !window.location) return "";
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get("c") || params.get("config") || "").trim();
      if (!raw) return "";
      const docMatch = raw.match(/\/document\/d\/([a-zA-Z0-9_-]{10,})/);
      if (docMatch) return docMatch[1];
      if (/^[a-zA-Z0-9_-]{10,}$/.test(raw)) return raw;
    } catch {
      // ignore URL parsing errors
    }
    return "";
  }

  function extractHostedFolderId() {
    if (typeof window === "undefined" || !window.location) return "";
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get("f") || params.get("folder") || "").trim();
      if (!raw) return "";
      return extractDriveFolderId(raw);
    } catch {
      // ignore URL parsing errors
    }
    return "";
  }

  const HOSTED_CONFIG_ID = extractHostedConfigId();
  const HOSTED_FOLDER_ID = extractHostedFolderId();
  let HOSTED_CONFIG_ERROR = "";

  function withConfigParam(url) {
    if ((!HOSTED_CONFIG_ID && !HOSTED_FOLDER_ID) || !url) return url;
    if (/^(https?:|mailto:|#)/i.test(url)) return url;
    const [base, hash] = String(url).split("#");
    const [pathPart, queryPart] = base.split("?");
    const params = new URLSearchParams(queryPart || "");
    if (HOSTED_CONFIG_ID) params.set("c", HOSTED_CONFIG_ID);
    else if (HOSTED_FOLDER_ID) params.set("f", HOSTED_FOLDER_ID);
    return `${pathPart}?${params.toString()}${hash ? `#${hash}` : ""}`;
  }

  let MANIFEST_FILES =
    window.BISCOPE_DRIVE_MANIFEST && Array.isArray(window.BISCOPE_DRIVE_MANIFEST.files)
      ? window.BISCOPE_DRIVE_MANIFEST.files
      : [];

  function findManifestFile(raw, isSheet) {
    const kind = isSheet ? "sheet" : "doc";
    const candidates = MANIFEST_FILES.filter((f) => f && f.kind === kind);
    if (!candidates.length) return null;

    const names = [raw.driveTitle, raw.name, raw.shortName, raw.id, raw.slug]
      .filter(Boolean)
      .map(normalizeTitleKey)
      .filter(Boolean);

    // 1. Exact normalized title match
    for (const target of names) {
      const exact = candidates.find((f) => normalizeTitleKey(f.title) === target);
      if (exact) return exact;
    }

    // 2. Substring / prefix match (e.g. "Postman Pulse" -> "Postman Pulse History")
    for (const target of names) {
      const partial = candidates.find((f) => {
        const ft = normalizeTitleKey(f.title);
        return ft.includes(target) || target.includes(ft);
      });
      if (partial) return partial;
    }

    // 3. Token overlap match (e.g. "Bengaluru Events" -> "Bangalore Events")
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
      if (best && bestScore >= 1) return best;
    }

    return null;
  }

  function normalizeDesk(raw, index, hostedMode) {
    const slug = raw.id || raw.slug || `desk-${index + 1}`;
    const type = raw.type || (raw.sheetId ? "events-sheet" : "doc");
    const isSheet = type !== "doc";
    const gid = raw.gid || "0";

    let docId = raw.docId || "";
    let sheetId = raw.sheetId || "";
    if (!isSheet && !isValidDriveId(docId)) {
      const matched = findManifestFile(raw, false);
      if (matched) docId = matched.id;
    } else if (isSheet && !isValidDriveId(sheetId)) {
      const matched = findManifestFile(raw, true);
      if (matched) sheetId = matched.id;
    }

    const isHtmlFile = type === "html-file" || type === "html";
    let fileId = raw.fileId || (isHtmlFile ? raw.docId : "") || "";

    if (isHtmlFile && !isValidDriveId(fileId)) {
      const matched = MANIFEST_FILES.find(
        (f) =>
          f.kind === "html" &&
          (normalizeTitleKey(f.title.replace(/\.html?$/i, "")) === normalizeTitleKey(raw.name || raw.id) ||
            normalizeTitleKey(f.title) === normalizeTitleKey(raw.name || raw.id))
      );
      if (matched) fileId = matched.id;
    }

    const sourceUrl =
      raw.sourceUrl ||
      (isHtmlFile && isValidDriveId(fileId)
        ? `https://drive.google.com/file/d/${fileId}/view`
        : isSheet && isValidDriveId(sheetId)
          ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit${raw.gid ? `?gid=${gid}#gid=${gid}` : ""}`
          : !isSheet && isValidDriveId(docId)
            ? `https://docs.google.com/document/d/${docId}/edit`
            : "");
    const rawPage =
      raw.page ||
      (type === "events-sheet"
        ? "events.html"
        : type === "pulse-sheet"
          ? "postman-pulse.html"
          : `desk.html?slug=${encodeURIComponent(slug)}`);
    const page = withConfigParam(rawPage);

    return {
      ...raw,
      id: slug,
      slug,
      type: isHtmlFile ? "html-file" : type,
      docId,
      sheetId,
      fileId,
      fallback: hostedMode ? "" : raw.fallback || "",
      template: raw.template || (isHtmlFile ? "html" : type === "doc" ? "editorial" : type),
      name: raw.name || slug,
      shortName: raw.shortName || raw.name || slug,
      kicker: raw.kicker || (isHtmlFile ? "Interactive Feature" : "Editorial Desk"),
      subtitle: raw.subtitle || raw.description || "",
      description: raw.description || raw.subtitle || "",
      page,
      sourceUrl,
      sectionNum: String(index + 1).padStart(2, "0"),
    };
  }

  let SITE = {};
  let DRIVE_FOLDER_URL = "";
  let DESK_LIST = [];
  let DESKS = {};
  let FRONT_PAGE_CONFIG = {};

  function applyConfig(rawConfig, manifestFiles, { hostedMode = false } = {}) {
    const cfg = rawConfig || DEFAULT_CONFIG;
    MANIFEST_FILES = Array.isArray(manifestFiles) ? manifestFiles : [];
    SITE = { ...DEFAULT_CONFIG.site, ...(cfg.site || {}) };
    if (hostedMode && (!cfg.site || !cfg.site.driveFolderUrl)) {
      SITE.driveFolderUrl = "";
    }
    DRIVE_FOLDER_URL = SITE.driveFolderUrl || (hostedMode ? "" : DEFAULT_CONFIG.site.driveFolderUrl);

    const rawDesks =
      Array.isArray(cfg.desks) && cfg.desks.length
        ? cfg.desks
        : hostedMode
          ? []
          : DEFAULT_CONFIG.desks;

    DESK_LIST = rawDesks
      .filter((d) => d && d.enabled !== false)
      .map((d, i) => normalizeDesk(d, i, hostedMode));

    // Auto-discover any extra Google Docs and HTML files in the manifest as desks
    if (SITE.autoDiscoverDesks !== false && MANIFEST_FILES.length) {
      const usedIds = new Set(
        DESK_LIST.map((d) => d.docId || d.sheetId || d.fileId).filter(Boolean)
      );
      const usedSlugs = new Set(DESK_LIST.map((d) => d.slug));
      for (const file of MANIFEST_FILES) {
        if (
          (file.kind !== "doc" && file.kind !== "html") ||
          usedIds.has(file.id) ||
          (HOSTED_CONFIG_ID && file.id === HOSTED_CONFIG_ID) ||
          normalizeTitleKey(file.title) === "biscope config"
        ) {
          continue;
        }
        const isHtml = file.kind === "html";
        let displayName = isHtml
          ? file.title.replace(/\.html?$/i, "").replace(/[_-]+/g, " ").trim() || file.title
          : file.title;
        if (isHtml && displayName === displayName.toLowerCase()) {
          displayName = displayName.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
        }
        let slug =
          displayName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "desk";
        if (usedSlugs.has(slug)) slug = `${slug}-${isHtml ? "html" : "doc"}`;
        usedSlugs.add(slug);
        usedIds.add(file.id);
        DESK_LIST.push(
          normalizeDesk(
            isHtml
              ? {
                  id: slug,
                  type: "html-file",
                  template: "html",
                  name: displayName,
                  shortName: displayName,
                  kicker: "Interactive Feature",
                  subtitle: `Live-synced interactive HTML edition (${file.title}) from your Google Drive folder.`,
                  description: `Interactive HTML section synced from ${file.title} in Google Drive.`,
                  page: `desk.html?slug=${encodeURIComponent(slug)}`,
                  fileId: file.id,
                }
              : {
                  id: slug,
                  type: "doc",
                  template: "editorial",
                  name: displayName,
                  shortName: displayName,
                  kicker: "Drive Dispatch",
                  subtitle: "Live-synced Google Doc from your shared Drive folder.",
                  description: `Live-synced editorial desk for ${displayName}.`,
                  page: `desk.html?slug=${encodeURIComponent(slug)}`,
                  docId: file.id,
                },
            DESK_LIST.length,
            hostedMode
          )
        );
      }
    }

    DESKS = {};
    for (const desk of DESK_LIST) {
      DESKS[desk.slug] = desk;
    }

    FRONT_PAGE_CONFIG = {
      ...DEFAULT_CONFIG.frontPage,
      ...(cfg.frontPage || {}),
    };

    if (typeof window !== "undefined") {
      window.BISCOPE_CONFIG = cfg;
      if (window.Newspaper) {
        window.Newspaper.SITE = SITE;
        window.Newspaper.DESKS = DESKS;
        window.Newspaper.DESK_LIST = DESK_LIST;
        window.Newspaper.FRONT_PAGE_CONFIG = FRONT_PAGE_CONFIG;
        window.Newspaper.DRIVE_FOLDER_URL = DRIVE_FOLDER_URL;
        window.Newspaper.HOSTED_CONFIG_ERROR = HOSTED_CONFIG_ERROR;
      }
    }
  }

  applyConfig(
    window.BISCOPE_CONFIG || DEFAULT_CONFIG,
    window.BISCOPE_DRIVE_MANIFEST && window.BISCOPE_DRIVE_MANIFEST.files,
    { hostedMode: false }
  );

  function parseConfigFromMarkdown(md) {
    const text = String(md || "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n");
    const normalizeQuotes = (s) =>
      s.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
    const stripInvalidJsonEscapes = (s) => s.replace(/\\([^"\\/bfnrtu])/g, "$1");

    const candidates = [];
    const fenceRe = /```(?:json|js|javascript)?\s*\n([\s\S]*?)```/gi;
    let m;
    while ((m = fenceRe.exec(text)) !== null) {
      candidates.push(m[1]);
    }
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      candidates.push(text.slice(firstBrace, lastBrace + 1));
    }

    for (const raw of candidates) {
      const trimmed = raw.trim();
      const attempts = [
        trimmed,
        normalizeQuotes(trimmed),
        normalizeQuotes(unescapeGdocMarkdown(trimmed)),
        normalizeQuotes(stripInvalidJsonEscapes(unescapeGdocMarkdown(trimmed))),
      ];
      for (const attempt of attempts) {
        try {
          const parsed = JSON.parse(attempt);
          if (
            parsed &&
            typeof parsed === "object" &&
            (parsed.site || Array.isArray(parsed.desks))
          ) {
            return parsed;
          }
        } catch {
          // Try next cleanup pass
        }
      }
    }
    throw new Error(
      "No valid JSON configuration block was found in the Biscope Config Google Doc."
    );
  }

  async function fetchHostedConfigDoc(docId, { force = false } = {}) {
    const cacheKey = `biscope_hosted_cfg_v1_${docId}`;
    const TTL_MS = 5 * 60 * 1000;

    if (!force && typeof window !== "undefined" && window.sessionStorage) {
      try {
        const cached = JSON.parse(window.sessionStorage.getItem(cacheKey) || "null");
        if (cached && cached.ts && Date.now() - cached.ts < TTL_MS && cached.config) {
          return cached.config;
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }

    const url = `https://docs.google.com/document/d/${encodeURIComponent(docId)}/export?format=txt`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(
        `Could not read Biscope Config Doc (HTTP ${res.status}). Make sure the Doc or its Drive folder is shared as "Anyone with the link → Viewer".`
      );
    }
    const txt = await res.text();
    const parsed = parseConfigFromMarkdown(txt);

    if (typeof window !== "undefined" && window.sessionStorage) {
      try {
        window.sessionStorage.setItem(
          cacheKey,
          JSON.stringify({ ts: Date.now(), config: parsed })
        );
      } catch {
        // Ignore quota errors
      }
    }
    return parsed;
  }

  function decodeHtmlEntitiesBasic(str) {
    return String(str || "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&#x27;/gi, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
  }

  function parseEmbeddedFolderHtml(folderId, html) {
    const titleMatch = String(html || "").match(/<title>([^<]+)<\/title>/i);
    const rawTitle = titleMatch
      ? decodeHtmlEntitiesBasic(titleMatch[1]).replace(/\s*-\s*Google Drive\s*$/i, "").trim()
      : "";
    if (!rawTitle || /sign[- ]?in|google accounts|meet google drive/i.test(rawTitle)) {
      return { folderId, folderName: "", shared: false, reason: "not_shared", files: [] };
    }
    if (/^error\b|not found|404|403/i.test(rawTitle)) {
      return { folderId, folderName: "", shared: false, reason: "not_found", files: [] };
    }
    const files = [];
    const seen = new Set();
    const blocks = String(html || "").split('<div class="flip-entry"');
    for (const block of blocks.slice(1)) {
      const entryTitleMatch = block.match(/<div class="flip-entry-title">([^<]+)<\/div>/);
      if (!entryTitleMatch) continue;
      const title = decodeHtmlEntitiesBasic(entryTitleMatch[1]).trim();
      if (!title) continue;

      let kind = "";
      let id = "";

      const linkMatch = block.match(
        /href="https:\/\/docs\.google\.com\/(document|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/
      );
      if (linkMatch) {
        kind = linkMatch[1] === "spreadsheets" ? "sheet" : "doc";
        id = linkMatch[2];
      } else if (/\.html?$/i.test(title)) {
        const fileMatch = block.match(
          /href="https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
        );
        if (fileMatch) {
          kind = "html";
          id = fileMatch[1];
        }
      }

      if (!id || !kind || seen.has(id)) continue;
      seen.add(id);
      files.push({ id, kind, title });
    }
    files.sort((a, b) => a.title.localeCompare(b.title));
    return { folderId, folderName: rawTitle, shared: true, files };
  }

  async function fetchTextWithTimeout(url, timeoutMs) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchDriveFolderManifest(folderIdOrUrl, { force = false, proxyUrl = "" } = {}) {
    const folderId = extractDriveFolderId(folderIdOrUrl);
    if (!folderId) {
      throw new Error("Invalid Google Drive folder ID.");
    }

    const cacheKey = `biscope_drive_folder_v1_${folderId}`;
    const TTL_MS = 60 * 1000;

    if (!force && typeof window !== "undefined" && window.sessionStorage) {
      try {
        const cached = JSON.parse(window.sessionStorage.getItem(cacheKey) || "null");
        if (cached && cached.ts && Date.now() - cached.ts < TTL_MS && cached.data) {
          return cached.data;
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }

    const saveCache = (data) => {
      if (data && data.shared && typeof window !== "undefined" && window.sessionStorage) {
        try {
          window.sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
        } catch {
          // Ignore quota errors
        }
      }
      return data;
    };

    // 1. Primary: Biscope Cloudflare Worker proxy (drive-api.primegraph.in)
    const base = getDriveProxyUrl(proxyUrl);
    if (base) {
      try {
        const reqUrl = `${base}/?id=${encodeURIComponent(folderId)}${force ? "&nocache=1" : ""}`;
        const raw = await fetchTextWithTimeout(reqUrl, 3500);
        const data = JSON.parse(raw);
        if (data && typeof data.shared === "boolean") {
          return saveCache(data);
        }
      } catch {
        // Fall through to public CORS proxy fallback if Worker isn't deployed yet
      }
    }

    // 2. Fallback: public CORS proxy against embeddedfolderview (until Worker is deployed)
    const embedUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
    const encoded = encodeURIComponent(embedUrl);
    const candidates = [
      () =>
        fetchTextWithTimeout(`https://api.allorigins.win/get?url=${encoded}`, 5000).then((txt) => {
          const parsed = JSON.parse(txt);
          if (!parsed || typeof parsed.contents !== "string") throw new Error("Empty response");
          return parsed.contents;
        }),
      () => fetchTextWithTimeout(`https://corsproxy.io/?url=${encoded}`, 5000),
      () => fetchTextWithTimeout(`https://api.codetabs.com/v1/proxy?quest=${encoded}`, 5000),
    ];

    const html = await Promise.any(
      candidates.map((fn) =>
        fn().then((body) => {
          if (!/<title>/i.test(body)) throw new Error("Not HTML");
          return body;
        })
      )
    );
    const data = parseEmbeddedFolderHtml(folderId, html);
    return saveCache(data);
  }

  function needsManifestResolution(cfg) {
    const desks = cfg && Array.isArray(cfg.desks) ? cfg.desks : [];
    return desks.some((d) => {
      const isSheet = (d.type || (d.sheetId ? "events-sheet" : "doc")) !== "doc";
      return isSheet ? !isValidDriveId(d.sheetId) : !isValidDriveId(d.docId);
    });
  }

  async function loadHostedConfig({ force = false } = {}) {
    if (!HOSTED_CONFIG_ID && !HOSTED_FOLDER_ID) return null;
    try {
      let forceRefresh = force;
      if (!forceRefresh && typeof window !== "undefined" && window.location) {
        try {
          forceRefresh = new URLSearchParams(window.location.search).get("refresh") === "1";
        } catch {
          // ignore
        }
      }

      let cfg = null;
      let manifestFiles = [];

      if (HOSTED_CONFIG_ID) {
        cfg = await fetchHostedConfigDoc(HOSTED_CONFIG_ID, { force: forceRefresh });
        manifestFiles = Array.isArray(cfg.files) ? cfg.files.slice() : [];
        const folderId = extractDriveFolderId(cfg.site && cfg.site.driveFolderUrl);
        if (folderId && needsManifestResolution(cfg)) {
          try {
            const folderData = await fetchDriveFolderManifest(folderId, {
              force: forceRefresh,
              proxyUrl: cfg.site && cfg.site.driveProxyUrl,
            });
            if (folderData && folderData.shared && Array.isArray(folderData.files)) {
              manifestFiles = folderData.files;
            }
          } catch {
            // Fall back to any explicit IDs or cfg.files if proxy is temporarily unreachable
          }
        }
      } else if (HOSTED_FOLDER_ID) {
        const folderData = await fetchDriveFolderManifest(HOSTED_FOLDER_ID, {
          force: forceRefresh,
        });
        if (!folderData || !folderData.shared) {
          throw new Error(
            'Could not read the shared Drive folder. Make sure it is shared as "Anyone with the link → Viewer".'
          );
        }
        manifestFiles = Array.isArray(folderData.files) ? folderData.files : [];
        const cfgDoc = manifestFiles.find(
          (f) => f && f.kind === "doc" && normalizeTitleKey(f.title) === "biscope config"
        );
        if (!cfgDoc) {
          throw new Error(
            'No Google Doc titled "Biscope Config" was found inside your shared Google Drive folder.'
          );
        }
        cfg = await fetchHostedConfigDoc(cfgDoc.id, { force: forceRefresh });
      }

      HOSTED_CONFIG_ERROR = "";
      applyConfig(cfg, manifestFiles, { hostedMode: true });
      return cfg;
    } catch (err) {
      HOSTED_CONFIG_ERROR = (err && err.message) || "Failed to load hosted Biscope Config Doc.";
      if (typeof window !== "undefined" && window.Newspaper) {
        window.Newspaper.HOSTED_CONFIG_ERROR = HOSTED_CONFIG_ERROR;
      }
      return null;
    }
  }

  const ready = HOSTED_CONFIG_ID || HOSTED_FOLDER_ID ? loadHostedConfig() : Promise.resolve(null);

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function unescapeGdocMarkdown(str) {
    // Google Docs Markdown export escapes punctuation like \. \- \+ \$ \& \| \( \) \[ \] \~ \= \! \< \> \:
    return String(str).replace(/\\([\\`*_{}[\]()#+\-.!|$&~=<>:])/g, "$1");
  }

  function stripMarkdown(str) {
    return unescapeGdocMarkdown(str)
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^#+\s*/, "")
      .trim();
  }

  function slugify(text) {
    return stripMarkdown(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "section";
  }

  function formatTimeNow() {
    try {
      return new Intl.DateTimeFormat(SITE.locale || "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
    } catch {
      return new Date().toLocaleTimeString();
    }
  }

  function formatTodayDateline() {
    try {
      return new Intl.DateTimeFormat(SITE.locale || "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return new Date().toDateString();
    }
  }

  /* ------------------------------------------------------------------------
     Google Docs Markdown -> Clean Editorial HTML Parser
     ------------------------------------------------------------------------ */

  function renderInline(rawText) {
    // Protect inline code spans first
    const codeTokens = [];
    let text = rawText.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push("<code>" + escapeHtml(unescapeGdocMarkdown(code)) + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });

    // Protect markdown links [label](url)
    const linkTokens = [];
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
      const idx = linkTokens.length;
      const renderedLabel = renderEmphasis(escapeHtml(unescapeGdocMarkdown(label)));
      const safeUrl = escapeHtml(url);
      linkTokens.push(
        `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${renderedLabel}</a>`
      );
      return "\u0000LINK" + idx + "\u0000";
    });

    // Google Docs often closes a bold run right after an opening paren before a link:
    // "**Title (**\u0000LINK0\u0000" -> "**Title** (\u0000LINK0\u0000"
    text = text.replace(/(\*\*[^*\n]+?)(\s*)\(\*\*(\u0000LINK\d+\u0000)/g, "$1**$2($3");

    // Escape remaining HTML, unescape Google Docs backslashes, apply emphasis
    text = escapeHtml(unescapeGdocMarkdown(text));
    text = renderEmphasis(text);

    // Restore links and code
    text = text.replace(/\u0000LINK(\d+)\u0000/g, (_, i) => linkTokens[Number(i)]);
    text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);

    return text;
  }

  function renderEmphasis(text) {
    // Bold (**text**)
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic (*text*)
    text = text.replace(/(^|[\s(—–\[])\*([^*\n]+)\*(?=$|[\s).,;:!?—–\]'’])/g, "$1<em>$2</em>");
    return text;
  }

  function splitTableRow(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
    if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
    // Split on unescaped pipes
    const cells = [];
    let current = "";
    for (let i = 0; i < trimmed.length; i++) {
      if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
        current += "|";
        i++;
      } else if (trimmed[i] === "|") {
        cells.push(current.trim());
        current = "";
      } else {
        current += trimmed[i];
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function isTableSeparator(line) {
    const trimmed = line.trim();
    if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
    return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
  }

  function parseMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    const seenIds = new Map();
    let i = 0;

    function uniqueId(base) {
      const count = seenIds.get(base) || 0;
      seenIds.set(base, count + 1);
      return count === 0 ? base : `${base}-${count + 1}`;
    }

    while (i < lines.length) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();

      // Blank line
      if (!trimmed) {
        i++;
        continue;
      }

      // Stray Google Docs single-cell divider like \|---\| or |---|
      if (/^\\?\|-{3,}\\?\|$/.test(trimmed)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Horizontal rule
      if (/^[-*_]{3,}$/.test(trimmed)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Headings (# to ####)
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = headingMatch[2].trim();
        const id = uniqueId(slugify(content));
        out.push(`<h${level} id="${id}">${renderInline(content)}</h${level}>`);
        i++;
        continue;
      }

      // GFM Table
      if (
        trimmed.startsWith("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      ) {
        const headers = splitTableRow(trimmed);
        i += 2; // skip header & separator
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        let tableHtml = '<div class="np-table-wrap"><table class="np-table"><thead><tr>';
        for (const h of headers) {
          tableHtml += `<th>${renderInline(h)}</th>`;
        }
        tableHtml += "</tr></thead><tbody>";
        for (const row of rows) {
          tableHtml += "<tr>";
          for (let c = 0; c < headers.length; c++) {
            tableHtml += `<td>${renderInline(row[c] || "")}</td>`;
          }
          tableHtml += "</tr>";
        }
        tableHtml += "</tbody></table></div>";
        out.push(tableHtml);
        continue;
      }

      // Unordered or ordered list (supports 1 level of nested sub-items)
      if (/^(\s*)([*\-+]|\d+\\?\.)\s+/.test(rawLine)) {
        const listResult = parseList(lines, i);
        out.push(listResult.html);
        i = listResult.nextIndex;
        continue;
      }

      // Paragraph (collect consecutive non-special lines)
      const paraLines = [];
      while (i < lines.length) {
        const l = lines[i];
        const t = l.trim();
        if (
          !t ||
          /^#{1,4}\s+/.test(t) ||
          /^[-*_]{3,}$/.test(t) ||
          /^\\?\|-{3,}\\?\|$/.test(t) ||
          (t.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) ||
          /^(\s*)([*\-+]|\d+\\?\.)\s+/.test(l)
        ) {
          break;
        }
        paraLines.push(t);
        i++;
      }
      if (paraLines.length) {
        out.push(`<p>${renderInline(paraLines.join(" "))}</p>`);
      }
    }

    return out.join("\n");
  }

  function parseList(lines, startIndex) {
    const firstMatch = lines[startIndex].match(/^(\s*)([*\-+]|\d+\\?\.)\s+(.*)$/);
    const baseIndent = firstMatch[1].length;
    const isOrdered = /^\d+/.test(firstMatch[2]);
    const tag = isOrdered ? "ol" : "ul";

    let html = `<${tag}>`;
    let i = startIndex;

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        // Peek ahead: if next non-empty line is a list item at >= baseIndent, keep going
        let j = i + 1;
        while (j < lines.length && !lines[j].trim()) j++;
        if (j < lines.length) {
          const nextM = lines[j].match(/^(\s*)([*\-+]|\d+\\?\.)\s+/);
          if (nextM && nextM[1].length >= baseIndent) {
            const nextIsOrdered = /^\d+/.test(nextM[2]);
            if (nextM[1].length > baseIndent || nextIsOrdered === isOrdered) {
              i = j;
              continue;
            }
          }
        }
        break;
      }

      const match = line.match(/^(\s*)([*\-+]|\d+\\?\.)\s+(.*)$/);
      if (!match) break;

      const indent = match[1].length;
      const itemOrdered = /^\d+/.test(match[2]);

      if (indent < baseIndent) break;
      if (indent === baseIndent && itemOrdered !== isOrdered) break;

      if (indent > baseIndent) {
        // Nested list attached to previous <li>
        const nested = parseList(lines, i);
        if (html.endsWith("</li>")) {
          html = html.slice(0, -5) + nested.html + "</li>";
        } else {
          html += nested.html;
        }
        i = nested.nextIndex;
        continue;
      }

      html += `<li>${renderInline(match[3].trim())}</li>`;
      i++;
    }

    html += `</${tag}>`;
    return { html, nextIndex: i };
  }

  /* ------------------------------------------------------------------------
     Live Google Doc Fetcher (Same-Day Cache + Local Snapshot Fallback)
     ------------------------------------------------------------------------ */

  const LIVE_CACHE_PREFIX = "primegraph_live_doc_v1_";

  function getTodayCacheKey() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  function getScopedCacheKey(slug) {
    return `${LIVE_CACHE_PREFIX}${HOSTED_CONFIG_ID || "default"}_${slug}`;
  }

  function getCachedLiveDoc(slug) {
    try {
      const raw = window.localStorage.getItem(getScopedCacheKey(slug));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.day === getTodayCacheKey() && typeof parsed.markdown === "string" && parsed.markdown.trim().length > 40) {
        return normalizeEscapedRawMarkdown(parsed.markdown);
      }
    } catch {
      // Ignore storage access or JSON errors
    }
    return null;
  }

  function setCachedLiveDoc(slug, markdown) {
    try {
      window.localStorage.setItem(
        getScopedCacheKey(slug),
        JSON.stringify({ day: getTodayCacheKey(), markdown })
      );
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  function normalizeEscapedRawMarkdown(text) {
    const raw = String(text || "");
    const hasRealHeadings = /^#{1,6}\s+\S/m.test(raw);
    const hasEscapedHeadings = /^(?:\\#){1,6}\s+\S/m.test(raw);
    const hasEscapedBullets = /^\\[*+-]\s+\\\*\\\*/m.test(raw);
    if (!hasRealHeadings && (hasEscapedHeadings || hasEscapedBullets)) {
      return unescapeGdocMarkdown(raw);
    }
    return raw;
  }

  async function fetchDocMarkdown(desk, { forceLive = true } = {}) {
    if (!isValidDriveId(desk.docId)) {
      if (HOSTED_CONFIG_ID || HOSTED_FOLDER_ID || !desk.fallback) {
        throw new Error(`No Google Doc ID configured for ${desk.name}`);
      }
    } else if (forceLive) {
      const liveUrl = `https://docs.google.com/document/d/${desk.docId}/export?format=md`;
      try {
        const res = await fetch(liveUrl, { cache: "no-store" });
        if (res.ok) {
          const text = normalizeEscapedRawMarkdown(await res.text());
          if (text && text.trim().length > 40) {
            setCachedLiveDoc(desk.slug, text);
            return { markdown: text, source: "live" };
          }
        }
      } catch {
        // Fall through to local fallback (if not hosted)
      }
    }

    if (HOSTED_CONFIG_ID || HOSTED_FOLDER_ID || !desk.fallback) {
      throw new Error(`Waiting for content in ${desk.name}`);
    }

    const isSubRoute =
      typeof window !== "undefined" &&
      window.location &&
      /\/magazine(?:\/|$)/.test(window.location.pathname || "");
    const fallbackUrl =
      isSubRoute && !/^(?:https?:|\/|\.\.\/)/i.test(desk.fallback)
        ? `../${desk.fallback}`
        : desk.fallback;
    const fallbackRes = await fetch(fallbackUrl);
    if (!fallbackRes.ok) {
      throw new Error(`Unable to load ${desk.name}`);
    }
    return { markdown: normalizeEscapedRawMarkdown(await fallbackRes.text()), source: "fallback" };
  }

  async function fetchDriveHtmlFile(deskOrFileId, { forceLive = true, proxyUrl = "" } = {}) {
    const fileId =
      typeof deskOrFileId === "string"
        ? deskOrFileId
        : (deskOrFileId && (deskOrFileId.fileId || deskOrFileId.docId)) || "";
    const slug = (typeof deskOrFileId === "object" && deskOrFileId && deskOrFileId.slug) || fileId;

    if (!isValidDriveId(fileId)) {
      throw new Error("No valid Google Drive HTML file ID configured");
    }

    const baseProxy = String(proxyUrl || SITE.driveProxyUrl || DEFAULT_DRIVE_PROXY_URL || "")
      .trim()
      .replace(/\/+$/, "");

    let workerNeedsUpdate = false;

    if (baseProxy) {
      const workerUrl = `${baseProxy}/file?id=${encodeURIComponent(fileId)}${forceLive ? "&nocache=1" : ""}`;
      try {
        const res = await fetch(workerUrl, { cache: "no-store" });
        const contentType = (res.headers.get("content-type") || "").toLowerCase();
        const text = await res.text();
        if (res.ok && contentType.includes("text/html") && text.trim().length > 20) {
          return { html: text, source: "live" };
        }
        // Old worker without /file route returns JSON folder error or folder listing
        if (contentType.includes("application/json")) {
          try {
            const parsed = JSON.parse(text);
            if (parsed && /folder/i.test(String(parsed.error || ""))) {
              workerNeedsUpdate = true;
            }
          } catch {
            // ignore
          }
        }
      } catch {
        // Fall through to public CORS proxy fallback
      }
    }

    // Fallback: public CORS proxy if Worker hasn't been updated yet
    const downloadUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
    const fallbackProxies = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(downloadUrl)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(downloadUrl)}`,
    ];
    for (const url of fallbackProxies) {
      try {
        const text = await fetchTextWithTimeout(url, 9000);
        if (
          text &&
          text.trim().length > 20 &&
          !/<title>[^<]*(?:sign[- ]?in|google accounts|access denied)/i.test(text)
        ) {
          return { html: text, source: "live" };
        }
      } catch {
        // try next fallback
      }
    }

    const err = new Error(
      workerNeedsUpdate
        ? "Cloudflare Worker needs updating with the /file endpoint to serve Drive HTML files."
        : `Unable to load HTML file (${slug}) from Google Drive.`
    );
    if (workerNeedsUpdate) err.code = "WORKER_UPDATE_NEEDED";
    throw err;
  }

  function openHtmlInNewTab(html) {
    try {
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const win = window.open(blobUrl, "_blank", "noopener,noreferrer");
      if (win) {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      }
    } catch {
      // ignore
    }
  }

  /* ------------------------------------------------------------------------
     TOC Builder
     ------------------------------------------------------------------------ */

  function buildToc(articleEl, tocListEl, headingSelector = "h1, h2, h3") {
    if (!tocListEl) return;
    const headings = Array.from(articleEl.querySelectorAll(headingSelector));
    if (!headings.length) {
      tocListEl.innerHTML = `<li class="toc-empty">No sections detected</li>`;
      return;
    }

    tocListEl.innerHTML = headings
      .map((h) => {
        const level = Number(h.tagName.slice(1));
        const isSub = level >= 3 || (headingSelector === "h1, h2" && level === 2);
        const label = h.textContent.trim();
        return `<li class="${isSub ? "toc-sub" : ""}"><a href="#${h.id}">${escapeHtml(label)}</a></li>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Broadsheet Helpers
     ------------------------------------------------------------------------ */

  function splitMarkdownByHeading(md, level) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const regex = new RegExp(`^#{${level}}\\s+(.+)$`);
    const sections = [];
    let current = { heading: "", rawHeading: "", bodyLines: [] };

    for (const line of lines) {
      const m = line.trim().match(regex);
      if (m) {
        if (current.heading || current.bodyLines.some((l) => l.trim())) {
          sections.push({
            heading: stripMarkdown(current.rawHeading),
            rawHeading: current.rawHeading,
            body: current.bodyLines.join("\n").trim(),
          });
        }
        current = { heading: stripMarkdown(m[1]), rawHeading: m[1].trim(), bodyLines: [] };
      } else {
        current.bodyLines.push(line);
      }
    }
    if (current.heading || current.bodyLines.some((l) => l.trim())) {
      sections.push({
        heading: stripMarkdown(current.rawHeading),
        rawHeading: current.rawHeading,
        body: current.bodyLines.join("\n").trim(),
      });
    }
    return sections;
  }

  function addDropCapToFirstParagraph(html) {
    return html.replace(/<p>/, '<p class="bs-dropcap">');
  }

  function renderIndexBar(items) {
    if (!items.length) return "";
    const links = items
      .map((item) => `<a href="#${item.id}">${escapeHtml(item.label)}</a>`)
      .join('<span class="bs-index-sep" aria-hidden="true">·</span>');
    return `<nav class="bs-index-bar" aria-label="In this section"><span class="bs-index-label">Inside</span>${links}</nav>`;
  }

  /* ------------------------------------------------------------------------
     1. BISCOPE Broadsheet Renderer
     ------------------------------------------------------------------------ */

  function renderSanitizedInboxTriage(bodyMd) {
    // Strip all personal email subjects, senders, and contents; keep only Direct Gmail Links
    const gmailLinks = [];
    const linkRe = /\[([^\]]+)\]\((https:\/\/mail\.google\.com\/[^)\s]+)\)/g;
    let m;
    while ((m = linkRe.exec(bodyMd)) !== null) {
      gmailLinks.push({
        label: unescapeGdocMarkdown(m[1]),
        url: m[2],
      });
    }

    let html = `<p>Email subjects, senders, and message contents are omitted on this page for privacy.</p>`;
    if (gmailLinks.length) {
      html += `<h4 class="bs-subhead">Direct Gmail Links</h4><ul>`;
      for (const link of gmailLinks) {
        html += `<li><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a></li>`;
      }
      html += `</ul>`;
    }
    return html;
  }

  function detectBiscopeHeadingLevel(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const counts = { 1: 0, 2: 0, 3: 0 };
    for (const line of lines) {
      const m = line.trim().match(/^(#{1,3})\s+(.+)$/);
      if (m) counts[m[1].length]++;
    }
    if (counts[3] >= 2 && counts[2] === 0) return 3;
    if (counts[2] >= 2) return 2;
    if (counts[3] >= 1) return 3;
    if (counts[1] >= 2) return 1;
    return 3;
  }

  function cleanLeadTitle(title) {
    let clean = stripMarkdown(title).replace(/\*\*/g, "").trim();
    clean = clean.replace(/^(?:Lead Story|Lead Editorial)\s*[:—–-]\s*/i, "").trim();
    if (
      (clean.startsWith('"') && clean.endsWith('"')) ||
      (clean.startsWith("“") && clean.endsWith("”"))
    ) {
      clean = clean.slice(1, -1).trim();
    }
    return clean;
  }

  function shortenNavLabel(heading) {
    const stripped = heading.replace(/\s*\([^)]*\)/g, "").replace(/\s+,/g, ",").trim();
    return stripped || heading;
  }

  function parseBiscopeDispatch(rawText) {
    const raw = rawText.trim();

    // Pattern 1: Headline followed by parenthesized source links and colon:
    // e.g. **Title (**[Src 1](url) & [Src 2](url)): Body...
    // or   GOOG **vs.** MSFT **— Title (**[Src 1](url)): Body...
    const srcLinkPattern =
      /^(.+?)\s*\((?:\*\*)?(\[[^\]]+\]\(https?:\/\/[^)\s]+\)(?:\s*(?:,|&|and)\s*\[[^\]]+\]\(https?:\/\/[^)\s]+\))*)\)(?:\*\*)?\s*:\s+([\s\S]+)$/;
    const srcMatch = raw.match(srcLinkPattern);
    if (srcMatch) {
      return {
        headline: stripMarkdown(srcMatch[1]).replace(/\*\*/g, "").trim(),
        sourcesHtml: renderInline(srcMatch[2]),
        paragraphs: [srcMatch[3].trim()],
      };
    }

    // Pattern 2: Classic bold topic prefix "**Topic**: Body"
    const boldMatch = raw.match(/^\*\*([^*]+)\*\*:?\s+([\s\S]+)$/);
    if (boldMatch) {
      return {
        headline: unescapeGdocMarkdown(boldMatch[1]).replace(/:$/, "").trim(),
        sourcesHtml: "",
        paragraphs: [boldMatch[2].trim()],
      };
    }

    // Continuation bullet or plain text without a headline
    return {
      headline: "",
      sourcesHtml: "",
      paragraphs: [raw],
    };
  }

  function parseBiscopeSectionDispatches(bodyMd) {
    const lines = bodyMd.replace(/\r\n/g, "\n").split("\n");
    const nonEmpty = lines.filter((l) => l.trim());
    if (!nonEmpty.length) return [];

    // Only parse into structured dispatch cards when the section consists of top-level bullets
    const allTopLevelBullets = nonEmpty.every((l) => /^[*+-]\s+/.test(l));
    if (!allTopLevelBullets) return [];

    const items = [];
    for (const line of nonEmpty) {
      const raw = line.replace(/^[*+-]\s+/, "");
      const parsed = parseBiscopeDispatch(raw);
      if (!parsed.headline && items.length > 0) {
        items[items.length - 1].paragraphs.push(parsed.paragraphs[0]);
      } else {
        items.push(parsed);
      }
    }
    return items;
  }

  function renderBiscopeTopicDesk(sec, secId) {
    const items = parseBiscopeSectionDispatches(sec.body);
    let html = `<div class="bs-section-banner" id="${secId}">`;
    html += `<h2 class="bs-section-title">${escapeHtml(sec.heading)}</h2>`;
    if (items.length) {
      html += `<span class="bs-section-meta">${items.length} ${items.length === 1 ? "Dispatch" : "Dispatches"}</span>`;
    }
    html += `</div>`;

    if (items.length === 1) {
      const item = items[0];
      html += `<article class="bs-prose">`;
      if (item.headline) {
        html += `<h3 class="bs-headline-md">${escapeHtml(item.headline)}</h3>`;
      }
      if (item.sourcesHtml) {
        html += `<div class="bs-meta-line">${item.sourcesHtml}</div>`;
      }
      html += item.paragraphs.map((p) => `<p>${renderInline(p)}</p>`).join("");
      html += `</article>`;
      return html;
    }

    if (items.length > 1) {
      const useThreeCol = items.length === 3 || items.length === 6;
      const gridClass = useThreeCol ? "bs-grid-3" : "bs-grid-2";
      const cardClass = useThreeCol ? "bs-brief bs-prose" : "bs-story bs-prose";
      html += `<section class="${gridClass}">`;
      for (const item of items) {
        html += `<article class="${cardClass}">`;
        if (item.headline) {
          html += `<h3 class="bs-headline-md">${escapeHtml(item.headline)}</h3>`;
        }
        if (item.sourcesHtml) {
          html += `<div class="bs-meta-line">${item.sourcesHtml}</div>`;
        }
        html += item.paragraphs.map((p) => `<p>${renderInline(p)}</p>`).join("");
        html += `</article>`;
      }
      html += `</section>`;
      return html;
    }

    html += `<section class="bs-prose">${parseMarkdown(sec.body)}</section>`;
    return html;
  }

  function renderBiscopeBroadsheet(md, desk) {
    const weatherCity = (desk && desk.weatherLabel) || SITE.city || "Local";
    const sanitizeInbox = !desk || desk.sanitizeInbox !== false;
    const headingLevel = detectBiscopeHeadingLevel(md);
    const sections = splitMarkdownByHeading(md, headingLevel);
    const titlePreambleSec = sections.find(
      (s) =>
        !s.heading &&
        s.body &&
        s.body
          .split("\n")
          .filter((l) => l.trim())
          .every((l) => /^#\s+/.test(l.trim()))
    );
    const introSec =
      sections.find((s) => /good morning|overview|weather|snapshot/i.test(s.heading)) ||
      sections.find(
        (s) =>
          s !== titlePreambleSec &&
          !s.heading &&
          /local weather|global overview|global snapshot/i.test(s.body)
      );
    const inboxSec = sections.find((s) => /inbox|triage|spam/i.test(s.heading));
    const newsSec = sections.find((s) => /news digest|investigative/i.test(s.heading));
    const leadStorySec = !newsSec
      ? sections.find((s) => /^lead\s+(?:story|editorial)\b/i.test(s.heading))
      : null;
    const healthSec = sections.find((s) => /health|longevity|vitality/i.test(s.heading));
    const topicSections = sections.filter(
      (s) =>
        s !== titlePreambleSec &&
        s !== introSec &&
        s !== inboxSec &&
        s !== newsSec &&
        s !== leadStorySec &&
        s !== healthSec &&
        (s.heading || s.body)
    );

    // Extract dateline, weather, global overview from intro (or title preamble)
    let datelineHtml = "";
    let weatherHtml = "";
    let globalHtml = "";
    if (titlePreambleSec) {
      const titleText = stripMarkdown(titlePreambleSec.body.replace(/^#+\s*/gm, "")).trim();
      const dashParts = titleText.split(/\s*[—–-]\s*/);
      datelineHtml = escapeHtml(dashParts.length > 1 ? dashParts.slice(1).join(" — ") : titleText);
    }
    if (introSec) {
      const introLines = introSec.body.split("\n");
      for (const line of introLines) {
        const t = line.trim();
        if (!t) continue;
        if (!datelineHtml && /^\*\*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i.test(t)) {
          datelineHtml = renderInline(t);
        } else if (/^[*+-]\s+\*\*[^*]*weather[^*]*\*\*/i.test(t)) {
          weatherHtml = renderInline(t.replace(/^[*+-]\s+\*\*[^*]*weather[^*]*\*\*:?\s*/i, ""));
        } else if (/^[*+-]\s+\*\*global\s+(?:overview|snapshot|summary)[^*]*\*\*/i.test(t)) {
          globalHtml = renderInline(
            t.replace(/^[*+-]\s+\*\*global\s+(?:overview|snapshot|summary)[^*]*\*\*:?\s*/i, "")
          );
        }
      }
    }

    // Build Lead Story & remaining desks from News Digest, standalone Lead Story, or first topic desk
    let leadKicker = "Lead Story · Investigative Dispatch";
    let leadTitle = "Daily Investigative Dispatch";
    let leadMetaHtml = datelineHtml;
    let leadBodyHtml = "";
    let quickHitsItems = [];
    let remainingTopicSections = topicSections;

    if (newsSec) {
      const subSecs = splitMarkdownByHeading(newsSec.body, Math.min(headingLevel + 1, 4));
      const leadSub = subSecs.find((s) => /lead story/i.test(s.heading)) || subSecs[0];
      const quickSub = subSecs.find((s) => /quick hits/i.test(s.heading));

      if (leadSub) {
        leadTitle = cleanLeadTitle(leadSub.heading || newsSec.heading);
        leadBodyHtml = addDropCapToFirstParagraph(parseMarkdown(leadSub.body));
      }

      if (quickSub) {
        const qLines = quickSub.body.split("\n").filter((l) => /^[*+-]\s+/.test(l.trim()));
        quickHitsItems = qLines.map((l) => {
          const raw = l.trim().replace(/^[*+-]\s+/, "");
          const boldTitle = raw.match(/^\*\*([^*]+)\*\*:?\s*(.*)$/);
          if (boldTitle) {
            return {
              topic: unescapeGdocMarkdown(boldTitle[1]),
              bodyHtml: renderInline(boldTitle[2]),
            };
          }
          return { topic: "Dispatch", bodyHtml: renderInline(raw) };
        });
      }
    } else if (leadStorySec) {
      leadTitle = cleanLeadTitle(leadStorySec.heading);
      leadBodyHtml = addDropCapToFirstParagraph(parseMarkdown(leadStorySec.body));
    } else if (topicSections.length) {
      const leadSec = topicSections[0];
      remainingTopicSections = topicSections.slice(1);
      const dispatches = parseBiscopeSectionDispatches(leadSec.body);

      if (dispatches.length) {
        const primary = dispatches[0];
        leadKicker = leadSec.heading ? `Lead Story · ${leadSec.heading}` : "Lead Story · Morning Dispatch";
        leadTitle = primary.headline ? cleanLeadTitle(primary.headline) : leadSec.heading || leadTitle;
        const metaParts = [
          datelineHtml,
          primary.sourcesHtml ? `Sources: ${primary.sourcesHtml}` : "",
        ].filter(Boolean);
        leadMetaHtml = metaParts.join(" · ");
        leadBodyHtml = addDropCapToFirstParagraph(
          primary.paragraphs.map((p) => `<p>${renderInline(p)}</p>`).join("")
        );

        for (const sub of dispatches.slice(1)) {
          leadBodyHtml += `<article class="bs-lead-substory">`;
          if (sub.headline) {
            leadBodyHtml += `<h3 class="bs-headline-md">${escapeHtml(sub.headline)}</h3>`;
          }
          if (sub.sourcesHtml) {
            leadBodyHtml += `<div class="bs-meta-line">${sub.sourcesHtml}</div>`;
          }
          leadBodyHtml += sub.paragraphs.map((p) => `<p>${renderInline(p)}</p>`).join("");
          leadBodyHtml += `</article>`;
        }
      } else {
        leadKicker = "Lead Desk · Morning Dispatch";
        leadTitle = leadSec.heading || leadTitle;
        leadBodyHtml = addDropCapToFirstParagraph(parseMarkdown(leadSec.body));
      }
    }

    // Assign stable anchor IDs for each remaining topic desk
    const seenTopicIds = new Map();
    const extraDesks = remainingTopicSections.map((sec) => {
      const base = `biscope-${slugify(sec.heading || "desk")}`;
      const count = seenTopicIds.get(base) || 0;
      seenTopicIds.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      return { sec, id };
    });

    const leadIndexLabel =
      !newsSec && !leadStorySec && topicSections.length && topicSections[0].heading
        ? shortenNavLabel(topicSections[0].heading)
        : "Lead Story";

    const indexItems = [
      ...(leadBodyHtml ? [{ id: "biscope-lead", label: leadIndexLabel }] : []),
      ...(quickHitsItems.length ? [{ id: "biscope-quick-hits", label: "Quick Hits" }] : []),
      ...extraDesks.map(({ sec, id }) => ({
        id,
        label: shortenNavLabel(sec.heading || "More Dispatches"),
      })),
      ...(inboxSec ? [{ id: "biscope-inbox", label: "Inbox Triage" }] : []),
      ...(healthSec ? [{ id: "biscope-health", label: "Health Briefs" }] : []),
    ];

    let html = renderIndexBar(indexItems);

    // Top Briefing Strip (Weather & Global Overview)
    if (weatherHtml || globalHtml) {
      html += `<section class="bs-banner-strip" aria-label="Morning briefing strip">`;
      if (weatherHtml) {
        html += `<div class="bs-banner-cell"><div class="bs-banner-label">${escapeHtml(weatherCity)} Weather</div><div class="bs-banner-value">${weatherHtml}</div></div>`;
      }
      if (globalHtml) {
        html += `<div class="bs-banner-cell"><div class="bs-banner-label">Global Overview</div><div class="bs-banner-value">${globalHtml}</div></div>`;
      }
      html += `</section>`;
    }

    // Above-the-fold 2-Column Split: Lead Story (Left) + Inbox & Health Sidebars (Right)
    const hasSidebar = Boolean(inboxSec || healthSec);
    if (hasSidebar) {
      html += `<section class="bs-split">`;
      html += `<div class="bs-split-left bs-prose" id="biscope-lead">`;
    } else {
      html += `<section class="bs-prose" id="biscope-lead">`;
    }

    html += `<span class="np-kicker">${escapeHtml(leadKicker)}</span>`;
    html += `<h2 class="bs-headline-xl">${escapeHtml(leadTitle)}</h2>`;
    if (leadMetaHtml) {
      html += `<div class="bs-meta-line">${leadMetaHtml}</div>`;
    }
    html += leadBodyHtml || parseMarkdown(md);

    if (hasSidebar) {
      html += `</div>`;
      html += `<aside class="bs-split-right">`;
      if (inboxSec) {
        const inboxHtml = sanitizeInbox ? renderSanitizedInboxTriage(inboxSec.body) : parseMarkdown(inboxSec.body);
        html += `<div class="bs-sidebar-box bs-prose" id="biscope-inbox">`;
        html += `<span class="np-kicker">Personal Desk</span>`;
        html += `<h3 class="bs-headline-md">${escapeHtml(inboxSec.heading)}</h3>`;
        html += inboxHtml;
        html += `</div>`;
      }
      if (healthSec) {
        html += `<div class="bs-sidebar-box bs-prose" id="biscope-health">`;
        html += `<span class="np-kicker">Vitality Wire</span>`;
        html += `<h3 class="bs-headline-md">${escapeHtml(healthSec.heading)}</h3>`;
        html += parseMarkdown(healthSec.body);
        html += `</div>`;
      }
      html += `</aside>`;
      html += `</section>`;
    } else {
      html += `</section>`;
    }

    // Classic Quick Hits 3-Column Broadsheet Grid
    if (quickHitsItems.length) {
      html += `<div class="bs-section-banner" id="biscope-quick-hits">`;
      html += `<h2 class="bs-section-title">Quick Hits Across Core Topics</h2>`;
      html += `<span class="bs-section-meta">${quickHitsItems.length} Dispatches</span>`;
      html += `</div>`;
      html += `<section class="bs-grid-3">`;
      for (const item of quickHitsItems) {
        html += `<article class="bs-brief bs-prose">`;
        html += `<span class="np-kicker">${escapeHtml(item.topic)}</span>`;
        html += `<p>${item.bodyHtml}</p>`;
        html += `</article>`;
      }
      html += `</section>`;
    }

    // Multi-Topic Broadsheet Desks (Geopolitics overflow, Markets, HN, Security, Sports, etc.)
    for (const { sec, id } of extraDesks) {
      html += renderBiscopeTopicDesk(sec, id);
    }

    return html;
  }

  /* ------------------------------------------------------------------------
     2. PORTFOLIO ADVICE Broadsheet Renderer
     ------------------------------------------------------------------------ */

  function enhancePortfolioTables(containerEl, toolbarEl) {
    const tables = containerEl.querySelectorAll("table.np-table");
    let toolbarBound = false;

    tables.forEach((table) => {
      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        th.textContent.trim().toLowerCase()
      );
      if (!headers.includes("ticker") || !headers.includes("action")) return;

      const tickerIdx = headers.indexOf("ticker");
      const dayIdx = headers.indexOf("1 day %");
      const slDeltaIdx = headers.indexOf("sl delta");
      const actionIdx = headers.indexOf("action");

      table.querySelectorAll("thead th").forEach((th, idx) => {
        if (idx !== tickerIdx && idx !== actionIdx) th.classList.add("num");
      });

      const actionCounts = { all: 0, SL: 0, Acc: 0, PB: 0, OK: 0 };

      table.querySelectorAll("tbody tr").forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll("td"));
        actionCounts.all++;
        cells.forEach((td, idx) => {
          const raw = td.textContent.trim();
          if (idx === tickerIdx) {
            td.classList.add("ticker-cell");
          } else if (idx === actionIdx) {
            const key = raw.toUpperCase();
            tr.dataset.action = key;
            if (key === "SL") actionCounts.SL++;
            else if (key === "ACC") actionCounts.Acc++;
            else if (key === "PB") actionCounts.PB++;
            else if (key === "OK") actionCounts.OK++;
            const cls =
              key === "ACC" ? "action-acc" : key === "SL" ? "action-sl" : key === "PB" ? "action-pb" : "action-ok";
            td.innerHTML = `<span class="action-badge ${cls}">${escapeHtml(raw)}</span>`;
          } else {
            td.classList.add("num");
            if (idx === dayIdx || idx === slDeltaIdx) {
              const num = parseFloat(raw.replace(/[^\d.-]/g, ""));
              if (!Number.isNaN(num)) {
                if (num > 0) td.classList.add("val-pos");
                else if (num < 0) td.classList.add("val-neg");
              }
            }
          }
        });
      });

      if (toolbarEl && !toolbarBound) {
        toolbarBound = true;
        toolbarEl.classList.remove("hidden");
        toolbarEl.innerHTML = `
          <div class="fp-section-label">Filter Portfolio Table</div>
          <div class="desk-pills" role="group" aria-label="Filter holdings by action">
            <button type="button" class="desk-pill active" data-action-filter="ALL">All (${actionCounts.all})</button>
            <button type="button" class="desk-pill" data-action-filter="SL">SL Alert (${actionCounts.SL})</button>
            <button type="button" class="desk-pill" data-action-filter="ACC">Accumulate (${actionCounts.Acc})</button>
            <button type="button" class="desk-pill" data-action-filter="PB">Profit Book (${actionCounts.PB})</button>
            <button type="button" class="desk-pill" data-action-filter="OK">OK (${actionCounts.OK})</button>
          </div>
        `;
        toolbarEl.querySelectorAll("[data-action-filter]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const chosen = btn.dataset.actionFilter;
            toolbarEl.querySelectorAll("[data-action-filter]").forEach((b) =>
              b.classList.toggle("active", b === btn)
            );
            table.querySelectorAll("tbody tr").forEach((tr) => {
              tr.classList.toggle("hidden", !(chosen === "ALL" || tr.dataset.action === chosen));
            });
          });
        });
      }
    });
  }

  function renderPortfolioBroadsheet(md) {
    const sections = splitMarkdownByHeading(md, 1);
    const hasMdTable = (text) => /^\|.+\|\s*\n\|[\s:|-]+\|/m.test(text || "");
    const used = new Set();
    const takeSection = (pred) => {
      const found = sections.find((s) => !used.has(s) && s.heading && pred(s));
      if (found) used.add(found);
      return found || null;
    };

    const titleSec = takeSection((s) => /portfolio advice/i.test(s.heading));
    const execSec = takeSection((s) =>
      /executive summary|morning summary|market overview|summary\s*&/i.test(s.heading)
    );
    const macroSec = takeSection((s) => /macroeconomic|global overview|market cues/i.test(s.heading));
    const actionsSec = takeSection((s) =>
      /priority (?:buy\/sell|actions)|quality swap|carryover/i.test(s.heading)
    );
    const tableSec =
      takeSection((s) =>
        /decision table|india portfolio table|portfolio table|holdings table/i.test(s.heading)
      ) ||
      takeSection((s) => hasMdTable(s.body) && !/watchlist/i.test(s.heading));
    const watchSec = takeSection((s) => /watchlist/i.test(s.heading));
    const watchIsTable = Boolean(watchSec && hasMdTable(watchSec.body));

    // Preserve every remaining H1 section (and any non-empty preamble) so nothing is silently dropped.
    const extraSecs = sections
      .filter((s) => !used.has(s) && (s.heading || (s.body && s.body.trim())))
      .map((sec, idx) => ({
        sec,
        id: `port-extra-${idx + 1}`,
        label: sec.heading ? sec.heading.replace(/\s*\([^)]*\)\s*$/, "").trim() : "Overview",
      }));

    const summary = extractPortfolioSummary(md);

    const shortLabel = (heading, fallback) => {
      const clean = (heading || "").replace(/\s*\([^)]*\)\s*$/, "").trim();
      return clean || fallback;
    };

    const indexItems = [
      ...(execSec ? [{ id: "port-exec", label: shortLabel(execSec.heading, "Summary") }] : []),
      ...(macroSec ? [{ id: "port-macro", label: shortLabel(macroSec.heading, "Macro & Global") }] : []),
      ...(actionsSec ? [{ id: "port-actions", label: shortLabel(actionsSec.heading, "Priority Actions") }] : []),
      ...(tableSec ? [{ id: "port-table", label: shortLabel(tableSec.heading, "Portfolio Table") }] : []),
      ...(watchSec ? [{ id: "port-watch", label: shortLabel(watchSec.heading, "Watchlist") }] : []),
      ...extraSecs.map((e) => ({ id: e.id, label: e.label })),
    ];

    let html = renderIndexBar(indexItems);

    // Top Markets Posture Banner
    html += `<section class="bs-banner-strip" aria-label="Market posture summary">`;
    html += `<div class="bs-banner-cell"><div class="bs-banner-label">Edition</div><div class="bs-banner-value-mono">${escapeHtml(summary.edition || "Latest Report")}</div></div>`;
    html += `<div class="bs-banner-cell"><div class="bs-banner-label">Benchmark</div><div class="bs-banner-value-mono val-pos">${escapeHtml(summary.niftyNote)}</div></div>`;
    html += `<div class="bs-banner-cell"><div class="bs-banner-label">SIP Guidance</div><div class="bs-banner-value-mono" style="color:var(--amber)">${escapeHtml(summary.sipStance)}</div></div>`;
    if (titleSec && titleSec.body) {
      html += `<div class="bs-banner-cell"><div class="bs-banner-label">Sources</div><div class="bs-banner-value">${renderInline(titleSec.body)}</div></div>`;
    }
    html += `</section>`;

    // 2-Column Editorial Split: Left (Executive + Macro), Right (Actions + prose Watchlist Box)
    const hasLeftCol = Boolean(execSec || macroSec);
    const hasRightCol = Boolean(actionsSec || (watchSec && !watchIsTable));
    if (hasLeftCol || hasRightCol) {
      html += `<section class="${hasLeftCol && hasRightCol ? "bs-split-even" : "bs-prose"}">`;

      if (hasLeftCol) {
        html += `<div class="bs-col bs-prose">`;
        if (execSec) {
          html += `<div id="port-exec">`;
          html += `<span class="np-kicker">Opening Bell</span>`;
          html += `<h2 class="bs-headline-lg">${escapeHtml(execSec.heading)}</h2>`;
          html += parseMarkdown(execSec.body);
          html += `</div>`;
        }
        if (macroSec) {
          if (execSec) html += `<hr class="np-rule-single" />`;
          html += `<div id="port-macro">`;
          html += `<span class="np-kicker">Global Tape</span>`;
          html += `<h2 class="bs-headline-lg">${escapeHtml(macroSec.heading)}</h2>`;
          html += parseMarkdown(macroSec.body);
          html += `</div>`;
        }
        html += `</div>`;
      }

      if (hasRightCol) {
        html += `<div class="bs-col">`;
        if (actionsSec) {
          html += `<div id="port-actions" style="margin-bottom:1.75rem;">`;
          html += `<span class="np-kicker">Action Desk</span>`;
          html += `<h2 class="bs-headline-lg">${escapeHtml(actionsSec.heading)}</h2>`;
          const nonEmptyLines = actionsSec.body
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          const allNumbered =
            nonEmptyLines.length > 0 && nonEmptyLines.every((l) => /^\d+\.\s+/.test(l));
          if (allNumbered) {
            html += `<div class="bs-action-list">`;
            nonEmptyLines.forEach((line, idx) => {
              const text = line.replace(/^\d+\.\s+/, "");
              html += `<div class="bs-action-item"><div class="bs-action-num">0${idx + 1}</div><div class="bs-prose"><p style="margin:0">${renderInline(text)}</p></div></div>`;
            });
            html += `</div>`;
          } else {
            html += `<div class="bs-prose">${parseMarkdown(actionsSec.body)}</div>`;
          }
          html += `</div>`;
        }
        if (watchSec && !watchIsTable) {
          html += `<div class="bs-sidebar-box bs-prose" id="port-watch">`;
          html += `<span class="np-kicker">Radar</span>`;
          html += `<h3 class="bs-headline-md" style="margin-top:0;color:var(--ink-primary);text-transform:none;letter-spacing:0;">${escapeHtml(watchSec.heading)}</h3>`;
          html += parseMarkdown(watchSec.body);
          html += `</div>`;
        }
        html += `</div>`;
      }

      html += `</section>`;
    }

    // Full-Width Primary Portfolio / Decision Table Section
    if (tableSec) {
      html += `<div class="bs-section-banner" id="port-table">`;
      html += `<h2 class="bs-section-title">${escapeHtml(tableSec.heading)}</h2>`;
      html += `<span class="bs-section-meta">Live Stop-Loss &amp; Accumulation Levels</span>`;
      html += `</div>`;
      html += `<div id="portfolioTableToolbar" class="desk-toolbar hidden"></div>`;
      html += `<section class="bs-prose">${parseMarkdown(tableSec.body)}</section>`;
    }

    // Full-Width Watchlist Table Section (when watchlist is a Markdown table)
    if (watchSec && watchIsTable) {
      html += `<div class="bs-section-banner" id="port-watch">`;
      html += `<h2 class="bs-section-title">${escapeHtml(watchSec.heading)}</h2>`;
      html += `<span class="bs-section-meta">Radar Candidates</span>`;
      html += `</div>`;
      html += `<section class="bs-prose">${parseMarkdown(watchSec.body)}</section>`;
    }

    // Render any additional H1 sections (e.g. Sheet Updates Audit, Mutual Funds, etc.)
    for (const { sec, id } of extraSecs) {
      html += `<div class="bs-section-banner" id="${id}">`;
      html += `<h2 class="bs-section-title">${escapeHtml(sec.heading || "Additional Notes")}</h2>`;
      html += `<span class="bs-section-meta">Portfolio Desk</span>`;
      html += `</div>`;
      html += `<section class="bs-prose">${parseMarkdown(sec.body)}</section>`;
    }

    return html;
  }

  /* ------------------------------------------------------------------------
     3. AI RESEARCH Broadsheet Renderer
     ------------------------------------------------------------------------ */

  function parseResearchItemBody(rawBody) {
    const lines = rawBody.split("\n");
    const metaLines = [];
    const restLines = [];
    let inMeta = true;

    for (const line of lines) {
      const t = line.trim();
      if (inMeta && !t) continue;
      if (inMeta && t.startsWith("* **")) {
        metaLines.push(t.slice(2));
      } else {
        inMeta = false;
        restLines.push(line);
      }
    }

    const subSections = splitMarkdownByHeading(restLines.join("\n"), 3);
    return { metaLines, subSections };
  }

  function renderAiResearchBroadsheet(md, toolbarEl) {
    const h1Sections = splitMarkdownByHeading(md, 1);
    const editionSec = h1Sections.find((s) => /weekly ai research/i.test(s.heading));
    const part1Sec = h1Sections.find(
      (s) => s !== editionSec && (/part 1/i.test(s.heading) || /research papers/i.test(s.heading))
    );
    const part2Sec = h1Sections.find(
      (s) => s !== editionSec && s !== part1Sec && (/part 2/i.test(s.heading) || /articles|essays/i.test(s.heading))
    );

    const papers = part1Sec ? splitMarkdownByHeading(part1Sec.body, 2) : [];
    const essays = part2Sec ? splitMarkdownByHeading(part2Sec.body, 2) : [];

    const indexItems = [
      ...(papers.length ? [{ id: "ai-part-1", label: `Part I: Research Papers (${papers.length})` }] : []),
      ...(essays.length ? [{ id: "ai-part-2", label: `Part II: Long-Form Essays (${essays.length})` }] : []),
      ...papers.slice(0, 4).map((p, i) => ({
        id: `paper-${i + 1}`,
        label: p.heading.replace(/^\d+\.\s*/, "").split(":")[0],
      })),
    ];

    let html = renderIndexBar(indexItems);

    if (editionSec) {
      html += `<div class="bs-meta-line" style="margin-bottom:1.5rem;">${escapeHtml(editionSec.heading)}</div>`;
    }

    // PART 1: RESEARCH PAPERS
    if (papers.length) {
      html += `<div class="bs-section-banner" id="ai-part-1" data-part-banner="papers">`;
      html += `<h2 class="bs-section-title">Part I · High-Impact AI Research Papers</h2>`;
      html += `<span class="bs-section-meta">${papers.length} Peer &amp; Preprint Reviews</span>`;
      html += `</div>`;

      // Lead Paper (Paper 01) as a full-width 2-column broadsheet spread
      const lead = papers[0];
      const leadParsed = parseResearchItemBody(lead.body);
      const leadSummary = leadParsed.subSections.find((s) => /executive summary/i.test(s.heading));
      const leadOther = leadParsed.subSections.filter((s) => s !== leadSummary);

      html += `<article class="bs-split research-entry" id="paper-1" data-part="papers" style="padding-bottom:2rem;border-bottom:1px solid var(--rule-strong);margin-bottom:2rem;">`;
      html += `<div class="bs-split-left bs-prose">`;
      html += `<span class="np-kicker">Lead Paper · 01</span>`;
      html += `<h3 class="bs-headline-xl" style="margin-top:0;color:var(--ink-primary);text-transform:none;letter-spacing:-0.015em;">${escapeHtml(lead.heading.replace(/^\d+\.\s*/, ""))}</h3>`;
      if (leadParsed.metaLines.length) {
        html += `<div class="bs-meta-line">${leadParsed.metaLines.map((m) => renderInline(m)).join(" · ")}</div>`;
      }
      if (leadSummary) {
        html += addDropCapToFirstParagraph(parseMarkdown(leadSummary.body));
      }
      html += `</div>`;

      html += `<div class="bs-split-right bs-prose">`;
      for (const sub of leadOther) {
        html += `<h4 class="bs-subhead">${escapeHtml(sub.heading)}</h4>`;
        html += parseMarkdown(sub.body);
      }
      html += `</div>`;
      html += `</article>`;

      // Remaining Papers in 2-Column Broadsheet Grid
      if (papers.length > 1) {
        html += `<section class="bs-grid-2" data-part-group="papers">`;
        papers.slice(1).forEach((paper, idx) => {
          const num = idx + 2;
          const parsed = parseResearchItemBody(paper.body);
          html += `<article class="bs-story bs-prose research-entry" id="paper-${num}" data-part="papers">`;
          html += `<span class="np-kicker">Paper 0${num}</span>`;
          html += `<h3 class="bs-headline-lg" style="margin-top:0;color:var(--ink-primary);text-transform:none;letter-spacing:0;">${escapeHtml(paper.heading.replace(/^\d+\.\s*/, ""))}</h3>`;
          if (parsed.metaLines.length) {
            html += `<div class="bs-meta-line">${parsed.metaLines.map((m) => renderInline(m)).join("<br />")}</div>`;
          }
          for (const sub of parsed.subSections) {
            html += `<h4 class="bs-subhead">${escapeHtml(sub.heading)}</h4>`;
            html += parseMarkdown(sub.body);
          }
          html += `</article>`;
        });
        html += `</section>`;
      }
    }

    // PART 2: LONG-FORM ESSAYS
    if (essays.length) {
      html += `<div class="bs-section-banner" id="ai-part-2" data-part-banner="essays">`;
      html += `<h2 class="bs-section-title">Part II · Deep Long-Form AI Articles &amp; Essays</h2>`;
      html += `<span class="bs-section-meta">${essays.length} Featured Essays</span>`;
      html += `</div>`;

      html += `<section class="bs-grid-2" data-part-group="essays">`;
      essays.forEach((essay, idx) => {
        const num = idx + 1;
        const parsed = parseResearchItemBody(essay.body);
        html += `<article class="bs-story bs-prose research-entry" id="essay-${num}" data-part="essays">`;
        html += `<span class="np-kicker">Essay 0${num}</span>`;
        html += `<h3 class="bs-headline-lg" style="margin-top:0;color:var(--ink-primary);text-transform:none;letter-spacing:0;">${escapeHtml(essay.heading.replace(/^\d+\.\s*/, ""))}</h3>`;
        if (parsed.metaLines.length) {
          html += `<div class="bs-meta-line">${parsed.metaLines.map((m) => renderInline(m)).join("<br />")}</div>`;
        }
        for (const sub of parsed.subSections) {
          html += `<h4 class="bs-subhead">${escapeHtml(sub.heading)}</h4>`;
          html += parseMarkdown(sub.body);
        }
        html += `</article>`;
      });
      html += `</section>`;
    }

    return { html, papersCount: papers.length, essaysCount: essays.length };
  }

  function wireAiResearchToolbar(containerEl, toolbarEl, papersCount, essaysCount) {
    if (!toolbarEl) return;
    const entries = Array.from(containerEl.querySelectorAll(".research-entry"));
    toolbarEl.classList.remove("hidden");
    toolbarEl.innerHTML = `
      <input type="search" id="researchSearchInput" class="desk-search" placeholder="Search papers, authors, topics (e.g. MCP, spatial, interpretability)…" autocomplete="off" />
      <div class="desk-pills" role="group" aria-label="Filter by section">
        <button type="button" class="desk-pill active" data-part-filter="all">All (${entries.length})</button>
        <button type="button" class="desk-pill" data-part-filter="papers">Research Papers (${papersCount})</button>
        <button type="button" class="desk-pill" data-part-filter="essays">Long-Form Essays (${essaysCount})</button>
      </div>
    `;

    let activePart = "all";
    let query = "";

    function applyFilter() {
      const q = query.trim().toLowerCase();
      entries.forEach((entry) => {
        const partOk = activePart === "all" || entry.dataset.part === activePart;
        const textOk = !q || entry.textContent.toLowerCase().includes(q);
        entry.classList.toggle("is-filtered-out", !(partOk && textOk));
      });
      containerEl.querySelectorAll("[data-part-banner]").forEach((banner) => {
        const p = banner.dataset.partBanner;
        banner.classList.toggle("hidden", activePart !== "all" && activePart !== p);
      });
    }

    toolbarEl.querySelector("#researchSearchInput").addEventListener("input", (e) => {
      query = e.target.value;
      applyFilter();
    });

    toolbarEl.querySelectorAll("[data-part-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePart = btn.dataset.partFilter;
        toolbarEl.querySelectorAll("[data-part-filter]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        applyFilter();
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. HEALTH & LONGEVITY Broadsheet Renderer
     ------------------------------------------------------------------------ */

  function renderHealthBroadsheet(md) {
    const h1Sections = splitMarkdownByHeading(md, 1);
    const headerSec = h1Sections.find((s) => /vitality|digest/i.test(s.heading));
    const features = h1Sections.filter((s) => /feature article/i.test(s.heading));
    const summarySec = h1Sections.find((s) => /summary/i.test(s.heading));

    const indexItems = [
      ...features.map((f, i) => ({
        id: `health-feature-${i + 1}`,
        label: f.heading.replace(/^FEATURE ARTICLE \d+:\s*/i, ""),
      })),
      ...(summarySec ? [{ id: "health-summary-table", label: "Actionable Summary" }] : []),
    ];

    let html = renderIndexBar(indexItems);

    if (headerSec && headerSec.body) {
      html += `<div class="bs-meta-line" style="margin-bottom:1.75rem;">${renderInline(headerSec.body)}</div>`;
    }

    function parseFeature(feat) {
      const h2s = splitMarkdownByHeading(feat.body, 2);
      const item = h2s[0] || { rawHeading: feat.heading, heading: feat.heading, body: feat.body };
      const lines = item.body.split("\n");
      let sourceLine = "";
      const rest = [];
      for (const l of lines) {
        const t = l.trim();
        if (!sourceLine && /^\*\*Source:\*\*/i.test(t)) {
          sourceLine = t;
        } else if (/^\\?\|-{3,}\\?\|$/.test(t)) {
          continue;
        } else {
          rest.push(l);
        }
      }
      return {
        kicker: feat.heading,
        titleHtml: renderInline(item.rawHeading || feat.heading),
        sourceHtml: sourceLine ? renderInline(sourceLine) : "",
        bodyMd: rest.join("\n").trim(),
      };
    }

    // Lead Feature (Feature 1) as a full-width 2-column broadsheet spread
    if (features.length) {
      const lead = parseFeature(features[0]);
      // Split bullets: The Study on left, Findings & Takeaways on right
      const bodyLines = lead.bodyMd.split("\n");
      const findingsIdx = bodyLines.findIndex((l) => /^\*\s+\*\*(Key Findings|Actionable)/i.test(l.trim()));
      const leftMd = findingsIdx > 0 ? bodyLines.slice(0, findingsIdx).join("\n") : lead.bodyMd;
      const rightMd = findingsIdx > 0 ? bodyLines.slice(findingsIdx).join("\n") : "";

      html += `<article class="bs-split" id="health-feature-1">`;
      html += `<div class="bs-split-left bs-prose">`;
      html += `<span class="np-kicker">${escapeHtml(lead.kicker)}</span>`;
      html += `<h2 class="bs-headline-xl">${lead.titleHtml}</h2>`;
      if (lead.sourceHtml) {
        html += `<div class="bs-meta-line">${lead.sourceHtml}</div>`;
      }
      html += parseMarkdown(leftMd);
      html += `</div>`;

      html += `<div class="bs-split-right bs-prose">`;
      html += `<div class="bs-sidebar-box">`;
      html += `<span class="np-kicker">Clinical Evidence &amp; Protocol</span>`;
      html += parseMarkdown(rightMd || leftMd);
      html += `</div>`;
      html += `</div>`;
      html += `</article>`;
    }

    // Remaining Features in 2-Column Broadsheet Spread
    if (features.length > 1) {
      html += `<hr class="np-rule-double" />`;
      html += `<section class="bs-grid-2">`;
      features.slice(1).forEach((feat, idx) => {
        const parsed = parseFeature(feat);
        html += `<article class="bs-story bs-prose" id="health-feature-${idx + 2}">`;
        html += `<span class="np-kicker">${escapeHtml(parsed.kicker)}</span>`;
        html += `<h2 class="bs-headline-lg">${parsed.titleHtml}</h2>`;
        if (parsed.sourceHtml) {
          html += `<div class="bs-meta-line">${parsed.sourceHtml}</div>`;
        }
        html += parseMarkdown(parsed.bodyMd);
        html += `</article>`;
      });
      html += `</section>`;
    }

    // Full-Width Actionable Summary Table
    if (summarySec) {
      html += `<div class="bs-section-banner" id="health-summary-table">`;
      html += `<h2 class="bs-section-title">${escapeHtml(summarySec.heading)}</h2>`;
      html += `<span class="bs-section-meta">Evidence-Based Benchmarks</span>`;
      html += `</div>`;
      html += `<section>${parseMarkdown(summarySec.body)}</section>`;
    }

    return html;
  }

  /* ------------------------------------------------------------------------
     Sync Status Helper
     ------------------------------------------------------------------------ */

  function setSyncState(state, message) {
    const pill = document.getElementById("npSyncPill");
    const text = document.getElementById("npSyncText");
    const timeEl = document.getElementById("npLastSynced");

    if (pill) {
      pill.classList.remove("is-loading", "is-live", "is-fallback");
      pill.classList.add(`is-${state}`);
    }
    if (text) text.textContent = message;
    if (timeEl && (state === "live" || state === "fallback")) {
      timeEl.textContent = `Updated ${formatTimeNow()}`;
    }
  }

  /* ------------------------------------------------------------------------
     5. GENERIC EDITORIAL Broadsheet Renderer (for custom Google Doc desks)
     ------------------------------------------------------------------------ */

  function renderEditorialBroadsheet(md) {
    const level = detectBiscopeHeadingLevel(md);
    const sections = splitMarkdownByHeading(md, level).filter((s) => s.heading || s.body);
    if (!sections.length) {
      return `<div class="bs-prose">${addDropCapToFirstParagraph(parseMarkdown(md))}</div>`;
    }

    const indexItems = sections
      .filter((s) => s.heading)
      .map((s, idx) => ({
        id: `ed-sec-${idx + 1}-${slugify(s.heading)}`,
        label: shortenNavLabel(s.heading),
      }));

    let html = renderIndexBar(indexItems);
    const lead = sections[0];
    const rest = sections.slice(1);

    html += `<article class="bs-prose" id="ed-sec-1-${slugify(lead.heading || "lead")}">`;
    if (lead.heading) {
      html += `<h2 class="bs-headline-xl">${escapeHtml(lead.heading)}</h2>`;
    }
    html += addDropCapToFirstParagraph(parseMarkdown(lead.body));
    html += `</article>`;

    rest.forEach((sec, idx) => {
      const id = `ed-sec-${idx + 2}-${slugify(sec.heading || "section")}`;
      html += renderBiscopeTopicDesk(sec, id);
    });

    return html;
  }

  function hydrateDateline() {
    const el = document.getElementById("npEditionDate");
    if (el) el.textContent = formatTodayDateline();
  }

  function isPlaceholderId(id) {
    return !id || /^YOUR_/i.test(String(id).trim());
  }

  function hydrateSiteChrome(activeSlug) {
    hydrateDateline();

    // Optional custom accent color
    if (SITE.accentColor && document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--vermilion", SITE.accentColor);
    }

    if (!document.querySelector) return;

    // Masthead title, motto, edition label, desk count
    const titleEl = document.querySelector(".np-title");
    if (titleEl && SITE.title) titleEl.textContent = SITE.title;

    const mottoEl = document.querySelector(".np-motto");
    if (mottoEl && SITE.motto) mottoEl.textContent = SITE.motto;

    const leftEarStrong = document.querySelector(".np-masthead-grid .np-ear:first-child strong");
    if (leftEarStrong && SITE.editionLabel) leftEarStrong.textContent = SITE.editionLabel;

    const rightEarStrong = document.querySelector(".np-ear-right strong");
    const rightEarSpan = document.querySelector(".np-ear-right span");
    const activeDesk = activeSlug && activeSlug !== "front-page" ? DESKS[activeSlug] : null;
    if (activeDesk) {
      if (rightEarStrong) rightEarStrong.textContent = `Section ${activeDesk.sectionNum}`;
      if (rightEarSpan) rightEarSpan.textContent = activeDesk.kicker;
      if (document.title !== undefined) {
        document.title = `${activeDesk.name} — ${SITE.title}`;
      }
    } else if (activeSlug === "front-page") {
      if (rightEarStrong) {
        rightEarStrong.textContent = `${DESK_LIST.length} Live ${DESK_LIST.length === 1 ? "Desk" : "Desks"}`;
      }
      if (document.title !== undefined) {
        document.title = `${SITE.title} — Personal Live Newspaper`;
      }
    }

    // Dynamic sticky navigation bar
    const homeHref = withConfigParam("index.html");
    const setupHref = withConfigParam("setup.html");
    const magazineHref = withConfigParam("magazine/");
    const navEl = document.querySelector(".np-nav");
    if (navEl) {
      const navParts = [
        `<a class="np-nav-link${activeSlug === "front-page" ? " active" : ""}" href="${escapeHtml(homeHref)}"${activeSlug === "front-page" ? ' aria-current="page"' : ""}>Front Page</a>`,
      ];
      for (const desk of DESK_LIST) {
        const isActive = activeSlug === desk.slug;
        navParts.push(
          `<span class="np-nav-sep" aria-hidden="true">·</span>` +
            `<a class="np-nav-link${isActive ? " active" : ""}" href="${escapeHtml(desk.page)}"${isActive ? ' aria-current="page"' : ""}>${escapeHtml(desk.shortName)}</a>`
        );
      }
      navEl.innerHTML = navParts.join("");
    }

    // Add Magazine Edition toggle button in utility bar
    const utilityRight = document.querySelector(".np-utility-right");
    if (utilityRight) {
      let magLink = document.getElementById("npMagazineLink");
      if (!magLink) {
        magLink = document.createElement("a");
        magLink.id = "npMagazineLink";
        magLink.className = "np-btn-subtle";
        magLink.title = "Switch to Magazine Edition";
        magLink.innerHTML =
          `<svg class="np-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>` +
          `<span>Magazine</span>`;
        utilityRight.insertBefore(magLink, utilityRight.firstChild);
      }
      magLink.setAttribute("href", magazineHref);
    }

    // Preserve ?c= on any static masthead / home / setup links
    if (HOSTED_CONFIG_ID && document.querySelectorAll) {
      document.querySelectorAll('a[href="index.html"], a[href="./index.html"]').forEach((a) => {
        a.setAttribute("href", homeHref);
      });
      document.querySelectorAll('a[href="setup.html"], a[href="./setup.html"]').forEach((a) => {
        a.setAttribute("href", setupHref);
      });
    }

    // Dynamic footer links & brand
    const footerLinksEl = document.querySelector(".np-footer-links");
    if (footerLinksEl) {
      footerLinksEl.innerHTML =
        `<a href="${escapeHtml(homeHref)}">Front Page</a>` +
        `<a href="${escapeHtml(magazineHref)}">Magazine</a>` +
        DESK_LIST.map(
          (desk) => `<a href="${escapeHtml(desk.page)}">${escapeHtml(desk.shortName)}</a>`
        ).join("") +
        `<a href="${escapeHtml(setupHref)}">${HOSTED_CONFIG_ID ? "Edit My Paper" : "Create Your Own"}</a>`;
    }

    const footerStrong = document.querySelector(".np-footer-inner strong");
    if (footerStrong && SITE.title) footerStrong.textContent = SITE.title;

    // Update Google Drive folder links
    if (DRIVE_FOLDER_URL && document.querySelectorAll) {
      document.querySelectorAll('a[href*="drive.google.com/drive/folders"]').forEach((a) => {
        a.href = DRIVE_FOLDER_URL;
      });
    }

    // Show a helpful banner if hosted ?c= config failed to load
    const existingBanner = document.getElementById("npHostedConfigError");
    if (HOSTED_CONFIG_ERROR) {
      const mainEl = document.querySelector("main") || document.body;
      if (mainEl && !existingBanner) {
        const docUrl = `https://docs.google.com/document/d/${encodeURIComponent(HOSTED_CONFIG_ID)}/edit`;
        const banner = document.createElement("div");
        banner.id = "npHostedConfigError";
        banner.className = "bs-sidebar-box bs-prose";
        banner.style.cssText = "max-width:1180px;margin:1rem auto;border-left:4px solid var(--vermilion);";
        banner.innerHTML =
          `<span class="np-kicker">Hosted Edition Notice</span>` +
          `<h3 class="bs-headline-md">Could not load your Biscope Config Google Doc</h3>` +
          `<p>${escapeHtml(HOSTED_CONFIG_ERROR)}</p>` +
          `<p><a href="${escapeHtml(docUrl)}" target="_blank" rel="noopener noreferrer">Open your Biscope Config Doc ↗</a> · <a href="${escapeHtml(setupHref)}">Fix in Setup Wizard</a></p>`;
        mainEl.prepend(banner);
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }

    // Hydrate active desk header & source links (used on desk.html and named doc pages)
    if (activeDesk) {
      const kickerEl = document.getElementById("deskKicker") || document.querySelector(".desk-header .np-kicker");
      const deskTitleEl = document.getElementById("deskTitle") || document.querySelector(".desk-header .desk-title");
      const deskSubEl = document.getElementById("deskSubtitle") || document.querySelector(".desk-header .desk-subtitle");
      if (kickerEl) kickerEl.textContent = activeDesk.kicker;
      if (deskTitleEl) deskTitleEl.textContent = activeDesk.name;
      if (deskSubEl && activeDesk.subtitle) deskSubEl.textContent = activeDesk.subtitle;

      if (activeDesk.sourceUrl) {
        const openBtn = document.getElementById("npOpenDocLink") || document.querySelector(".np-utility-right a.np-btn-subtle");
        if (openBtn) {
          openBtn.href = activeDesk.sourceUrl;
          const openSpan = openBtn.querySelector("span");
          if (openSpan && activeDesk.type === "html-file") openSpan.textContent = "Open in Drive";
        }
        const footerSource = document.querySelector(".np-footer-inner a[target='_blank']");
        if (footerSource) {
          footerSource.href = activeDesk.sourceUrl;
          const sourceKind =
            activeDesk.type === "html-file"
              ? "Google Drive HTML"
              : activeDesk.type === "doc"
                ? "Google Docs"
                : "Google Sheets";
          footerSource.textContent = `${activeDesk.name} (${sourceKind})`;
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Document Desk Page Controller (Broadsheet Mode)
     ------------------------------------------------------------------------ */

  async function initDocPage(explicitSlug) {
    await ready;

    let slug = explicitSlug;
    if (!slug && typeof window.location !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        slug = params.get("slug") || "";
      } catch {
        slug = "";
      }
    }
    if (!slug) {
      const firstDoc = DESK_LIST.find((d) => d.type === "doc" || d.type === "html-file");
      slug = firstDoc ? firstDoc.slug : "biscope";
    }

    const desk = DESKS[slug] || DESK_LIST.find((d) => d.template === slug) || DESK_LIST[0];
    if (!desk) {
      hydrateSiteChrome("front-page");
      return;
    }

    hydrateSiteChrome(desk.slug);

    const containerEl = document.getElementById("broadsheetContent") || document.getElementById("editorialArticle");
    const toolbarEl = document.getElementById("deskToolbar");
    const refreshBtn = document.getElementById("npRefreshBtn");

    // Interactive HTML File Desk (from Google Drive)
    if (desk.type === "html-file") {
      let latestHtml = "";

      function renderHtmlFrame(html) {
        latestHtml = html;
        if (toolbarEl) {
          toolbarEl.classList.remove("hidden");
          toolbarEl.innerHTML = `
            <div class="fp-section-label">Interactive HTML Feature · Sandboxed View</div>
            <div class="desk-pills">
              <button type="button" id="npHtmlFullscreenBtn" class="desk-pill active">Open Fullscreen Tab ↗</button>
              ${
                desk.sourceUrl
                  ? `<a class="desk-pill" style="text-decoration:none;" href="${escapeHtml(desk.sourceUrl)}" target="_blank" rel="noopener noreferrer">View in Drive ↗</a>`
                  : ""
              }
            </div>
          `;
          const fsBtn = document.getElementById("npHtmlFullscreenBtn");
          if (fsBtn) fsBtn.addEventListener("click", () => openHtmlInNewTab(latestHtml));
        }

        containerEl.innerHTML = "";
        const wrap = document.createElement("div");
        wrap.className = "np-html-frame-wrap";
        const frame = document.createElement("iframe");
        frame.className = "np-html-frame";
        frame.setAttribute("sandbox", "allow-scripts allow-popups allow-forms");
        frame.setAttribute("title", desk.name);
        frame.srcdoc = html;
        wrap.appendChild(frame);
        containerEl.appendChild(wrap);
      }

      async function loadHtmlDesk(forceLive) {
        setSyncState("loading", "Loading live HTML…");
        if (refreshBtn) refreshBtn.disabled = true;
        try {
          const res = await fetchDriveHtmlFile(desk, { forceLive });
          renderHtmlFrame(res.html);
          setSyncState("live", "Live · Google Drive HTML");
        } catch (err) {
          setSyncState("fallback", "Unable to load HTML");
          containerEl.innerHTML = `
            <div class="bs-sidebar-box bs-prose">
              <span class="np-kicker">Interactive HTML Desk</span>
              <h3 class="bs-headline-md">Could not load ${escapeHtml(desk.name)}</h3>
              <p>${escapeHtml((err && err.message) || "Unable to fetch this HTML file from Google Drive.")}</p>
              <p>Make sure the file is shared as <strong>Anyone with the link → Viewer</strong>${
                err && err.code === "WORKER_UPDATE_NEEDED"
                  ? " and that your Cloudflare Worker has been updated with the latest <code>workers/drive-folder-proxy/src/index.js</code>."
                  : "."
              }</p>
              ${
                desk.sourceUrl
                  ? `<p><a href="${escapeHtml(desk.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open file directly in Google Drive →</a></p>`
                  : ""
              }
            </div>
          `;
        } finally {
          if (refreshBtn) refreshBtn.disabled = false;
        }
      }

      if (refreshBtn) {
        refreshBtn.addEventListener("click", () => loadHtmlDesk(true));
      }
      loadHtmlDesk(true);
      return;
    }

    function renderBroadsheetContent(md) {
      const tpl = desk.template || desk.slug;
      if (tpl === "briefing" || tpl === "biscope") {
        containerEl.innerHTML = renderBiscopeBroadsheet(md, desk);
      } else if (tpl === "portfolio") {
        containerEl.innerHTML = renderPortfolioBroadsheet(md);
        const tableToolbar = document.getElementById("portfolioTableToolbar") || toolbarEl;
        enhancePortfolioTables(containerEl, tableToolbar);
      } else if (tpl === "research" || tpl === "ai-research") {
        const res = renderAiResearchBroadsheet(md, toolbarEl);
        containerEl.innerHTML = res.html;
        wireAiResearchToolbar(containerEl, toolbarEl, res.papersCount, res.essaysCount);
      } else if (tpl === "health") {
        containerEl.innerHTML = renderHealthBroadsheet(md);
      } else {
        containerEl.innerHTML = renderEditorialBroadsheet(md);
      }
    }

    if (isPlaceholderId(desk.docId) && !desk.fallback) {
      setSyncState("fallback", "Setup required");
      if (containerEl) {
        const setupHref = withConfigParam("setup.html");
        containerEl.innerHTML = `<div class="bs-sidebar-box bs-prose"><span class="np-kicker">Configuration Needed</span><h3 class="bs-headline-md">Connect your Google Doc for ${escapeHtml(desk.name)}</h3><p>Add a Google Doc ID for this desk in your <code>Biscope Config</code> Doc (or open the <a href="${escapeHtml(setupHref)}">Setup Wizard</a>) and set sharing to <strong>Anyone with the link → Viewer</strong>.</p></div>`;
      }
      return;
    }

    async function loadDesk(forceLive) {
      setSyncState("loading", "Syncing live edition…");
      if (refreshBtn) refreshBtn.disabled = true;

      if (!containerEl.dataset.rendered) {
        const cached = getCachedLiveDoc(desk.slug);
        if (cached) {
          renderBroadsheetContent(cached);
          containerEl.dataset.rendered = "1";
        }
      }

      try {
        const result = await fetchDocMarkdown(desk, { forceLive });
        renderBroadsheetContent(result.markdown);
        containerEl.dataset.rendered = "1";
        if (result.source === "live") {
          setSyncState("live", "Live · Google Docs");
        } else {
          setSyncState("fallback", "Snapshot edition");
        }
      } catch (err) {
        setSyncState("fallback", HOSTED_CONFIG_ID ? "Waiting for Doc content" : "Offline snapshot");
        if (!containerEl.dataset.rendered) {
          const setupHref = withConfigParam("setup.html");
          containerEl.innerHTML = HOSTED_CONFIG_ID
            ? `<div class="bs-sidebar-box bs-prose"><span class="np-kicker">Waiting for First Edition</span><h3 class="bs-headline-md">${escapeHtml(desk.name)} has no content yet</h3><p>Run your Gemini Scheduled Task for this desk, or make sure the Google Doc is shared as <strong>Anyone with the link → Viewer</strong>.</p><p>${desk.sourceUrl ? `<a href="${escapeHtml(desk.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open Google Doc ↗</a> · ` : ""}<a href="${escapeHtml(setupHref)}">Open Setup &amp; Prompts</a></p></div>`
            : `<p>Could not load ${escapeHtml(desk.name)}. <a href="${escapeHtml(desk.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open source document directly</a>.</p>`;
        }
      } finally {
        if (refreshBtn) refreshBtn.disabled = false;
      }
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => loadDesk(true));
    }

    loadDesk(true);
  }

  /* ------------------------------------------------------------------------
     Front Page (Homepage) Live Summary Controller
     ------------------------------------------------------------------------ */

  function truncateExcerpt(text, maxLen) {
    const clean = String(text || "").trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, "").replace(/[,;:\-—–]+$/, "");
    return `${cut || clean.slice(0, maxLen)}…`;
  }

  function extractBiscopeSummary(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const dateLine =
      lines.find((l) => /^\*\*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i.test(l.trim())) ||
      lines.find((l) => /^#\s+.*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i.test(l.trim())) ||
      "";
    const weatherLine = lines.find((l) => /^[*+-]\s+\*\*[^*]*weather[^*]*\*\*/i.test(l.trim())) || "";
    const globalLine =
      lines.find((l) => /^[*+-]\s+\*\*global\s+(?:overview|snapshot|summary)[^*]*\*\*/i.test(l.trim())) || "";
    const leadHeadingLine = lines.find((l) => /^#{1,4}\s+Lead\s+(?:Story|Editorial)/i.test(l.trim())) || "";

    let headline = leadHeadingLine ? cleanLeadTitle(leadHeadingLine) : "";

    // Find paragraph right after classic or standalone Lead Story heading
    let leadPara = "";
    const leadIdx = lines.findIndex((l) => /^#{1,4}\s+Lead\s+(?:Story|Editorial)/i.test(l.trim()));
    if (leadIdx !== -1) {
      for (let i = leadIdx + 1; i < lines.length; i++) {
        const t = lines[i].trim();
        if (t && !/^[*+-]\s+/.test(t) && !t.startsWith("#")) {
          leadPara = stripMarkdown(t);
          break;
        }
      }
    }

    // Grab top 3 Quick Hits bullets (classic format)
    const quickIdx = lines.findIndex((l) => /Quick Hits/i.test(l));
    const quickHits = [];
    if (quickIdx !== -1) {
      for (let i = quickIdx + 1; i < lines.length && quickHits.length < 3; i++) {
        const t = lines[i].trim();
        if (/^#{1,3}\s+/.test(t)) break;
        if (/^[*+-]\s+/.test(t)) {
          const clean = stripMarkdown(t.replace(/^[*+-]\s+/, ""));
          const colon = clean.indexOf(":");
          if (colon > 0 && colon < 45) {
            quickHits.push({
              topic: clean.slice(0, colon),
              body: truncateExcerpt(clean.slice(colon + 1).trim(), 170),
            });
          } else {
            quickHits.push({ topic: "Dispatch", body: truncateExcerpt(clean, 170) });
          }
        }
      }
    }

    // Multi-topic format fallback (e.g. Geopolitics, Stock Market, Hacker News, Security, Sports)
    if (!headline || !leadPara || !quickHits.length) {
      const headingLevel = detectBiscopeHeadingLevel(md);
      const sections = splitMarkdownByHeading(md, headingLevel);
      const introSec =
        sections.find((s) => /good morning/i.test(s.heading)) ||
        sections.find((s) => !s.heading && /local weather|global overview/i.test(s.body));
      const topicSections = sections.filter(
        (s) =>
          s !== introSec &&
          !/inbox|triage|spam|health|longevity|vitality|news digest|investigative/i.test(s.heading) &&
          (s.heading || s.body)
      );

      if (topicSections.length) {
        const leadDispatches = parseBiscopeSectionDispatches(topicSections[0].body);
        if (!headline) {
          headline =
            (leadDispatches[0] && leadDispatches[0].headline
              ? cleanLeadTitle(leadDispatches[0].headline)
              : topicSections[0].heading) || "";
        }
        if (!leadPara && leadDispatches[0] && leadDispatches[0].paragraphs.length) {
          leadPara = truncateExcerpt(stripMarkdown(leadDispatches[0].paragraphs[0]), 360);
        }

        if (!quickHits.length) {
          // Pick the top dispatch from each of the next topic desks
          for (const sec of topicSections.slice(1)) {
            if (quickHits.length >= 3) break;
            const dispatches = parseBiscopeSectionDispatches(sec.body);
            if (dispatches.length) {
              const first = dispatches[0];
              const bodyText = stripMarkdown(first.paragraphs[0] || "");
              const summary = first.headline ? `${first.headline} — ${bodyText}` : bodyText;
              quickHits.push({
                topic: shortenNavLabel(sec.heading || "Dispatch"),
                body: truncateExcerpt(summary, 175),
              });
            }
          }
          // Backfill from secondary items in the first topic section if needed
          for (const sub of leadDispatches.slice(1)) {
            if (quickHits.length >= 3) break;
            const bodyText = stripMarkdown(sub.paragraphs[0] || "");
            quickHits.push({
              topic: sub.headline || shortenNavLabel(topicSections[0].heading || "Dispatch"),
              body: truncateExcerpt(bodyText, 175),
            });
          }
        }
      }
    }

    return {
      date: stripMarkdown(dateLine),
      weather: stripMarkdown(weatherLine.replace(/^[*+-]\s+\*\*[^*]*weather[^*]*\*\*:?\s*/i, "")),
      headline: headline || "Daily World & Morning Briefing",
      lead:
        leadPara ||
        stripMarkdown(
          globalLine.replace(/^[*+-]\s+\*\*global\s+(?:overview|snapshot|summary)[^*]*\*\*:?\s*/i, "")
        ),
      quickHits,
    };
  }

  function extractPortfolioSummary(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const titleLine = lines.find((l) => /^#\s+.*Portfolio Advice/i.test(l.trim())) || "";
    const asOfLine = lines.find((l) => /^\*\*As of:?\*\*/i.test(l.trim())) || "";
    const gapLine =
      lines.find((l) => /Gap-Up|Nifty 50|Benchmark/i.test(l) && /^[*+-]\s+/.test(l.trim())) || "";
    const sipLine = lines.find((l) => /SIP Posture|SIP Guidance/i.test(l)) || "";

    const actions = [];
    const actIdx = lines.findIndex((l) => /^#{1,3}\s+.*Priority (?:Buy\/Sell )?Actions/i.test(l.trim()));
    if (actIdx !== -1) {
      for (let i = actIdx + 1; i < lines.length && actions.length < 3; i++) {
        const t = lines[i].trim();
        if (/^#\s+/.test(t)) break;
        if (/^##\s+/.test(t) && !/Priority Actions/i.test(t)) break;
        if (/^\d+\\?\.\s+/.test(t)) {
          const clean = stripMarkdown(t.replace(/^\d+\\?\.\s+/, ""));
          const colon = clean.indexOf(":");
          actions.push({
            title: colon > 0 ? clean.slice(0, colon) : "Action",
            detail: colon > 0 ? truncateExcerpt(clean.slice(colon + 1).trim(), 135) : truncateExcerpt(clean, 135),
          });
        }
      }
    }

    // Extract Nifty figure & SIP stance if present
    const cleanGap = stripMarkdown(gapLine);
    const niftyPctMatch = cleanGap.match(/Nifty 50[^%]*?([+-]?\d+(?:\.\d+)?%)/i);
    const niftyNote = niftyPctMatch
      ? `Nifty 50 ${niftyPctMatch[1]}`
      : "Indian Equities Brief";
    const sipMatch = stripMarkdown(sipLine).match(/(HOLD\s*\/\s*PAUSE SIP|RESUME SIP|DEPLOY|PAUSE)/i);
    const cleanTitle = stripMarkdown(titleLine);
    const edition = asOfLine
      ? stripMarkdown(asOfLine).replace(/^As of:\s*/i, "")
      : cleanTitle.replace(/^Portfolio Advice\s*[—–-]\s*/i, "");

    return {
      headline: cleanTitle || "Portfolio Advice — India Equities & Watchlist Review",
      edition,
      niftyNote,
      niftyDir: niftyPctMatch && niftyPctMatch[1].startsWith("-") ? "down" : "up",
      sipStance: sipMatch ? sipMatch[0] : "See Desk",
      summary: truncateExcerpt(cleanGap.replace(/^[*+-]\s*[^:]+:\s*/, ""), 280),
      actions,
    };
  }

  function extractAiSummary(md) {
    const lines = md.split("\n");
    const titleLine = lines.find((l) => /^#\s+/.test(l.trim())) || "";
    const h2s = lines
      .filter((l) => /^##\s+/.test(l.trim()))
      .map((l) => stripMarkdown(l).replace(/^\d+\.\s*/, ""));

    const part2Idx = lines.findIndex((l) => /^#\s+.*Part 2/i.test(l.trim()));
    let paperCount = h2s.length;
    let essayCount = 0;
    if (part2Idx !== -1) {
      paperCount = lines.slice(0, part2Idx).filter((l) => /^##\s+/.test(l.trim())).length;
      essayCount = lines.slice(part2Idx).filter((l) => /^##\s+/.test(l.trim())).length;
    }

    return {
      edition: stripMarkdown(titleLine).replace(/^Weekly AI Research[^:]*:\s*/i, ""),
      paperCount,
      essayCount,
      leadPaper: h2s[0] || "Weekly AI Research Papers",
      highlights: h2s.slice(0, 3),
    };
  }

  function extractHealthSummary(md) {
    const lines = md.split("\n");
    const editionLine = lines.find((l) => /Edition Date:/i.test(l)) || "";
    const articles = lines
      .filter((l) => /^##\s+/.test(l.trim()))
      .map((l) => stripMarkdown(l));

    return {
      edition: stripMarkdown(editionLine).replace(/^Edition Date:\s*/i, ""),
      leadArticle: articles[0] || "Vitality & Longevity Digest",
      articles: articles.slice(0, 3),
    };
  }

  function markDeskLoaded(deskKey) {
    if (!document.querySelector) return;
    const card = document.querySelector(`[data-fp-desk="${deskKey}"]`);
    if (card) card.classList.remove("fp-desk-loading");
  }

  function renderFrontPageData(data) {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) {
        el.textContent = val;
        if (el.classList) el.classList.remove("fp-loading-copy");
      }
    };

    // 1. Biscope Lead Dispatch
    if (data.biscope) {
      const b = extractBiscopeSummary(data.biscope);
      set("fpBiscopeDate", b.date);
      set("fpBiscopeHeadline", b.headline);
      set("fpBiscopeLead", b.lead);
      set("fpBiscopeWeather", b.weather);
      const list = document.getElementById("fpBiscopeHits");
      if (list && b.quickHits.length) {
        list.innerHTML = b.quickHits
          .map(
            (h) =>
              `<li><strong>${escapeHtml(h.topic)}:</strong> ${escapeHtml(h.body)}</li>`
          )
          .join("");
      }
      markDeskLoaded("biscope");
    }

    // 2. Portfolio Advice
    if (data.portfolio) {
      const p = extractPortfolioSummary(data.portfolio);
      set("fpPortfolioHeadline", p.headline);
      set("fpPortfolioDate", p.edition);
      set("fpPortfolioSummary", p.summary);
      set("fpPortfolioNifty", p.niftyNote);
      set("fpPortfolioSip", p.sipStance);
      const niftyEl = document.getElementById("fpPortfolioNifty");
      if (niftyEl && niftyEl.classList) {
        niftyEl.classList.toggle("is-up", p.niftyDir !== "down");
      }
      const sipEl = document.getElementById("fpPortfolioSip");
      if (sipEl && sipEl.classList) {
        sipEl.classList.toggle("is-hold", /HOLD|PAUSE/i.test(p.sipStance));
      }
      const list = document.getElementById("fpPortfolioActions");
      if (list && p.actions.length) {
        list.innerHTML = p.actions
          .map(
            (a) =>
              `<li><strong>${escapeHtml(a.title)}:</strong> ${escapeHtml(a.detail)}</li>`
          )
          .join("");
      }
      markDeskLoaded("portfolio");
    }

    // 3. AI Research
    if (data["ai-research"]) {
      const ai = extractAiSummary(data["ai-research"]);
      set("fpAiDate", ai.edition);
      set("fpAiHeadline", ai.leadPaper);
      const stats = document.getElementById("fpAiStats");
      if (stats) {
        stats.innerHTML = `
          <span class="fp-stat-chip">${ai.paperCount} Research Papers</span>
          <span class="fp-stat-chip">${ai.essayCount} Long-Form Essays</span>
        `;
      }
      const list = document.getElementById("fpAiList");
      if (list && ai.highlights.length) {
        list.innerHTML = ai.highlights
          .map((title) => `<li>${escapeHtml(title)}</li>`)
          .join("");
      }
      markDeskLoaded("ai-research");
    }

    // 4. Health & Longevity
    if (data.health) {
      const h = extractHealthSummary(data.health);
      set("fpHealthDate", h.edition);
      set("fpHealthHeadline", h.leadArticle);
      const list = document.getElementById("fpHealthList");
      if (list && h.articles.length) {
        list.innerHTML = h.articles
          .map((title) => `<li>${escapeHtml(title)}</li>`)
          .join("");
      }
      markDeskLoaded("health");
    }

    // 5. Bangalore Events
    if (data.events && Array.isArray(data.events)) {
      const total = data.events.length;
      const p1 = data.events.filter((e) =>
        String(e.priorityZone || e.zone || "").includes("Priority 1")
      ).length;
      const stats = document.getElementById("fpEventsStats");
      if (stats) {
        stats.innerHTML = `
          <span class="fp-stat-chip">${total} Live Listings</span>
          ${p1 ? `<span class="fp-stat-chip">${p1} Priority 1 · East</span>` : ""}
        `;
      }
      const list = document.getElementById("fpEventsList");
      if (list && data.events.length) {
        const sample = data.events.slice(0, 3);
        list.innerHTML = sample
          .map((ev) => {
            const name = ev.eventName || ev.name || ev.title || "Upcoming Event";
            const meta = [ev.dateDisplay || ev.date, ev.locality || ev.venue]
              .filter(Boolean)
              .join(" · ");
            return `<li><strong>${escapeHtml(name)}</strong>${meta ? " — " + escapeHtml(meta) : ""}</li>`;
          })
          .join("");
      }
      markDeskLoaded("events");
    }
  }

  function renderFrontPageDirectory() {
    if (!document.querySelector) return;
    const grid = document.querySelector(".fp-directory-grid");
    if (!grid) return;
    grid.innerHTML = DESK_LIST.map((desk) => {
      const kind = desk.type === "html-file" ? "HTML" : desk.type === "doc" ? "DOC" : "SHEET";
      return `
        <a class="fp-dir-card" href="${escapeHtml(desk.page)}">
          <span class="fp-dir-num">SECTION ${escapeHtml(desk.sectionNum)} · ${kind}</span>
          <span class="fp-dir-name">${escapeHtml(desk.name)}</span>
          <span class="fp-dir-desc">${escapeHtml(desk.description)}</span>
        </a>
      `;
    }).join("");
  }

  function hydrateFrontPageSlots(slots) {
    if (!document.querySelector) return;

    // Lead column links & weather label
    if (slots.lead) {
      const card = document.querySelector('[data-fp-desk="biscope"]');
      if (card) {
        const kicker = card.querySelector(".np-kicker");
        const headlineLink = document.getElementById("fpBiscopeHeadline");
        const weatherLabel = card.querySelector(".fp-weather-label");
        const cta = card.querySelector(".fp-cta");
        if (kicker) kicker.textContent = `Lead Dispatch · ${slots.lead.name}`;
        if (headlineLink) headlineLink.href = slots.lead.page;
        if (weatherLabel) weatherLabel.textContent = slots.lead.weatherLabel || SITE.city || "Local";
        if (cta) {
          cta.href = slots.lead.page;
          cta.innerHTML = `Read full ${escapeHtml(slots.lead.shortName)} briefing <span aria-hidden="true">→</span>`;
        }
      }
    }

    // Secondary column (Portfolio or any other configured secondary desk)
    const secCard = document.querySelector('[data-fp-desk="portfolio"]');
    if (secCard && slots.secondary) {
      const kicker = secCard.querySelector(".np-kicker");
      const headlineLink = document.getElementById("fpPortfolioHeadline");
      const marketBox = secCard.querySelector(".fp-market-box");
      const cta = secCard.querySelector(".fp-cta");
      const isPortfolio = slots.secondary.template === "portfolio";
      if (kicker) kicker.textContent = `${slots.secondary.kicker} · ${slots.secondary.name}`;
      if (headlineLink) headlineLink.href = slots.secondary.page;
      if (marketBox) marketBox.classList.toggle("hidden", !isPortfolio);
      if (cta) {
        cta.href = slots.secondary.page;
        cta.innerHTML = `Open ${escapeHtml(slots.secondary.name)} <span aria-hidden="true">→</span>`;
      }
    } else if (secCard && !slots.secondary) {
      secCard.classList.add("hidden");
    }

    // AI / Research column
    const aiCard = document.querySelector('[data-fp-desk="ai-research"]');
    if (aiCard && slots.research) {
      const kicker = aiCard.querySelector(".np-kicker");
      const headlineLink = document.getElementById("fpAiHeadline");
      const cta = aiCard.querySelector(".fp-cta");
      if (kicker) kicker.textContent = slots.research.kicker;
      if (headlineLink) headlineLink.href = slots.research.page;
      if (cta) {
        cta.href = slots.research.page;
        cta.innerHTML = `Read ${escapeHtml(slots.research.shortName)} <span aria-hidden="true">→</span>`;
      }
    } else if (aiCard && !slots.research) {
      aiCard.classList.add("hidden");
    }

    // Health column
    const healthCard = document.querySelector('[data-fp-desk="health"]');
    if (healthCard && slots.health) {
      const kicker = healthCard.querySelector(".np-kicker");
      const headlineLink = document.getElementById("fpHealthHeadline");
      const cta = healthCard.querySelector(".fp-cta");
      if (kicker) kicker.textContent = slots.health.kicker;
      if (headlineLink) headlineLink.href = slots.health.page;
      if (cta) {
        cta.href = slots.health.page;
        cta.innerHTML = `Read ${escapeHtml(slots.health.shortName)} <span aria-hidden="true">→</span>`;
      }
    } else if (healthCard && !slots.health) {
      healthCard.classList.add("hidden");
    }

    // Events column
    const eventsCard = document.querySelector('[data-fp-desk="events"]');
    if (eventsCard && slots.events) {
      const kicker = eventsCard.querySelector(".np-kicker");
      const headlineLink = eventsCard.querySelector(".fp-headline-md a");
      const cta = eventsCard.querySelector(".fp-cta");
      if (kicker) kicker.textContent = slots.events.kicker;
      if (headlineLink) {
        headlineLink.href = slots.events.page;
        headlineLink.textContent = `${slots.events.name}: Live Concerts, Theatre & Sports`;
      }
      if (cta) {
        cta.href = slots.events.page;
        cta.innerHTML = `Open ${escapeHtml(slots.events.shortName)} Guide <span aria-hidden="true">→</span>`;
      }
    } else if (eventsCard && !slots.events) {
      eventsCard.classList.add("hidden");
    }
  }

  function renderGenericSecondaryDoc(md, desk) {
    const tpl = desk.template;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) {
        el.textContent = val;
        if (el.classList) el.classList.remove("fp-loading-copy");
      }
    };
    const list = document.getElementById("fpPortfolioActions");

    if (tpl === "research" || tpl === "ai-research") {
      const ai = extractAiSummary(md);
      set("fpPortfolioHeadline", ai.leadPaper);
      set("fpPortfolioDate", ai.edition || desk.name);
      set("fpPortfolioSummary", `${ai.paperCount} research papers and ${ai.essayCount} long-form essays in this edition.`);
      if (list && ai.highlights.length) {
        list.innerHTML = ai.highlights.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
      }
    } else if (tpl === "health") {
      const h = extractHealthSummary(md);
      set("fpPortfolioHeadline", h.leadArticle);
      set("fpPortfolioDate", h.edition || desk.name);
      set("fpPortfolioSummary", desk.subtitle || "Evidence-based longevity science and clinical benchmarks.");
      if (list && h.articles.length) {
        list.innerHTML = h.articles.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
      }
    } else {
      const level = detectBiscopeHeadingLevel(md);
      const secs = splitMarkdownByHeading(md, level).filter((s) => s.heading || s.body);
      const first = secs[0];
      set("fpPortfolioHeadline", (first && first.heading) || desk.name);
      set("fpPortfolioDate", formatTodayDateline());
      set("fpPortfolioSummary", truncateExcerpt(stripMarkdown((first && first.body) || desk.subtitle), 240));
      if (list && secs.length > 1) {
        list.innerHTML = secs.slice(1, 4).map((s) => `<li><strong>${escapeHtml(s.heading || "Highlight")}</strong></li>`).join("");
      }
    }
    markDeskLoaded("portfolio");
  }

  async function initFrontPage() {
    await ready;

    hydrateSiteChrome("front-page");
    renderFrontPageDirectory();

    const refreshBtn = document.getElementById("npRefreshBtn");
    const slots = {
      lead:
        DESKS[FRONT_PAGE_CONFIG.leadDesk] ||
        DESK_LIST.find((d) => d.template === "briefing") ||
        DESK_LIST.find((d) => d.type === "doc"),
      secondary:
        DESKS[FRONT_PAGE_CONFIG.secondaryDesk] ||
        DESK_LIST.find((d) => d.template === "portfolio"),
      research: DESK_LIST.find((d) => d.template === "research" && d !== DESKS[FRONT_PAGE_CONFIG.secondaryDesk]),
      health: DESK_LIST.find((d) => d.template === "health" && d !== DESKS[FRONT_PAGE_CONFIG.secondaryDesk]),
      events: DESK_LIST.find((d) => d.type === "events-sheet"),
    };

    hydrateFrontPageSlots(slots);

    const slotEntries = [
      slots.lead ? { slot: "biscope", desk: slots.lead } : null,
      slots.secondary && slots.secondary.type === "doc" ? { slot: "portfolio", desk: slots.secondary } : null,
      slots.research ? { slot: "ai-research", desk: slots.research } : null,
      slots.health ? { slot: "health", desk: slots.health } : null,
    ].filter(Boolean);

    function renderSlot(slot, desk, markdown) {
      if (slot === "portfolio" && desk.template !== "portfolio") {
        renderGenericSecondaryDoc(markdown, desk);
      } else {
        renderFrontPageData({ [slot]: markdown });
      }
    }

    // Hydrate immediately from same-day live cache if present (never flashes stale snapshots)
    for (const { slot, desk } of slotEntries) {
      const cachedMd = getCachedLiveDoc(desk.slug);
      if (cachedMd) renderSlot(slot, desk, cachedMd);
    }

    async function loadAll(forceLive) {
      setSyncState("loading", `Syncing ${DESK_LIST.length} desks…`);
      if (refreshBtn) refreshBtn.disabled = true;

      let liveCount = 0;

      const eventsTask = (async () => {
        if (!slots.events || !slots.events.fallback) return;
        try {
          const evRes = await fetch(slots.events.fallback);
          if (evRes.ok) {
            const parsed = await evRes.json();
            const eventsData = Array.isArray(parsed) ? parsed : parsed.events || [];
            renderFrontPageData({ events: eventsData });
          }
        } catch {
          // ignore
        }
      })();

      const docTasks = slotEntries.map(async ({ slot, desk }) => {
        if (isPlaceholderId(desk.docId) && !desk.fallback) return;
        try {
          const res = await fetchDocMarkdown(desk, { forceLive });
          if (res.source === "live") liveCount++;
          renderSlot(slot, desk, res.markdown);
        } catch {
          // fallback already handled in fetchDocMarkdown
        }
      });

      await Promise.all([eventsTask, ...docTasks]);

      if (liveCount > 0) {
        setSyncState("live", `Live · ${liveCount}/${slotEntries.length} Docs Synced`);
      } else if (HOSTED_CONFIG_ID) {
        setSyncState("fallback", "Waiting for Doc content");
      } else {
        setSyncState("fallback", "Snapshot edition");
      }

      if (refreshBtn) refreshBtn.disabled = false;
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => {
        if (HOSTED_CONFIG_ID || HOSTED_FOLDER_ID) {
          await loadHostedConfig({ force: true });
          hydrateSiteChrome("front-page");
        }
        loadAll(true);
      });
    }

    // Fetch live Google Docs immediately; local snapshots are only used if a live fetch fails
    loadAll(true);
  }

  /* ------------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------------ */

  window.Newspaper = {
    SITE,
    DESKS,
    DESK_LIST,
    FRONT_PAGE_CONFIG,
    DRIVE_FOLDER_URL,
    DEFAULT_DRIVE_PROXY_URL,
    HOSTED_CONFIG_ID,
    HOSTED_FOLDER_ID,
    HOSTED_CONFIG_ERROR,
    getState: () => ({
      SITE,
      DESKS,
      DESK_LIST,
      FRONT_PAGE_CONFIG,
      DRIVE_FOLDER_URL,
      HOSTED_CONFIG_ID,
      HOSTED_FOLDER_ID,
      HOSTED_CONFIG_ERROR,
    }),
    ready,
    withConfigParam,
    parseConfigFromMarkdown,
    fetchDriveFolderManifest,
    fetchHostedConfigDoc,
    loadHostedConfig,
    fetchDocMarkdown,
    fetchDriveHtmlFile,
    openHtmlInNewTab,
    getCachedLiveDoc,
    parseMarkdown,
    renderInline,
    splitMarkdownByHeading,
    stripMarkdown,
    escapeHtml,
    truncateExcerpt,
    extractBiscopeSummary,
    extractPortfolioSummary,
    extractAiSummary,
    extractHealthSummary,
    enhancePortfolioTables,
    isPlaceholderId,
    initFrontPage,
    initDocPage,
    hydrateDateline,
    hydrateSiteChrome,
  };
})();
