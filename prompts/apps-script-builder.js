/* ==========================================================================
   Biscope — Extensible Free-Tier Google Apps Script Generator (Biscope.gs)
   ==========================================================================
   Generates a self-contained Google Apps Script that:
     1. Auto-creates and shares the Biscope Google Drive folder (Viewer).
     2. Auto-creates `Biscope Config` and every Desk Doc/Sheet INSIDE that
        folder (never in My Drive root).
     3. Reads `Biscope Config` dynamically on every run so users can add new
        desks/sections in setup.html later without ever editing the script.
     4. Fetches live news/weather/research from 100% free public sources
        (Open-Meteo, Google News RSS, Hacker News API, arXiv API, ScienceDaily)
        and synthesizes briefings using Free-Tier Gemini 3.8 Flash
        (no Google Search grounding billing, no credit card required).
   ========================================================================== */

(function (globalScope) {
  "use strict";

  function buildAppsScript(config, options) {
    const cfg = JSON.parse(JSON.stringify(config || {}));
    const opts = options || {};
    cfg.site = cfg.site || {};
    if (opts.readerName && !cfg.site.readerName) {
      cfg.site.readerName = opts.readerName;
    }
    if (opts.beats && !cfg.site.beats) {
      cfg.site.beats = opts.beats;
    }

    const configJson = JSON.stringify(cfg, null, 2);
    const defaultFolderName = `${cfg.site.title || "Biscope"} — Biscope`;

    return `/**
 * ============================================================================
 * Biscope — Personal Live-Synced Newspaper Automation (100% Free Tier)
 * ============================================================================
 * One-time setup (60 seconds):
 *   1. Get a free Gemini API key (no credit card): https://aistudio.google.com/apikey
 *   2. In Apps Script: Project Settings (gear icon) -> Script Properties -> Add:
 *        Property: GEMINI_API_KEY
 *        Value:    <your Gemini API key>
 *   3. Return to Editor (< >), select \`setupBiscope\` in the top dropdown,
 *      and click Run.
 *   4. Copy the personal newspaper link printed in the Execution Log!
 *
 * Adding new sections later (no script edits needed):
 *   Open https://biscope.primegraph.in/setup.html?c=<your-config-doc-id>,
 *   add/edit desks, paste the updated JSON into your "Biscope Config" Doc,
 *   and run \`runAllDesks\` (or wait for the next scheduled run).
 * ============================================================================
 */

const DEFAULT_MODEL = "gemini-3.8-flash";
const BISCOPE_HOST = "https://biscope.primegraph.in";
const DEFAULT_FOLDER_NAME = ${JSON.stringify(defaultFolderName)};

const INITIAL_CONFIG = ${configJson};

/* --------------------------------------------------------------------------
   1. ONE-TIME SETUP (Creates folder, sharing, Biscope Config, Docs & triggers)
   -------------------------------------------------------------------------- */

function setupBiscope() {
  const props = PropertiesService.getScriptProperties();
  const apiKey = (props.getProperty("GEMINI_API_KEY") || "").trim();
  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY! Open Project Settings (gear icon on left) -> Script Properties -> Add property "GEMINI_API_KEY" with your free key from https://aistudio.google.com/apikey, then run setupBiscope() again.'
    );
  }

  const folder = getOrCreateSharedFolder_(props);
  const folderId = folder.getId();
  const folderUrl = "https://drive.google.com/drive/folders/" + folderId + "?usp=sharing";

  // Seed or load Biscope Config Doc inside the shared folder
  const configDocFile = getOrCreateConfigDoc_(folder, props, folderUrl);
  const configDocId = configDocFile.getId();

  // Read live config, ensure every desk has a native Doc/Sheet inside the folder,
  // and write each desk's docId/sheetId back into Biscope Config so ?c= works immediately
  const cfg = loadLiveConfig_(folder, props);
  syncDeskFilesAndConfig_(folder, props, cfg, configDocFile);

  // Install daily (7:00 AM) and weekly (Sunday 7:30 AM) triggers
  installTriggers_();

  // Populate today's daily desks immediately so the front page isn't empty
  Logger.log("Running initial daily briefing generation...");
  runDailyDesks();

  Logger.log("================================================================");
  Logger.log("Biscope setup complete! Bookmark your personal newspaper link:");
  Logger.log(BISCOPE_HOST + "/?c=" + configDocId);
  Logger.log("Edit desks later at:");
  Logger.log(BISCOPE_HOST + "/setup.html?c=" + configDocId);
  Logger.log("Shared Google Drive Folder:");
  Logger.log(folderUrl);
  Logger.log("================================================================");
}

/* --------------------------------------------------------------------------
   2. SCHEDULED RUNNERS (Read live Biscope Config dynamically on every run)
   -------------------------------------------------------------------------- */

function runDailyDesks() {
  runDesksByCadence_("daily");
}

function runWeeklyDesks() {
  runDesksByCadence_("weekly");
}

function runAllDesks() {
  runDesksByCadence_("all");
}

function runDesksByCadence_(mode) {
  const props = PropertiesService.getScriptProperties();
  const folder = getOrCreateSharedFolder_(props);
  const cfg = loadLiveConfig_(folder, props);
  syncDeskFilesAndConfig_(folder, props, cfg);
  const desks = Array.isArray(cfg.desks) ? cfg.desks : [];

  desks.forEach(function (desk) {
    const cadence = getDeskCadence_(desk);
    if (mode !== "all" && cadence !== mode) return;

    try {
      Logger.log("Updating desk: " + (desk.name || desk.id) + " (" + cadence + ")");
      updateDesk_(folder, cfg, desk);
      Utilities.sleep(1500); // Stay comfortably within free-tier RPM limits
    } catch (err) {
      Logger.log("Error updating desk " + (desk.name || desk.id) + ": " + err.message);
    }
  });
}

function syncDeskFilesAndConfig_(folder, props, cfg, existingConfigFile) {
  const desks = Array.isArray(cfg.desks) ? cfg.desks : [];
  let changed = false;

  desks.forEach(function (desk) {
    const isSheet = (desk.type || "doc") !== "doc";
    const title = getDeskDriveTitle_(desk);
    const file = getOrCreateDeskFile_(folder, title, isSheet ? "sheet" : "doc");
    const fileId = file.getId();
    if (isSheet) {
      if (desk.sheetId !== fileId) {
        desk.sheetId = fileId;
        changed = true;
      }
    } else {
      if (desk.docId !== fileId) {
        desk.docId = fileId;
        changed = true;
      }
    }
  });

  if (changed) {
    const configFile =
      existingConfigFile ||
      findFileInFolder_(folder, "Biscope Config", "doc") ||
      (props.getProperty("BISCOPE_CONFIG_DOC_ID")
        ? DriveApp.getFileById(props.getProperty("BISCOPE_CONFIG_DOC_ID"))
        : null);
    if (configFile) {
      const doc = DocumentApp.openById(configFile.getId());
      doc.getBody().setText(JSON.stringify(cfg, null, 2));
      doc.saveAndClose();
      Logger.log("Synced desk file IDs into Biscope Config Doc.");
    }
  }
}

function getDeskCadence_(desk) {
  const type = desk.type || "doc";
  const tpl = desk.template || "editorial";
  if (type === "pulse-sheet") return "daily";
  if (type === "events-sheet") return "weekly";
  if (tpl === "briefing" || tpl === "portfolio") return "daily";
  return "weekly";
}

function getDeskDriveTitle_(desk) {
  if (desk.driveTitle) return String(desk.driveTitle).trim();
  const base = String(desk.name || desk.shortName || desk.id || "Untitled").trim();
  if ((desk.type || "") === "pulse-sheet" && !/history/i.test(base)) {
    return base + " History";
  }
  return base;
}

/* --------------------------------------------------------------------------
   3. DRIVE FOLDER & LIVE CONFIG MANAGEMENT (Always inside shared folder)
   -------------------------------------------------------------------------- */

function extractFolderId_(raw) {
  const s = String(raw || "").trim();
  if (!s || /YOUR_DRIVE_FOLDER_ID/i.test(s)) return "";
  const m = s.match(/\\/folders\\/([a-zA-Z0-9_-]{10,120})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{10,120}$/.test(s)) return s;
  return "";
}

function getOrCreateSharedFolder_(props) {
  const existingId =
    (props.getProperty("BISCOPE_FOLDER_ID") || "").trim() ||
    extractFolderId_(INITIAL_CONFIG.site && INITIAL_CONFIG.site.driveFolderUrl);

  if (existingId) {
    try {
      const f = DriveApp.getFolderById(existingId);
      props.setProperty("BISCOPE_FOLDER_ID", f.getId());
      return f;
    } catch (e) {
      Logger.log("Stored folder ID not accessible, creating a new shared folder.");
    }
  }

  const folder = DriveApp.createFolder(DEFAULT_FOLDER_NAME);
  try {
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    Logger.log(
      "Note: Could not set public sharing automatically (" +
        e.message +
        "). Please share the folder manually as Anyone with the link -> Viewer."
    );
  }
  props.setProperty("BISCOPE_FOLDER_ID", folder.getId());
  return folder;
}

function getOrCreateConfigDoc_(folder, props, folderUrl) {
  const existingId = (props.getProperty("BISCOPE_CONFIG_DOC_ID") || "").trim();
  if (existingId) {
    try {
      const f = DriveApp.getFileById(existingId);
      if (!f.isTrashed()) return f;
    } catch (e) {
      // Fall through to folder search
    }
  }

  const found = findFileInFolder_(folder, "Biscope Config", "doc");
  if (found) {
    props.setProperty("BISCOPE_CONFIG_DOC_ID", found.getId());
    return found;
  }

  const initialCopy = JSON.parse(JSON.stringify(INITIAL_CONFIG));
  initialCopy.site = initialCopy.site || {};
  initialCopy.site.driveFolderUrl = folderUrl;

  const doc = DocumentApp.create("Biscope Config");
  doc.getBody().setText(JSON.stringify(initialCopy, null, 2));
  doc.saveAndClose();

  const file = DriveApp.getFileById(doc.getId());
  file.moveTo(folder);
  props.setProperty("BISCOPE_CONFIG_DOC_ID", file.getId());
  return file;
}

function loadLiveConfig_(folder, props) {
  const configFile =
    findFileInFolder_(folder, "Biscope Config", "doc") ||
    (props.getProperty("BISCOPE_CONFIG_DOC_ID")
      ? DriveApp.getFileById(props.getProperty("BISCOPE_CONFIG_DOC_ID"))
      : null);

  if (configFile) {
    try {
      const text = DocumentApp.openById(configFile.getId()).getBody().getText();
      const first = text.indexOf("{");
      const last = text.lastIndexOf("}");
      if (first !== -1 && last > first) {
        const parsed = JSON.parse(text.slice(first, last + 1));
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.desks)) {
          return parsed;
        }
      }
    } catch (err) {
      Logger.log("Could not parse live Biscope Config Doc (" + err.message + "); falling back to INITIAL_CONFIG.");
    }
  }
  return INITIAL_CONFIG;
}

function normalizeTitle_(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findFileInFolder_(folder, title, kind) {
  const mime = kind === "sheet" ? MimeType.GOOGLE_SHEETS : MimeType.GOOGLE_DOCS;
  const target = normalizeTitle_(title);
  const it = folder.getFilesByType(mime);
  while (it.hasNext()) {
    const f = it.next();
    if (!f.isTrashed() && normalizeTitle_(f.getName()) === target) {
      return f;
    }
  }
  return null;
}

function getOrCreateDeskFile_(folder, title, kind) {
  const existing = findFileInFolder_(folder, title, kind);
  if (existing) return existing;

  let fileId = "";
  if (kind === "sheet") {
    const ss = SpreadsheetApp.create(title);
    fileId = ss.getId();
  } else {
    const doc = DocumentApp.create(title);
    doc.saveAndClose();
    fileId = doc.getId();
  }
  const file = DriveApp.getFileById(fileId);
  file.moveTo(folder); // Always move into the shared folder (never leave in My Drive root)
  return file;
}

function installTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    const fn = t.getHandlerFunction();
    if (fn === "runDailyDesks" || fn === "runWeeklyDesks") {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger("runDailyDesks").timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger("runWeeklyDesks")
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(7)
    .nearMinute(30)
    .create();
}

/* --------------------------------------------------------------------------
   4. FREE LIVE DATA FETCHERS (Zero API keys, zero credit card)
   -------------------------------------------------------------------------- */

function fetchWeatherForCity_(city) {
  try {
    const geoRes = UrlFetchApp.fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(city) +
        "&count=1&language=en&format=json",
      { muteHttpExceptions: true }
    );
    const geo = JSON.parse(geoRes.getContentText());
    if (!geo.results || !geo.results.length) return "Weather unavailable for " + city;
    const loc = geo.results[0];

    const wxRes = UrlFetchApp.fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
        loc.latitude +
        "&longitude=" +
        loc.longitude +
        "&current=temperature_2m,relative_humidity_2m,wind_speed_10m" +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
        "&timezone=auto&forecast_days=1",
      { muteHttpExceptions: true }
    );
    const wx = JSON.parse(wxRes.getContentText());
    const c = wx.current || {};
    const d = wx.daily || {};
    return (
      loc.name +
      (loc.country ? ", " + loc.country : "") +
      ": Current " +
      c.temperature_2m +
      "°C, humidity " +
      c.relative_humidity_2m +
      "%, wind " +
      c.wind_speed_10m +
      " km/h; High " +
      (d.temperature_2m_max ? d.temperature_2m_max[0] : "?") +
      "°C / Low " +
      (d.temperature_2m_min ? d.temperature_2m_min[0] : "?") +
      "°C, rain chance " +
      (d.precipitation_probability_max ? d.precipitation_probability_max[0] : 0) +
      "% (Source: https://open-meteo.com/)"
    );
  } catch (e) {
    return "Weather lookup failed for " + city;
  }
}

function fetchGoogleNewsRss_(query, maxItems) {
  try {
    const url =
      "https://news.google.com/rss/search?q=" +
      encodeURIComponent(query + " when:2d") +
      "&hl=en-US&gl=US&ceid=US:en";
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return [];
    const doc = XmlService.parse(res.getContentText());
    const channel = doc.getRootElement().getChild("channel");
    if (!channel) return [];
    const items = channel.getChildren("item").slice(0, maxItems || 6);
    return items.map(function (it) {
      const title = it.getChildText("title") || "";
      const link = it.getChildText("link") || "";
      const pubDate = it.getChildText("pubDate") || "";
      return { title: title, link: link, pubDate: pubDate };
    });
  } catch (e) {
    return [];
  }
}

function fetchHackerNewsTop_(maxItems) {
  try {
    const idsRes = UrlFetchApp.fetch("https://hacker-news.firebaseio.com/v0/topstories.json", {
      muteHttpExceptions: true,
    });
    const ids = JSON.parse(idsRes.getContentText()).slice(0, maxItems || 6);
    return ids
      .map(function (id) {
        try {
          const item = JSON.parse(
            UrlFetchApp.fetch("https://hacker-news.firebaseio.com/v0/item/" + id + ".json", {
              muteHttpExceptions: true,
            }).getContentText()
          );
          return {
            title: item.title || "",
            link: item.url || "https://news.ycombinator.com/item?id=" + id,
            score: item.score || 0,
          };
        } catch (e) {
          return null;
        }
      })
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

function fetchArxivPapers_(query, maxItems) {
  try {
    const url =
      "https://export.arxiv.org/api/query?search_query=all:" +
      encodeURIComponent(query || "artificial intelligence OR large language models") +
      "&sortBy=submittedDate&sortOrder=descending&max_results=" +
      (maxItems || 8);
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return [];
    const doc = XmlService.parse(res.getContentText());
    const atom = XmlService.getNamespace("http://www.w3.org/2005/Atom");
    return doc
      .getRootElement()
      .getChildren("entry", atom)
      .map(function (entry) {
        return {
          title: (entry.getChildText("title", atom) || "").replace(/\\s+/g, " ").trim(),
          link: (entry.getChildText("id", atom) || "").trim(),
          summary: (entry.getChildText("summary", atom) || "").replace(/\\s+/g, " ").trim().slice(0, 500),
        };
      });
  } catch (e) {
    return [];
  }
}

function fetchScienceDailyRss_(maxItems) {
  try {
    const res = UrlFetchApp.fetch("https://www.sciencedaily.com/rss/health_medicine.xml", {
      muteHttpExceptions: true,
    });
    if (res.getResponseCode() !== 200) return [];
    const doc = XmlService.parse(res.getContentText());
    const channel = doc.getRootElement().getChild("channel");
    if (!channel) return [];
    return channel
      .getChildren("item")
      .slice(0, maxItems || 8)
      .map(function (it) {
        return {
          title: it.getChildText("title") || "",
          link: it.getChildText("link") || "",
          summary: (it.getChildText("description") || "").replace(/<[^>]+>/g, "").trim().slice(0, 400),
        };
      });
  } catch (e) {
    return [];
  }
}

function formatSourceItems_(items) {
  return items
    .map(function (it, i) {
      return (
        i +
        1 +
        ". " +
        it.title +
        " | URL: " +
        it.link +
        (it.summary ? " | Summary: " + it.summary : "")
      );
    })
    .join("\\n");
}

/* --------------------------------------------------------------------------
   5. FREE-TIER GEMINI API CALLER (Retry + Model Fallback on 503/429 spikes)
   -------------------------------------------------------------------------- */

const FREE_TIER_FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];

function callGeminiFree_(prompt) {
  const props = PropertiesService.getScriptProperties();
  const apiKey = (props.getProperty("GEMINI_API_KEY") || "").trim();
  const preferred = (props.getProperty("GEMINI_MODEL") || DEFAULT_MODEL).trim();
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY in Script Properties.");

  const models = [preferred].concat(
    FREE_TIER_FALLBACK_MODELS.filter(function (m) {
      return m !== preferred;
    })
  );

  let lastErr = "Gemini API request failed.";

  for (let mi = 0; mi < models.length; mi++) {
    const model = models[mi];
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = UrlFetchApp.fetch(url, {
        method: "post",
        contentType: "application/json",
        muteHttpExceptions: true,
        payload: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4 },
        }),
      });

      const code = res.getResponseCode();
      const body = res.getContentText();

      if (code === 200) {
        const json = JSON.parse(body);
        const parts =
          json.candidates &&
          json.candidates[0] &&
          json.candidates[0].content &&
          json.candidates[0].content.parts;
        if (parts && parts.length) {
          Logger.log("Generated with model: " + model);
          return parts
            .map(function (p) {
              return p.text || "";
            })
            .join("\\n")
            .trim();
        }
        lastErr = "Gemini API (" + model + ") returned an empty response.";
        break;
      }

      lastErr = "Gemini API (" + model + ") HTTP " + code + ": " + body.slice(0, 300);

      // Fail fast on auth/invalid-request errors (don't retry bad keys)
      if (code === 400 || code === 401 || code === 403) {
        throw new Error(lastErr);
      }

      // Model not found -> move immediately to next fallback model
      if (code === 404) {
        Logger.log("Model " + model + " unavailable (404); trying next fallback model...");
        break;
      }

      // Transient overload / rate limit (503, 429, 500) -> retry once, then try next model
      if (attempt < 2) {
        Logger.log("Model " + model + " returned HTTP " + code + "; retrying in 3s...");
        Utilities.sleep(3000);
      } else {
        Logger.log("Model " + model + " busy (HTTP " + code + "); switching to next fallback model...");
      }
    }
  }

  throw new Error(lastErr);
}

/* --------------------------------------------------------------------------
   6. DESK UPDATERS (Supports built-in desks + any custom desks added later!)
   -------------------------------------------------------------------------- */

function updateDesk_(folder, cfg, desk) {
  const site = cfg.site || {};
  const city = desk.weatherLabel || desk.city || site.city || "San Francisco";
  const reader = site.readerName || "Reader";
  const tz = Session.getScriptTimeZone() || "UTC";
  const nowStr = Utilities.formatDate(new Date(), tz, "EEEE, dd MMMM yyyy | h:mm a z");
  const type = desk.type || "doc";
  const tpl = desk.template || "editorial";
  const title = getDeskDriveTitle_(desk);

  if (type === "events-sheet") {
    const file = getOrCreateDeskFile_(folder, title, "sheet");
    const items = fetchGoogleNewsRss_(city + " concerts OR theatre OR live sports events", 12);
    const prompt =
      "Using ONLY the verified items below for " +
      city +
      ", output a valid JSON array of up to 10 upcoming event objects with keys: " +
      "priority_zone, event_name, category, date_time, venue, neighborhood, price_range, link, notes.\\n" +
      "Return ONLY raw JSON (no markdown fences).\\n\\nSOURCES:\\n" +
      formatSourceItems_(items);
    const raw = callGeminiFree_(prompt);
    writeJsonArrayToSheet_(
      file.getId(),
      ["Priority Zone", "Event Name", "Category", "Date & Time", "Venue", "Neighborhood", "Price Range", "Booking Link", "Notes"],
      ["priority_zone", "event_name", "category", "date_time", "venue", "neighborhood", "price_range", "link", "notes"],
      raw,
      false
    );
    return;
  }

  if (type === "pulse-sheet") {
    const file = getOrCreateDeskFile_(folder, title, "sheet");
    const brand = desk.brandName || desk.name || "Brand";
    const items = fetchGoogleNewsRss_(brand + " product OR developer OR sentiment", 10);
    const todayIso = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
    const prompt =
      "Analyze organic sentiment for " +
      brand +
      " from the verified items below and return ONLY a raw JSON object (no markdown fences) with keys: " +
      "date (" +
      todayIso +
      "), overall_score (0-100), delta_vs_prev (0), reddit_score, hn_score, x_score, forums_score, " +
      "executive_summary, doing_well_json (JSON string array), doing_poorly_json (JSON string array), mentions_json (JSON string array using ONLY URLs from SOURCES).\\n\\nSOURCES:\\n" +
      formatSourceItems_(items);
    const raw = callGeminiFree_(prompt);
    appendPulseRowToSheet_(file.getId(), raw);
    return;
  }

  // Google Doc desks (briefing, research, health, portfolio, or any custom editorial desk)
  const file = getOrCreateDeskFile_(folder, title, "doc");
  let prompt = "";

  if (tpl === "briefing") {
    const weather = fetchWeatherForCity_(city);
    const beats = String(site.beats || "Geopolitics, Markets & AI, Hacker News, Sports")
      .split(",")
      .map(function (b) {
        return b.trim();
      })
      .filter(Boolean);
    const beatFeeds = beats
      .map(function (beat) {
        const items = /hacker news/i.test(beat)
          ? fetchHackerNewsTop_(5)
          : fetchGoogleNewsRss_(beat, 5);
        return "BEAT [" + beat + "]:\\n" + formatSourceItems_(items);
      })
      .join("\\n\\n");
    const healthItems = fetchScienceDailyRss_(4);

    prompt =
      "You are my senior morning news editor. Using ONLY the real verified sources below (do NOT invent URLs or facts), write today's comprehensive newspaper briefing following this EXACT Markdown structure:\\n\\n" +
      "### Good Morning, " +
      reader +
      "!\\n\\n**" +
      nowStr +
      " — " +
      city +
      "**\\n\\n" +
      "* **Local Weather**: 1-2 sentence forecast from WEATHER below with link.\\n" +
      "* **Global Overview**: 2-3 sentence synthesis of today's top developments with inline markdown links.\\n\\n" +
      "### Daily Investigative News Digest\\n\\n" +
      "#### Lead Story: [Headline of today's biggest story]\\n\\n" +
      "3-4 full paragraphs of analysis with inline markdown links.\\n\\n" +
      "#### Quick Hits Across Core Topics\\n\\n" +
      "* **[Topic]**: 3-5 detailed, self-sufficient sentences covering facts, numbers, actors, why it matters, and 1-2 inline source links (single top-level \`* \` bullet per item).\\n" +
      "(6-8 quick hits)\\n\\n" +
      beats
        .map(function (b) {
          return "### " + b + "\\n\\n* **[Story Headline] (**[Source](url)): Detailed paragraph.\\n* Second paragraph as a plain bullet.";
        })
        .join("\\n\\n") +
      "\\n\\n### Health & Longevity\\n\\n* **[Study Title] (**[Source](url)): 2-3 sentences from HEALTH SOURCES.\\n\\n" +
      "Strict rules: First line MUST be \`### Good Morning, " +
      reader +
      "!\`. Use \`###\` for sections and \`####\` ONLY for Lead Story and Quick Hits. Never use \`#\` or \`##\`.\\n\\n" +
      "WEATHER:\\n" +
      weather +
      "\\n\\n" +
      beatFeeds +
      "\\n\\nHEALTH SOURCES:\\n" +
      formatSourceItems_(healthItems);
  } else if (tpl === "research") {
    const papers = fetchArxivPapers_(desk.subtitle || desk.name, 8);
    const essays = fetchHackerNewsTop_(6);
    prompt =
      "You are my weekly research editor for " +
      (desk.name || "Research") +
      ". Using ONLY the verified sources below, write a deep digest using this EXACT hierarchy:\\n\\n" +
      "# " +
      (desk.name || "Weekly Research") +
      " — " +
      nowStr +
      "\\n\\n## Part I: Research Papers\\n### [Paper Title] ([arXiv](url))\\n2-3 paragraphs covering problem, method, and key results.\\n\\n" +
      "## Part II: Engineering & Long-Form Reading\\n### [Title] ([Source](url))\\n2 paragraphs summarizing core ideas.\\n\\n" +
      "ARXIV PAPERS:\\n" +
      formatSourceItems_(papers) +
      "\\n\\nESSAYS / HN:\\n" +
      formatSourceItems_(essays);
  } else if (tpl === "health") {
    const items = fetchScienceDailyRss_(8);
    prompt =
      "You are my evidence-based longevity editor. Using ONLY the verified studies below, write a Markdown digest with:\\n" +
      "# FEATURE ARTICLE 1: [Theme]\\n## [Study Title] ([Source](url))\\nDetailed clinical summary.\\n" +
      "(Repeat for FEATURE ARTICLE 2 and 3)\\n" +
      "# ACTIONABLE LONGEVITY SUMMARY\\nMarkdown table with columns: Domain | Protocol / Benchmark | Evidence Strength | Source\\n\\n" +
      "STUDIES:\\n" +
      formatSourceItems_(items);
  } else {
    // Extensible catch-all for ANY custom topic section added later in setup.html!
    const query = desk.name + (desk.subtitle ? " " + desk.subtitle.slice(0, 60) : "");
    const items = fetchGoogleNewsRss_(query, 10);
    prompt =
      "You are my editorial briefing writer for the section \\"" +
      (desk.name || "Custom Desk") +
      "\\" (" +
      (desk.subtitle || desk.description || "curated topic briefing") +
      "). Using ONLY the verified sources below (never invent URLs), write a comprehensive Markdown briefing for " +
      nowStr +
      ":\\n\\n" +
      "# " +
      (desk.name || "Topic Briefing") +
      " — " +
      nowStr +
      "\\n\\n## Executive Summary\\n2-3 sentence synthesis.\\n\\n" +
      "## Top Dispatches\\n### [Story Headline] ([Source](url))\\n2-3 rich paragraphs with facts, numbers, and implications.\\n(4-6 stories)\\n\\n" +
      "SOURCES:\\n" +
      formatSourceItems_(items);
  }

  const output = callGeminiFree_(prompt);
  writeMarkdownToDoc_(file.getId(), output);
}

function writeMarkdownToDoc_(docId, markdown) {
  const doc = DocumentApp.openById(docId);
  const body = doc.getBody();
  body.clear();

  const headingMap = {
    1: DocumentApp.ParagraphHeading.HEADING1,
    2: DocumentApp.ParagraphHeading.HEADING2,
    3: DocumentApp.ParagraphHeading.HEADING3,
    4: DocumentApp.ParagraphHeading.HEADING4,
  };

  const lines = String(markdown || "")
    .replace(/\\r\\n/g, "\\n")
    .split("\\n");
  let firstParagraphUsed = false;

  function appendRichElement_(text, headingLevel, isBullet) {
    let el;
    if (isBullet) {
      el = body.appendListItem("");
      el.setGlyphType(DocumentApp.GlyphType.BULLET);
    } else if (!firstParagraphUsed && body.getNumChildren() === 1) {
      el = body.getChild(0).asParagraph();
      firstParagraphUsed = true;
    } else {
      el = body.appendParagraph("");
    }
    if (headingLevel && headingMap[headingLevel]) {
      el.setHeading(headingMap[headingLevel]);
    }

    const txt = el.editAsText();
    // Parse inline **bold** and [label](url) tokens into native Google Docs formatting
    const tokenRe = /\\*\\*([^*]+)\\*\\*|\\[([^\\]]+)\\]\\((https?:\\/\\/[^)\\s]+)\\)/g;
    let lastIdx = 0;
    let cursor = 0;
    let m;

    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        const plain = text.slice(lastIdx, m.index);
        txt.appendText(plain);
        cursor += plain.length;
      }
      if (m[1] != null) {
        const boldStr = m[1];
        txt.appendText(boldStr);
        if (boldStr.length) {
          txt.setBold(cursor, cursor + boldStr.length - 1, true);
        }
        cursor += boldStr.length;
      } else if (m[2] != null && m[3] != null) {
        const label = m[2];
        const url = m[3];
        txt.appendText(label);
        if (label.length) {
          txt.setLinkUrl(cursor, cursor + label.length - 1, url);
        }
        cursor += label.length;
      }
      lastIdx = tokenRe.lastIndex;
    }
    if (lastIdx < text.length) {
      txt.appendText(text.slice(lastIdx));
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const hMatch = line.match(/^(#{1,4})\\s+(.*)$/);
    if (hMatch) {
      appendRichElement_(hMatch[2].trim(), hMatch[1].length, false);
      continue;
    }
    const bMatch = line.match(/^[*+-]\\s+(.*)$/);
    if (bMatch) {
      appendRichElement_(bMatch[1].trim(), 0, true);
      continue;
    }
    appendRichElement_(line, 0, false);
  }

  doc.saveAndClose();
}

function parseLooseJson_(raw) {
  const cleaned = String(raw || "")
    .replace(/^\`\`\`(?:json)?\\s*/i, "")
    .replace(/\`\`\`\\s*$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

function writeJsonArrayToSheet_(sheetId, headers, keys, rawJson, appendMode) {
  const rows = parseLooseJson_(rawJson);
  if (!Array.isArray(rows) || !rows.length) return;
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[0];
  if (!appendMode) {
    sheet.clearContents();
    sheet.appendRow(headers);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  rows.forEach(function (obj) {
    sheet.appendRow(
      keys.map(function (k) {
        return obj && obj[k] != null ? String(obj[k]) : "";
      })
    );
  });
}

function appendPulseRowToSheet_(sheetId, rawJson) {
  const obj = parseLooseJson_(rawJson);
  if (!obj || typeof obj !== "object") return;
  const headers = [
    "date",
    "overall_score",
    "delta_vs_prev",
    "reddit_score",
    "hn_score",
    "x_score",
    "forums_score",
    "executive_summary",
    "doing_well_json",
    "doing_poorly_json",
    "mentions_json",
  ];
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  sheet.appendRow(
    headers.map(function (k) {
      const v = obj[k];
      if (v == null) return "";
      return typeof v === "string" ? v : JSON.stringify(v);
    })
  );
}
`;
  }

  globalScope.BiscopeAppsScriptBuilder = {
    buildAppsScript,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = globalScope.BiscopeAppsScriptBuilder;
  }
})(typeof window !== "undefined" ? window : globalThis);
