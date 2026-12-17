/**
 * ============================================================================
 * Biscope Newspaper Starter — Bound Google Sheets Apps Script (100% Free Tier)
 * ============================================================================
 * Attach this script to the "Biscope Newspaper Starter" Google Sheet
 * (Extensions -> Apps Script -> paste -> Save).
 *
 * When any user makes a copy of the Sheet, a custom "📰 Biscope" menu appears
 * automatically in the top toolbar — zero coding, zero Script Properties,
 * zero JSON copy-pasting, and $0 forever (no credit card required).
 * ============================================================================
 */

const BISCOPE_HOST = "https://biscope.primegraph.in";
const DEFAULT_MODEL = "gemini-3.8-flash";
const FREE_TIER_FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];

/* --------------------------------------------------------------------------
   1. CUSTOM GOOGLE SHEETS MENU
   -------------------------------------------------------------------------- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("📰 Biscope")
    .addItem("🚀 Launch My Newspaper (First-Time Setup)", "launchBiscope")
    .addItem("🔄 Sync Desks & Refresh All Now", "syncAndRunAll")
    .addSeparator()
    .addItem("☀️ Refresh Daily Briefings Now", "runDailyDesks")
    .addItem("📅 Refresh Weekly Desks Now", "runWeeklyDesks")
    .addToUi();
}

/* --------------------------------------------------------------------------
   2. USER ACTIONS (Menu Handlers)
   -------------------------------------------------------------------------- */

function launchBiscope() {
  const ui = SpreadsheetApp.getUi();
  const setup = readSetupSheet_();

  if (!setup.apiKey || /paste|your_/i.test(setup.apiKey)) {
    ui.alert(
      "Free Gemini API Key Needed",
      "Please paste your free Gemini API key into cell B9 on the Setup tab first.\n\n" +
        "Get one in 10 seconds (free, no credit card): https://aistudio.google.com/apikey",
      ui.ButtonSet.OK
    );
    return;
  }

  setStatus_("Setting up your shared Google Drive folder & Docs...");
  const props = PropertiesService.getScriptProperties();
  props.setProperty("GEMINI_API_KEY", setup.apiKey);

  const folder = getOrCreateSharedFolder_(props, setup);
  const folderId = folder.getId();
  const folderUrl = "https://drive.google.com/drive/folders/" + folderId + "?usp=sharing";
  writeSetupCell_("B10", folderUrl);

  const cfg = buildConfigFromSheet_(setup, folderUrl);
  const configFile = syncConfigAndDeskFiles_(folder, props, cfg);
  const configDocId = configFile.getId();
  const personalUrl = BISCOPE_HOST + "/?c=" + configDocId;
  writeSetupCell_("B2", personalUrl);

  installTriggers_();

  setStatus_("Generating your first Morning Briefing (this takes ~20–30 seconds)...");
  runDesksByCadence_("daily");

  setStatus_("Live! Last updated: " + formatNow_());
  ui.alert(
    "🎉 Your Biscope Newspaper Is Live!",
    "Your personal link has been saved in cell B2:\n\n" +
      personalUrl +
      "\n\nDaily briefings run automatically at 7:00 AM, and weekly desks run Sundays at 7:30 AM.\n\n" +
      "To add new sections later: just add a row to the Desks tab and click 📰 Biscope -> 🔄 Sync Desks & Refresh All Now.",
    ui.ButtonSet.OK
  );
}

function syncAndRunAll() {
  const setup = readSetupSheet_();
  const props = PropertiesService.getScriptProperties();
  if (setup.apiKey && !/paste|your_/i.test(setup.apiKey)) {
    props.setProperty("GEMINI_API_KEY", setup.apiKey);
  }
  setStatus_("Syncing Desks tab & refreshing all enabled sections...");
  const folder = getOrCreateSharedFolder_(props, setup);
  const folderUrl = "https://drive.google.com/drive/folders/" + folder.getId() + "?usp=sharing";
  writeSetupCell_("B10", folderUrl);

  const cfg = buildConfigFromSheet_(setup, folderUrl);
  const configFile = syncConfigAndDeskFiles_(folder, props, cfg);
  writeSetupCell_("B2", BISCOPE_HOST + "/?c=" + configFile.getId());

  runDesksByCadence_("all");
  setStatus_("All desks refreshed! Last updated: " + formatNow_());
}

function runDailyDesks() {
  runDesksByCadence_("daily");
}

function runWeeklyDesks() {
  runDesksByCadence_("weekly");
}

/* --------------------------------------------------------------------------
   3. READ CONFIGURATION FROM THE GOOGLE SHEET (Setup + Desks Tabs)
   -------------------------------------------------------------------------- */

function readSetupSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Setup");
  if (!sheet) throw new Error('Missing "Setup" tab in this spreadsheet.');

  const get = function (a1) {
    return String(sheet.getRange(a1).getValue() || "").trim();
  };

  return {
    title: get("B3") || "The Morning Chronicle",
    readerName: get("B4") || "Reader",
    city: get("B5") || "San Francisco",
    locale: get("B6") || "en-US",
    accentColor: get("B7") || "#b5381b",
    beats: get("B8") || "Geopolitics, Markets & AI, Hacker News, Sports",
    apiKey: get("B9"),
    folderUrl: get("B10"),
  };
}

function writeSetupCell_(a1, value) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Setup");
  if (sheet) sheet.getRange(a1).setValue(value);
}

function setStatus_(msg) {
  try {
    writeSetupCell_("B11", msg);
    SpreadsheetApp.flush();
  } catch (e) {
    // Ignore when running headlessly
  }
  Logger.log(msg);
}

function formatNow_() {
  const tz = Session.getScriptTimeZone() || "UTC";
  return Utilities.formatDate(new Date(), tz, "MMM d, yyyy h:mm a z");
}

function slugify_(str) {
  return (
    String(str || "desk")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "desk"
  );
}

function buildConfigFromSheet_(setup, folderUrl) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const desksSheet = ss.getSheetByName("Desks");
  if (!desksSheet) throw new Error('Missing "Desks" tab in this spreadsheet.');

  const values = desksSheet.getDataRange().getValues();
  const desks = [];
  const usedIds = {};

  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const enabled = row[0] === true || /^true|yes|1$/i.test(String(row[0] || "").trim());
    const name = String(row[1] || "").trim();
    if (!enabled || !name) continue;

    const rawType = String(row[2] || "doc").trim().toLowerCase();
    const type =
      rawType === "events-sheet" || rawType === "pulse-sheet" ? rawType : "doc";
    const rawTpl = String(row[3] || "").trim().toLowerCase();
    const template =
      type !== "doc"
        ? type
        : rawTpl || (/briefing/i.test(name) ? "briefing" : "editorial");
    const cadence =
      String(row[4] || "").trim().toLowerCase() === "daily" ? "daily" : "weekly";
    const subtitle =
      String(row[5] || "").trim() || "Live-synced editorial briefings for " + name + ".";
    const driveTitle =
      String(row[6] || "").trim() ||
      (type === "pulse-sheet" && !/history/i.test(name) ? name + " History" : name);

    let id =
      template === "briefing"
        ? "briefing"
        : template === "research"
          ? "research"
          : template === "health"
            ? "health"
            : type === "events-sheet"
              ? "events"
              : type === "pulse-sheet"
                ? "pulse"
                : slugify_(name);
    let suffix = 2;
    while (usedIds[id]) {
      id = slugify_(name) + "-" + suffix++;
    }
    usedIds[id] = true;

    const page =
      type === "events-sheet"
        ? "events.html"
        : type === "pulse-sheet"
          ? "postman-pulse.html"
          : "desk.html?slug=" + id;

    const deskObj = {
      id: id,
      type: type,
      template: template,
      cadence: cadence,
      name: name,
      driveTitle: driveTitle,
      shortName: name,
      kicker:
        template === "briefing"
          ? "World & Morning Dispatch"
          : template === "research"
            ? "Science & Technology Desk"
            : template === "health"
              ? "Vitality & Science Desk"
              : type === "events-sheet"
                ? "City Culture & Listings"
                : type === "pulse-sheet"
                  ? "Market & Sentiment Intelligence"
                  : "Special Desk",
      subtitle: subtitle,
      description: subtitle,
      page: page,
    };

    if (template === "briefing") {
      deskObj.weatherLabel = setup.city;
      deskObj.sanitizeInbox = true;
    }
    if (type === "events-sheet") {
      deskObj.gid = "0";
      deskObj.city = setup.city;
      deskObj.zones = [
        { match: "Priority 1", shortLabel: "P1 · Nearby", label: "Priority 1 · Nearby" },
        { match: "Priority 2", shortLabel: "P2 · Central", label: "Priority 2 · Central" },
        { match: "Priority 3", shortLabel: "P3 · Metro", label: "Priority 3 · Metro" },
      ];
    }
    if (type === "pulse-sheet") {
      deskObj.brandName = name.replace(/\s+pulse$/i, "").trim() || name;
    }

    desks.push(deskObj);
  }

  const docIds = desks
    .filter(function (d) {
      return d.type === "doc";
    })
    .map(function (d) {
      return d.id;
    });

  return {
    site: {
      title: setup.title,
      motto:
        desks
          .map(function (d) {
            return d.shortName;
          })
          .join(" · ") || "Personal Live Newspaper",
      editionLabel: setup.city + " Edition",
      city: setup.city,
      locale: setup.locale,
      accentColor: setup.accentColor,
      readerName: setup.readerName,
      beats: setup.beats,
      driveFolderUrl: folderUrl,
      autoDiscoverDesks: true,
    },
    frontPage: {
      leadDesk: docIds[0] || (desks[0] && desks[0].id) || "briefing",
      secondaryDesk: docIds[1] || "",
      featureDesks: desks.slice(2, 5).map(function (d) {
        return d.id;
      }),
    },
    desks: desks,
  };
}

/* --------------------------------------------------------------------------
   4. DRIVE FOLDER & CONFIG SYNC (Always inside shared folder)
   -------------------------------------------------------------------------- */

function extractFolderId_(raw) {
  const s = String(raw || "").trim();
  if (!s || /^\(auto/i.test(s)) return "";
  const m = s.match(/\/folders\/([a-zA-Z0-9_-]{10,120})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{20,120}$/.test(s)) return s;
  return "";
}

function getStarterSheetParentFolder_() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return null;
    const rootId = DriveApp.getRootFolder().getId();
    const parents = DriveApp.getFileById(ss.getId()).getParents();
    while (parents.hasNext()) {
      const parent = parents.next();
      if (parent.getId() !== rootId) {
        return parent;
      }
    }
  } catch (e) {
    Logger.log("Could not inspect Starter Sheet parent folder: " + e.message);
  }
  return null;
}

function getOrCreateSharedFolder_(props, setup) {
  const rawFolder = String((setup && setup.folderUrl) || "").trim();
  const explicitId = extractFolderId_(rawFolder);

  // 1. User pasted a Drive folder URL or folder ID in cell B10
  if (explicitId) {
    try {
      const f = DriveApp.getFolderById(explicitId);
      props.setProperty("BISCOPE_FOLDER_ID", f.getId());
      return f;
    } catch (e) {
      Logger.log("Specified folder ID not accessible: " + e.message);
    }
  }

  // 2. User typed a folder name (e.g. "MyPaper") in cell B10
  if (rawFolder && !/^\(auto/i.test(rawFolder) && !/^https?:\/\//i.test(rawFolder)) {
    const it = DriveApp.getFoldersByName(rawFolder);
    const namedFolder = it.hasNext() ? it.next() : DriveApp.createFolder(rawFolder);
    props.setProperty("BISCOPE_FOLDER_ID", namedFolder.getId());
    return namedFolder;
  }

  // 3. Previously stored folder ID
  const storedId = (props.getProperty("BISCOPE_FOLDER_ID") || "").trim();
  if (storedId) {
    try {
      const f = DriveApp.getFolderById(storedId);
      if (!f.isTrashed()) return f;
    } catch (e) {
      // Fall through
    }
  }

  // 4. Same folder where this Starter Sheet is kept (if not My Drive root)
  const sheetFolder = getStarterSheetParentFolder_();
  if (sheetFolder) {
    props.setProperty("BISCOPE_FOLDER_ID", sheetFolder.getId());
    return sheetFolder;
  }

  // 5. Fallback: create a dedicated subfolder (never leave dispatch files in My Drive root)
  const folderName = ((setup && setup.title) || "Biscope") + " — Biscope";
  const folder = DriveApp.createFolder(folderName);
  try {
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    Logger.log("Could not auto-share folder: " + e.message);
  }
  props.setProperty("BISCOPE_FOLDER_ID", folder.getId());
  return folder;
}

function ensureFileViewable_(file) {
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    Logger.log("Could not set Viewer sharing on " + file.getName() + ": " + e.message);
  }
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
  if (existing) {
    ensureFileViewable_(existing);
    return existing;
  }

  let fileId = "";
  if (kind === "sheet") {
    fileId = SpreadsheetApp.create(title).getId();
  } else {
    const doc = DocumentApp.create(title);
    doc.saveAndClose();
    fileId = doc.getId();
  }
  const file = DriveApp.getFileById(fileId);
  file.moveTo(folder);
  ensureFileViewable_(file);
  return file;
}

function syncConfigAndDeskFiles_(folder, props, cfg) {
  const desks = Array.isArray(cfg.desks) ? cfg.desks : [];
  desks.forEach(function (desk) {
    const isSheet = (desk.type || "doc") !== "doc";
    const file = getOrCreateDeskFile_(folder, desk.driveTitle || desk.name, isSheet ? "sheet" : "doc");
    if (isSheet) desk.sheetId = file.getId();
    else desk.docId = file.getId();
  });

  let configFile = findFileInFolder_(folder, "Biscope Config", "doc");
  if (!configFile) {
    const existingId = (props.getProperty("BISCOPE_CONFIG_DOC_ID") || "").trim();
    if (existingId) {
      try {
        const f = DriveApp.getFileById(existingId);
        if (!f.isTrashed()) {
          f.moveTo(folder);
          configFile = f;
        }
      } catch (e) {
        // create fresh
      }
    }
  }
  if (!configFile) {
    const created = DocumentApp.create("Biscope Config");
    created.saveAndClose();
    configFile = DriveApp.getFileById(created.getId());
    configFile.moveTo(folder);
  }

  ensureFileViewable_(configFile);
  const doc = DocumentApp.openById(configFile.getId());
  doc.getBody().setText(JSON.stringify(cfg, null, 2));
  doc.saveAndClose();
  props.setProperty("BISCOPE_CONFIG_DOC_ID", configFile.getId());
  return configFile;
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
   5. DESK RUNNERS
   -------------------------------------------------------------------------- */

function runDesksByCadence_(mode) {
  const setup = readSetupSheet_();
  const props = PropertiesService.getScriptProperties();
  if (setup.apiKey && !/paste|your_/i.test(setup.apiKey)) {
    props.setProperty("GEMINI_API_KEY", setup.apiKey);
  }

  const folder = getOrCreateSharedFolder_(props, setup);
  const folderUrl = "https://drive.google.com/drive/folders/" + folder.getId() + "?usp=sharing";
  const cfg = buildConfigFromSheet_(setup, folderUrl);
  syncConfigAndDeskFiles_(folder, props, cfg);

  cfg.desks.forEach(function (desk) {
    const cadence = desk.cadence || (desk.template === "briefing" || desk.type === "pulse-sheet" ? "daily" : "weekly");
    if (mode !== "all" && cadence !== mode) return;
    try {
      Logger.log("Updating desk: " + desk.name + " (" + cadence + ")");
      updateDesk_(folder, cfg, desk);
      Utilities.sleep(1500);
    } catch (err) {
      Logger.log("Error updating " + desk.name + ": " + err.message);
    }
  });
}

/* --------------------------------------------------------------------------
   6. FREE LIVE DATA FETCHERS (Open-Meteo, Google News RSS, HN, arXiv, ScienceDaily)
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
    return channel
      .getChildren("item")
      .slice(0, maxItems || 6)
      .map(function (it) {
        return {
          title: it.getChildText("title") || "",
          link: it.getChildText("link") || "",
        };
      });
  } catch (e) {
    return [];
  }
}

function fetchHackerNewsTop_(maxItems) {
  try {
    const ids = JSON.parse(
      UrlFetchApp.fetch("https://hacker-news.firebaseio.com/v0/topstories.json", {
        muteHttpExceptions: true,
      }).getContentText()
    ).slice(0, maxItems || 6);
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
          title: (entry.getChildText("title", atom) || "").replace(/\s+/g, " ").trim(),
          link: (entry.getChildText("id", atom) || "").trim(),
          summary: (entry.getChildText("summary", atom) || "").replace(/\s+/g, " ").trim().slice(0, 500),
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
      return i + 1 + ". " + it.title + " | URL: " + it.link + (it.summary ? " | Summary: " + it.summary : "");
    })
    .join("\n");
}

/* --------------------------------------------------------------------------
   7. FREE-TIER GEMINI API CALLER (Retry + Model Fallback on 503/429)
   -------------------------------------------------------------------------- */

function callGeminiFree_(prompt) {
  const props = PropertiesService.getScriptProperties();
  const apiKey = (props.getProperty("GEMINI_API_KEY") || "").trim();
  const preferred = (props.getProperty("GEMINI_MODEL") || DEFAULT_MODEL).trim();
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY.");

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
            .join("\n")
            .trim();
        }
        lastErr = "Gemini API (" + model + ") returned an empty response.";
        break;
      }
      lastErr = "Gemini API (" + model + ") HTTP " + code + ": " + body.slice(0, 300);
      if (code === 400 || code === 401 || code === 403) throw new Error(lastErr);
      if (code === 404) break;
      if (attempt < 2) Utilities.sleep(3000);
    }
  }
  throw new Error(lastErr);
}

/* --------------------------------------------------------------------------
   8. DESK UPDATER + NATIVE GOOGLE DOCS FORMATTER
   -------------------------------------------------------------------------- */

function updateDesk_(folder, cfg, desk) {
  const site = cfg.site || {};
  const city = desk.weatherLabel || desk.city || site.city || "San Francisco";
  const reader = site.readerName || "Reader";
  const tz = Session.getScriptTimeZone() || "UTC";
  const nowStr = Utilities.formatDate(new Date(), tz, "EEEE, dd MMMM yyyy | h:mm a z");
  const type = desk.type || "doc";
  const tpl = desk.template || "editorial";
  const title = desk.driveTitle || desk.name;

  if (type === "events-sheet") {
    const file = getOrCreateDeskFile_(folder, title, "sheet");
    const items = fetchGoogleNewsRss_(city + " concerts OR theatre OR live sports events", 12);
    const raw = callGeminiFree_(
      "Using ONLY the verified items below for " +
        city +
        ", return ONLY a raw JSON array (no markdown fences) of up to 10 upcoming event objects with keys: " +
        "priority_zone, event_name, category, date_time, venue, neighborhood, price_range, link, notes.\n\nSOURCES:\n" +
        formatSourceItems_(items)
    );
    writeJsonArrayToSheet_(
      file.getId(),
      ["Priority Zone", "Event Name", "Category", "Date & Time", "Venue", "Neighborhood", "Price Range", "Booking Link", "Notes"],
      ["priority_zone", "event_name", "category", "date_time", "venue", "neighborhood", "price_range", "link", "notes"],
      raw
    );
    return;
  }

  if (type === "pulse-sheet") {
    const file = getOrCreateDeskFile_(folder, title, "sheet");
    const brand = desk.brandName || desk.name || "Brand";
    const items = fetchGoogleNewsRss_(brand + " product OR developer OR sentiment", 10);
    const todayIso = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
    const raw = callGeminiFree_(
      "Analyze organic sentiment for " +
        brand +
        " from the verified items below and return ONLY a raw JSON object (no markdown fences) with keys: " +
        "date (" +
        todayIso +
        "), overall_score (0-100), delta_vs_prev (0), reddit_score, hn_score, x_score, forums_score, " +
        "executive_summary, doing_well_json, doing_poorly_json, mentions_json (using ONLY URLs from SOURCES).\n\nSOURCES:\n" +
        formatSourceItems_(items)
    );
    appendPulseRowToSheet_(file.getId(), raw);
    return;
  }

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
        return "BEAT [" + beat + "]:\n" + formatSourceItems_(items);
      })
      .join("\n\n");
    const healthItems = fetchScienceDailyRss_(4);

    prompt =
      "You are my senior morning news editor. Using ONLY the verified sources below (never invent URLs), write today's newspaper briefing following this EXACT Markdown contract:\n\n" +
      "### Good Morning, " +
      reader +
      "!\n\n**" +
      nowStr +
      " — " +
      city +
      "**\n\n" +
      "* **Local Weather**: 1-2 sentence forecast from WEATHER below with link.\n" +
      "* **Global Overview**: 2-3 sentence synthesis of today's top developments with inline links.\n\n" +
      "### Daily Investigative News Digest\n\n" +
      "#### Lead Story: [Headline of today's biggest story]\n\n" +
      "3-4 full paragraphs of analysis with inline markdown links.\n\n" +
      "#### Quick Hits Across Core Topics\n\n" +
      "* **[Topic]**: 3-5 detailed, self-sufficient sentences covering facts, numbers, actors, why it matters, and 1-2 inline source links (single top-level `* ` bullet per item).\n" +
      "(6-8 quick hits)\n\n" +
      beats
        .map(function (b) {
          return "### " + b + "\n\n* **[Story Headline] (**[Source](url)): Detailed paragraph.\n* Second paragraph as a plain bullet.";
        })
        .join("\n\n") +
      "\n\n### Health & Longevity\n\n* **[Study Title] (**[Source](url)): 2-3 sentences from HEALTH SOURCES.\n\n" +
      "WEATHER:\n" +
      weather +
      "\n\n" +
      beatFeeds +
      "\n\nHEALTH SOURCES:\n" +
      formatSourceItems_(healthItems);
  } else if (tpl === "research") {
    const papers = fetchArxivPapers_(desk.subtitle || desk.name, 8);
    const essays = fetchHackerNewsTop_(6);
    prompt =
      "You are my weekly research editor for " +
      desk.name +
      ". Using ONLY the verified sources below, write a deep Markdown digest:\n\n" +
      "# " +
      desk.name +
      " — " +
      nowStr +
      "\n\n## Part I: Research Papers\n### [Paper Title] ([arXiv](url))\n2-3 paragraphs covering problem, method, and key results.\n\n" +
      "## Part II: Engineering & Long-Form Reading\n### [Title] ([Source](url))\n2 paragraphs summarizing core ideas.\n\n" +
      "ARXIV PAPERS:\n" +
      formatSourceItems_(papers) +
      "\n\nESSAYS / HN:\n" +
      formatSourceItems_(essays);
  } else if (tpl === "health") {
    const items = fetchScienceDailyRss_(8);
    prompt =
      "You are my evidence-based longevity editor. Using ONLY the verified studies below, write a Markdown digest:\n" +
      "# FEATURE ARTICLE 1: [Theme]\n## [Study Title] ([Source](url))\nDetailed clinical summary.\n" +
      "(Repeat for FEATURE ARTICLE 2 and 3)\n" +
      "# ACTIONABLE LONGEVITY SUMMARY\nMarkdown table: Domain | Protocol / Benchmark | Evidence Strength | Source\n\n" +
      "STUDIES:\n" +
      formatSourceItems_(items);
  } else {
    const items = fetchGoogleNewsRss_(desk.name + " " + (desk.subtitle || "").slice(0, 60), 10);
    prompt =
      "You are my editorial briefing writer for \"" +
      desk.name +
      "\" (" +
      (desk.subtitle || "curated topic briefing") +
      "). Using ONLY the verified sources below, write a Markdown briefing for " +
      nowStr +
      ":\n\n# " +
      desk.name +
      " — " +
      nowStr +
      "\n\n## Executive Summary\n2-3 sentence synthesis.\n\n## Top Dispatches\n### [Story Headline] ([Source](url))\n2-3 rich paragraphs with facts, numbers, and implications.\n(4-6 stories)\n\nSOURCES:\n" +
      formatSourceItems_(items);
  }

  writeMarkdownToDoc_(file.getId(), callGeminiFree_(prompt));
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
    .replace(/\r\n/g, "\n")
    .split("\n");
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
    const tokenRe = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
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
        txt.appendText(m[1]);
        if (m[1].length) txt.setBold(cursor, cursor + m[1].length - 1, true);
        cursor += m[1].length;
      } else if (m[2] != null && m[3] != null) {
        txt.appendText(m[2]);
        if (m[2].length) txt.setLinkUrl(cursor, cursor + m[2].length - 1, m[3]);
        cursor += m[2].length;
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
    const hMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      appendRichElement_(hMatch[2].trim(), hMatch[1].length, false);
      continue;
    }
    const bMatch = line.match(/^[*+-]\s+(.*)$/);
    if (bMatch) {
      appendRichElement_(bMatch[1].trim(), 0, true);
      continue;
    }
    appendRichElement_(line, 0, false);
  }
  doc.saveAndClose();
}

function parseLooseJson_(raw) {
  return JSON.parse(
    String(raw || "")
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim()
  );
}

function writeJsonArrayToSheet_(sheetId, headers, keys, rawJson) {
  const rows = parseLooseJson_(rawJson);
  if (!Array.isArray(rows) || !rows.length) return;
  const sheet = SpreadsheetApp.openById(sheetId).getSheets()[0];
  sheet.clearContents();
  sheet.appendRow(headers);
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
  const sheet = SpreadsheetApp.openById(sheetId).getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  sheet.appendRow(
    headers.map(function (k) {
      const v = obj[k];
      return v == null ? "" : typeof v === "string" ? v : JSON.stringify(v);
    })
  );
}
