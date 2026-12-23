/* ==========================================================================
   The Primegraph Magazine — Live Digital Issue & Feature Reader
   Coexists with the classic newspaper broadsheet at /magazine
   ========================================================================== */

(function () {
  "use strict";

  const NP = window.Newspaper;
  if (!NP) return;

  const {
    withConfigParam,
    fetchDocMarkdown,
    fetchDriveHtmlFile,
    openHtmlInNewTab,
    getCachedLiveDoc,
    parseMarkdown,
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
  } = NP;

  const state = {
    activeView: "cover", // "cover" or desk.slug
    docs: {},            // slug -> { markdown, source }
    htmlFiles: {},       // slug -> { html, source, error }
    events: null,        // array of event objects
    pulse: null,         // array of pulse row objects
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function rootHref(path) {
    if (!path) return "../index.html";
    if (/^(?:https?:|\/|\.\.\/)/i.test(path)) return path;
    return `../${path}`;
  }

  function formatIssueNumber() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / 86400000);
    return `Issue No. ${dayOfYear}`;
  }

  function formatDateline(locale) {
    try {
      return new Intl.DateTimeFormat(locale || "en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return new Date().toDateString();
    }
  }

  function estimateReadTime(markdown) {
    if (!markdown) return "2 min read";
    const words = stripMarkdown(markdown).split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    return `${mins} min read`;
  }

  function hasMarkdownTable(text) {
    return /^\|.+\|\s*\n\|[\s:|-]+\|/m.test(text || "");
  }

  function setSyncPill(kind, label) {
    const pill = document.getElementById("magSyncPill");
    const text = document.getElementById("magSyncText");
    if (pill) {
      pill.classList.remove("is-loading", "is-live", "is-fallback");
      pill.classList.add(`is-${kind}`);
    }
    if (text) text.textContent = label;
  }

  function formatMagazineTitle(siteTitle) {
    if (!siteTitle) return "The Primegraph";
    return siteTitle.replace(/\s+Chronicle$/i, "").trim() || siteTitle;
  }

  function padNum(n) {
    return String(n).padStart(2, "0");
  }

  /* ------------------------------------------------------------------------
     Google Sheets Fetchers (Events & Postman Pulse)
     ------------------------------------------------------------------------ */

  async function fetchGvizRows(sheetId, gid) {
    const url =
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json` +
      (gid != null && gid !== "" ? `&gid=${encodeURIComponent(gid)}` : "");
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`gviz HTTP ${res.status}`);
    const text = await res.text();
    const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]+?)\);?\s*$/);
    if (!match) throw new Error("Invalid gviz response");
    const json = JSON.parse(match[1]);
    const cols = (json.table && json.table.cols) || [];
    const rows = (json.table && json.table.rows) || [];
    return rows.map((row) => {
      const obj = {};
      (row.c || []).forEach((cell, idx) => {
        const key = (cols[idx] && (cols[idx].label || cols[idx].id)) || `col_${idx}`;
        obj[key.trim()] = cell ? (cell.f != null ? String(cell.f) : cell.v != null ? String(cell.v) : "") : "";
      });
      return obj;
    });
  }

  async function loadEventsDesk(desk, hostedMode) {
    if (desk.sheetId && !isPlaceholderId(desk.sheetId)) {
      try {
        const url =
          `https://docs.google.com/spreadsheets/d/${encodeURIComponent(desk.sheetId)}/gviz/tq?tqx=out:json` +
          (desk.gid != null && desk.gid !== "" ? `&gid=${encodeURIComponent(desk.gid)}` : "&gid=0");
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`gviz HTTP ${res.status}`);
        const text = await res.text();
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start === -1 || end === -1) throw new Error("Invalid gviz response");
        const json = JSON.parse(text.slice(start, end + 1));
        const rows = (json.table && json.table.rows) || [];

        let headerIdx = -1;
        for (let i = 0; i < rows.length; i++) {
          const vals = (rows[i].c || []).map((cell) =>
            cell && cell.v ? String(cell.v).trim().toLowerCase() : ""
          );
          if (vals.includes("event name")) {
            headerIdx = i;
            break;
          }
        }

        if (headerIdx !== -1) {
          const events = [];
          for (let i = headerIdx + 1; i < rows.length; i++) {
            const c = rows[i].c || [];
            const getVal = (idx) => {
              const cell = c[idx];
              if (!cell) return "";
              if (cell.f != null) return String(cell.f).trim();
              if (cell.v != null) return String(cell.v).trim();
              return "";
            };
            const name = getVal(1);
            if (!name) continue;
            events.push({
              zone: getVal(0),
              eventName: name,
              category: getVal(2),
              dateStr: [getVal(3), getVal(4)].filter(Boolean).join(" · "),
              venue: [getVal(5), getVal(6)].filter(Boolean).join(", "),
              summary: getVal(7),
              bookingLink: "",
            });
          }
          if (events.length) return { items: events, source: "live" };
        }
      } catch {
        // fall through to local snapshot
      }
    }

    if (!hostedMode && desk.fallback) {
      try {
        const res = await fetch(rootHref(desk.fallback));
        if (res.ok) {
          const parsed = await res.json();
          const arr = Array.isArray(parsed) ? parsed : parsed.events || [];
          return { items: arr, source: "fallback" };
        }
      } catch {
        // ignore
      }
    }
    return { items: [], source: "none" };
  }

  async function loadPulseDesk(desk, hostedMode) {
    if (desk.sheetId && !isPlaceholderId(desk.sheetId)) {
      try {
        const rows = await fetchGvizRows(desk.sheetId, desk.gid || "");
        if (rows.length) return { items: rows, source: "live" };
      } catch {
        // fall through
      }
    }

    if (!hostedMode && desk.fallback) {
      try {
        const res = await fetch(rootHref(desk.fallback));
        if (res.ok) {
          const parsed = await res.json();
          const arr = Array.isArray(parsed) ? parsed : parsed.records || parsed.rows || parsed.data || [];
          return { items: arr, source: "fallback" };
        }
      } catch {
        // ignore
      }
    }
    return { items: [], source: "none" };
  }

  /* ------------------------------------------------------------------------
     Chrome & Department Navigation
     ------------------------------------------------------------------------ */

  function hydrateMagazineChrome() {
    const { SITE, DESK_LIST, DRIVE_FOLDER_URL, HOSTED_CONFIG_ID } = NP.getState();

    if (SITE.accentColor) {
      document.documentElement.style.setProperty("--mag-accent", SITE.accentColor);
    }

    const magBrand = formatMagazineTitle(SITE.title);
    document.title = `${magBrand} Magazine — Live Digital Edition`;

    const titleEl = document.getElementById("magTitle");
    if (titleEl) titleEl.textContent = magBrand;

    const mottoEl = document.getElementById("magMotto");
    if (mottoEl && SITE.motto) mottoEl.textContent = SITE.motto;

    const editionEl = document.getElementById("magEditionLabel");
    if (editionEl && SITE.editionLabel) editionEl.textContent = SITE.editionLabel;

    const datelineEl = document.getElementById("magDateline");
    if (datelineEl) datelineEl.textContent = formatDateline(SITE.locale);

    const issueNumEl = document.getElementById("magIssueNumber");
    const issueMetaEl = document.getElementById("magIssueMeta");
    const issueLabel = formatIssueNumber();
    if (issueNumEl) issueNumEl.textContent = `${issueLabel} · Digital Magazine`;
    if (issueMetaEl) issueMetaEl.textContent = `${issueLabel} · ${DESK_LIST.length} Departments`;

    const newsHref = rootHref(withConfigParam("index.html"));
    const setupHref = rootHref(withConfigParam("setup.html"));

    const switchEl = document.getElementById("magSwitchNewspaper");
    if (switchEl) switchEl.setAttribute("href", newsHref);

    const tocNewsLink = document.getElementById("magTocNewspaperLink");
    if (tocNewsLink) tocNewsLink.setAttribute("href", newsHref);

    const driveEl = document.getElementById("magDriveLink");
    if (driveEl && DRIVE_FOLDER_URL) driveEl.setAttribute("href", DRIVE_FOLDER_URL);

    const footerTitle = document.getElementById("magFooterTitle");
    if (footerTitle) footerTitle.textContent = `${magBrand} Magazine`;

    const footerLinks = document.getElementById("magFooterLinks");
    if (footerLinks) {
      footerLinks.innerHTML =
        `<a href="${escapeHtml(newsHref)}">Newspaper Edition</a>` +
        `<a href="#cover" data-mag-jump="cover">Magazine Cover</a>` +
        `<a href="${escapeHtml(setupHref)}">${HOSTED_CONFIG_ID ? "Edit My Paper" : "Create Your Own"}</a>`;
      footerLinks.querySelectorAll("[data-mag-jump]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo(el.dataset.magJump);
        });
      });
    }

    // Build sticky department tabs
    const navEl = document.getElementById("magDeptNav");
    if (navEl) {
      const tabs = [
        `<button type="button" class="mag-dept-tab${state.activeView === "cover" ? " is-active" : ""}" data-mag-view="cover">Cover &amp; Contents</button>`,
      ];
      DESK_LIST.forEach((desk, idx) => {
        const isActive = state.activeView === desk.slug;
        tabs.push(
          `<button type="button" class="mag-dept-tab${isActive ? " is-active" : ""}" data-mag-view="${escapeHtml(desk.slug)}">` +
            `<span class="mag-dept-num">${padNum(idx + 1)}</span>` +
            `<span>${escapeHtml(desk.shortName)}</span>` +
          `</button>`
        );
      });
      navEl.innerHTML = tabs.join("");
      navEl.querySelectorAll("[data-mag-view]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.magView));
      });
    }

    const tocCountEl = document.getElementById("magTocCount");
    if (tocCountEl) {
      tocCountEl.textContent = `${DESK_LIST.length} ${DESK_LIST.length === 1 ? "Department" : "Departments"}`;
    }
  }

  /* ------------------------------------------------------------------------
     Extractors for Cover & Table of Contents
     ------------------------------------------------------------------------ */

  function getDeskHeadline(desk) {
    const doc = state.docs[desk.slug];
    if (desk.type === "doc" && doc && doc.markdown) {
      const tpl = desk.template || desk.slug;
      if (tpl === "briefing" || tpl === "biscope") {
        return extractBiscopeSummary(doc.markdown).headline || desk.name;
      }
      if (tpl === "portfolio") {
        return extractPortfolioSummary(doc.markdown).headline || desk.name;
      }
      if (tpl === "research" || tpl === "ai-research") {
        const ai = extractAiSummary(doc.markdown);
        return ai.leadPaper || ai.edition || desk.name;
      }
      if (tpl === "health") {
        const h = extractHealthSummary(doc.markdown);
        return h.leadArticle || h.edition || desk.name;
      }
      const firstH = splitMarkdownByHeading(doc.markdown, 1).find((s) => s.heading);
      if (firstH) return firstH.heading;
    }
    if (desk.type === "events-sheet" && Array.isArray(state.events) && state.events.length) {
      return `${state.events.length} Upcoming Events in ${desk.city || "the City"}`;
    }
    if (desk.type === "pulse-sheet" && Array.isArray(state.pulse) && state.pulse.length) {
      return `${desk.brandName || desk.name} Sentiment & Market Pulse (${state.pulse.length} logs)`;
    }
    return desk.subtitle || desk.description || desk.name;
  }

  /* ------------------------------------------------------------------------
     VIEW 1: Render Cover Spread & Curated Issue Highlights
     ------------------------------------------------------------------------ */

  function renderCoverView() {
    const { DESKS, DESK_LIST, FRONT_PAGE_CONFIG } = NP.getState();

    const leadDesk =
      DESKS[FRONT_PAGE_CONFIG.leadDesk] ||
      DESK_LIST.find((d) => d.template === "briefing") ||
      DESK_LIST.find((d) => d.type === "doc");

    const portfolioDesk =
      DESKS[FRONT_PAGE_CONFIG.secondaryDesk] ||
      DESK_LIST.find((d) => d.template === "portfolio");

    // 1. Cover Feature (Lead Desk)
    if (leadDesk) {
      const kickerEl = document.getElementById("magCoverKicker");
      if (kickerEl) kickerEl.textContent = `Cover Story · ${leadDesk.kicker || leadDesk.name}`;

      const newsLinkEl = document.getElementById("magCoverNewspaperLink");
      if (newsLinkEl) newsLinkEl.setAttribute("href", rootHref(leadDesk.page));

      const readBtn = document.getElementById("magReadCoverBtn");
      if (readBtn) {
        readBtn.onclick = () => navigateTo(leadDesk.slug);
      }

      const leadDoc = state.docs[leadDesk.slug];
      if (leadDoc && leadDoc.markdown) {
        const s = extractBiscopeSummary(leadDoc.markdown);
        const hlEl = document.getElementById("magCoverHeadline");
        const stEl = document.getElementById("magCoverStandfirst");
        const dtEl = document.getElementById("magCoverDate");
        const rtEl = document.getElementById("magCoverReadTime");
        const wEl = document.getElementById("magCoverWeather");

        if (hlEl) hlEl.textContent = s.headline;
        if (stEl) stEl.textContent = s.lead || leadDesk.subtitle || "";
        if (dtEl) dtEl.textContent = s.date || "Live Dispatch";
        if (rtEl) rtEl.textContent = estimateReadTime(leadDoc.markdown);
        if (wEl) {
          wEl.textContent = s.weather
            ? `${leadDesk.weatherLabel || "Local"} · ${truncateExcerpt(s.weather, 68)}`
            : leadDesk.shortName;
        }
      }
    }

    // 2. Obsidian "In This Issue" Table of Contents
    const tocListEl = document.getElementById("magTocList");
    if (tocListEl) {
      tocListEl.innerHTML = DESK_LIST.map((desk, idx) => {
        const headline = truncateExcerpt(getDeskHeadline(desk), 92);
        return (
          `<li class="mag-toc-item">` +
            `<button type="button" class="mag-toc-btn" data-mag-open="${escapeHtml(desk.slug)}">` +
              `<span class="mag-toc-num">${padNum(idx + 1)}</span>` +
              `<span>` +
                `<span class="mag-toc-kicker">${escapeHtml(desk.shortName)}</span>` +
                `<span class="mag-toc-title">${escapeHtml(headline)}</span>` +
              `</span>` +
            `</button>` +
          `</li>`
        );
      }).join("");

      tocListEl.querySelectorAll("[data-mag-open]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.magOpen));
      });
    }

    // 3. Curated Issue Spreads below the cover fold
    const spreadsEl = document.getElementById("magIssueSpreads");
    if (!spreadsEl) return;

    let spreadsHtml = "";

    // Spread A: Quick Hits from Lead Desk
    if (leadDesk && state.docs[leadDesk.slug] && state.docs[leadDesk.slug].markdown) {
      const leadSummary = extractBiscopeSummary(state.docs[leadDesk.slug].markdown);
      if (leadSummary.quickHits && leadSummary.quickHits.length) {
        spreadsHtml += `<section class="mag-spread-block">`;
        spreadsHtml += `
          <div class="mag-spread-header">
            <div class="mag-spread-header-left">
              <span class="mag-spread-num">01</span>
              <h2 class="mag-spread-title">Dispatches &amp; Quick Hits</h2>
            </div>
            <button type="button" class="mag-spread-cta" data-mag-open="${escapeHtml(leadDesk.slug)}">Read Full ${escapeHtml(leadDesk.shortName)} →</button>
          </div>
        `;
        spreadsHtml += `<div class="mag-briefs-grid">`;
        leadSummary.quickHits.slice(0, 6).forEach((hit) => {
          spreadsHtml += `
            <article class="mag-brief-card">
              <span class="mag-brief-kicker">${escapeHtml(hit.topic || "Dispatch")}</span>
              <p class="mag-brief-text">${escapeHtml(hit.body || hit.text || "")}</p>
            </article>
          `;
        });
        spreadsHtml += `</div></section>`;
      }
    }

    // Spread B: Obsidian Markets & Portfolio Ledger Band
    if (portfolioDesk && state.docs[portfolioDesk.slug] && state.docs[portfolioDesk.slug].markdown) {
      const p = extractPortfolioSummary(state.docs[portfolioDesk.slug].markdown);
      const pIdx = DESK_LIST.indexOf(portfolioDesk) + 1;
      spreadsHtml += `<section class="mag-ledger-band">`;
      spreadsHtml += `
        <div>
          <span class="mag-ledger-kicker">${padNum(pIdx)} · ${escapeHtml(portfolioDesk.kicker || "Markets & Wealth")}</span>
          <h2 class="mag-ledger-headline">${escapeHtml(p.headline)}</h2>
          <p class="mag-ledger-summary">${escapeHtml(p.summary || portfolioDesk.subtitle || "")}</p>
          <div class="mag-ledger-metrics">
            <div>
              <div class="mag-metric-label">Benchmark</div>
              <div class="mag-metric-value">${escapeHtml(p.niftyNote)}</div>
            </div>
            <div>
              <div class="mag-metric-label">SIP Guidance</div>
              <div class="mag-metric-value">${escapeHtml(p.sipStance)}</div>
            </div>
          </div>
          <button type="button" class="mag-btn-outline-light" data-mag-open="${escapeHtml(portfolioDesk.slug)}">
            Open Full Portfolio &amp; Decision Table →
          </button>
        </div>
        <div>
          <span class="mag-ledger-kicker">Action Desk</span>
          <ul class="mag-ledger-actions-list">
            ${
              p.actions && p.actions.length
                ? p.actions
                    .map(
                      (a) =>
                        `<li class="mag-ledger-action-item"><strong>${escapeHtml(a.title)}:</strong> ${escapeHtml(a.detail)}</li>`
                    )
                    .join("")
                : `<li class="mag-ledger-action-item">Open the full Portfolio department to inspect all live holdings, stop-loss alerts, and watchlist tables.</li>`
            }
          </ul>
        </div>
      `;
      spreadsHtml += `</section>`;
    }

    // Spread C: Ideas, Science & Feature Desks (AI Research, Health, and any extra doc desks)
    const featureDocDesks = DESK_LIST.filter(
      (d) => d.type === "doc" && d !== leadDesk && d !== portfolioDesk
    );
    if (featureDocDesks.length) {
      spreadsHtml += `<section class="mag-spread-block">`;
      spreadsHtml += `
        <div class="mag-spread-header">
          <div class="mag-spread-header-left">
            <span class="mag-spread-num">FEATURES</span>
            <h2 class="mag-spread-title">Ideas, Research &amp; Longevity</h2>
          </div>
        </div>
        <div class="mag-feature-duo">
      `;
      featureDocDesks.forEach((desk) => {
        const idx = DESK_LIST.indexOf(desk) + 1;
        const doc = state.docs[desk.slug];
        const tpl = desk.template || desk.slug;
        let headline = desk.name;
        let items = [];
        let readTime = "Feature";

        if (doc && doc.markdown) {
          readTime = estimateReadTime(doc.markdown);
          if (tpl === "research" || tpl === "ai-research") {
            const ai = extractAiSummary(doc.markdown);
            headline = ai.leadPaper || desk.name;
            items = (ai.highlights || []).slice(1, 4).map((title) => ({ title, detail: "" }));
          } else if (tpl === "health") {
            const h = extractHealthSummary(doc.markdown);
            headline = h.leadArticle || desk.name;
            items = (h.articles || []).slice(1, 4).map((title) => ({ title, detail: "" }));
          } else {
            const secs = splitMarkdownByHeading(doc.markdown, 2).filter((s) => s.heading);
            headline = getDeskHeadline(desk);
            items = secs.slice(0, 3).map((s) => ({
              title: s.heading,
              detail: truncateExcerpt(stripMarkdown(s.body), 110),
            }));
          }
        }

        spreadsHtml += `
          <article class="mag-feature-card">
            <div class="mag-feature-card-top">
              <div class="mag-feature-card-meta">
                <span>${padNum(idx)} · ${escapeHtml(desk.kicker || desk.shortName)}</span>
                <span>${escapeHtml(readTime)}</span>
              </div>
              <h3 class="mag-feature-card-title">${escapeHtml(headline)}</h3>
              ${
                items.length
                  ? `<ul class="mag-feature-card-list">${items
                      .map(
                        (it) =>
                          `<li><strong>${escapeHtml(it.title)}</strong>${it.detail ? ` — ${escapeHtml(it.detail)}` : ""}</li>`
                      )
                      .join("")}</ul>`
                  : `<p class="mag-brief-text">${escapeHtml(desk.description || desk.subtitle || "")}</p>`
              }
            </div>
            <div class="mag-feature-card-footer">
              <button type="button" class="mag-spread-cta" data-mag-open="${escapeHtml(desk.slug)}">Read Feature →</button>
              <a class="mag-link-editorial" href="${escapeHtml(rootHref(desk.page))}">Broadsheet</a>
            </div>
          </article>
        `;
      });
      spreadsHtml += `</div></section>`;
    }

    // Spread D: City Culture (Events)
    const eventsDesk = DESK_LIST.find((d) => d.type === "events-sheet");
    if (eventsDesk && Array.isArray(state.events) && state.events.length) {
      const eIdx = DESK_LIST.indexOf(eventsDesk) + 1;
      spreadsHtml += `<section class="mag-spread-block">`;
      spreadsHtml += `
        <div class="mag-spread-header">
          <div class="mag-spread-header-left">
            <span class="mag-spread-num">${padNum(eIdx)}</span>
            <h2 class="mag-spread-title">${escapeHtml(eventsDesk.name)}</h2>
          </div>
          <button type="button" class="mag-spread-cta" data-mag-open="${escapeHtml(eventsDesk.slug)}">Explore All ${state.events.length} Events →</button>
        </div>
        <div class="mag-events-strip">
      `;
      state.events.slice(0, 6).forEach((ev) => {
        const name = ev.eventName || ev.title || ev.name || "Upcoming Event";
        const dateStr = ev.dateStr || ev.date || "";
        const venue = ev.venue || ev.location || "";
        spreadsHtml += `
          <article class="mag-event-tile">
            <span class="mag-event-date">${escapeHtml(dateStr || ev.category || "Upcoming")}</span>
            <h3 class="mag-event-name">${escapeHtml(name)}</h3>
            <span class="mag-event-venue">${escapeHtml(venue)}</span>
          </article>
        `;
      });
      spreadsHtml += `</div></section>`;
    }

    spreadsEl.innerHTML = spreadsHtml;
    spreadsEl.querySelectorAll("[data-mag-open]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.magOpen));
    });
  }

  /* ------------------------------------------------------------------------
     VIEW 2: Full-Spread Department Feature Reader
     ------------------------------------------------------------------------ */

  function renderDocFeatureHtml(md) {
    // Split by H1 if present; otherwise by H2; otherwise render whole doc
    let sections = splitMarkdownByHeading(md, 1);
    if (sections.filter((s) => s.heading).length <= 1) {
      const h2Sections = splitMarkdownByHeading(md, 2);
      if (h2Sections.filter((s) => s.heading).length >= 2) {
        sections = h2Sections;
      }
    }

    let dropCapApplied = false;
    let html = "";

    sections.forEach((sec, idx) => {
      const body = (sec.body || "").trim();
      if (!sec.heading && !body) return;
      const isWide = hasMarkdownTable(body);
      const renderedBody = parseMarkdown(body);
      const useDropCap = !dropCapApplied && !isWide && /<p>/.test(renderedBody);
      if (useDropCap) dropCapApplied = true;

      html += `<section class="mag-section-chapter ${isWide ? "mag-article-wide" : "mag-article-prose"}${useDropCap ? " mag-dropcap" : ""}">`;
      if (sec.heading) {
        html += `<span class="mag-chapter-eyebrow">Section ${padNum(idx + 1)}</span>`;
        html += `<h2 class="mag-chapter-heading">${escapeHtml(sec.heading)}</h2>`;
      }
      html += renderedBody;
      html += `</section>`;
    });

    return html || `<div class="mag-article-prose">${parseMarkdown(md)}</div>`;
  }

  function renderEventsReader(desk, bodyEl, filterBarEl) {
    const items = Array.isArray(state.events) ? state.events : [];
    if (!items.length) {
      bodyEl.innerHTML = `<div class="mag-loading-block">No upcoming events synced yet. <a href="${escapeHtml(rootHref(desk.page))}">Open full Events page →</a></div>`;
      return;
    }

    const zones = ["ALL", ...(desk.zones || []).map((z) => z.match)];
    let activeZone = "ALL";

    function draw() {
      const filtered =
        activeZone === "ALL"
          ? items
          : items.filter((e) => (e.zone || "").toLowerCase().includes(activeZone.toLowerCase()));

      bodyEl.innerHTML = `
        <div class="mag-events-reader-grid">
          ${filtered
            .map((ev) => {
              const name = ev.eventName || ev.title || ev.name || "Event";
              const link = ev.bookingLink || ev.link || "";
              return `
                <article class="mag-event-card">
                  <div class="mag-event-card-top">
                    <span>${escapeHtml(ev.dateStr || ev.date || "Upcoming")}</span>
                    <span>${escapeHtml(ev.category || ev.zone || "")}</span>
                  </div>
                  <h3>${escapeHtml(name)}</h3>
                  <p>${escapeHtml(ev.venue || ev.location || "")}</p>
                  ${
                    link
                      ? `<a class="mag-link-editorial" style="align-self:flex-start;margin-top:0.35rem;" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Tickets &amp; Details →</a>`
                      : ""
                  }
                </article>
              `;
            })
            .join("")}
        </div>
      `;
    }

    if (filterBarEl && zones.length > 1) {
      filterBarEl.classList.remove("is-hidden");
      filterBarEl.innerHTML = `
        <div class="fp-section-label">Filter by City Zone</div>
        <div class="desk-pills" role="group" aria-label="Filter events by zone">
          ${zones
            .map((z) => {
              const label =
                z === "ALL"
                  ? `All (${items.length})`
                  : (desk.zones.find((dz) => dz.match === z) || {}).shortLabel || z;
              return `<button type="button" class="desk-pill${z === activeZone ? " active" : ""}" data-zone="${escapeHtml(z)}">${escapeHtml(label)}</button>`;
            })
            .join("")}
        </div>
      `;
      filterBarEl.querySelectorAll("[data-zone]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeZone = btn.dataset.zone;
          filterBarEl.querySelectorAll("[data-zone]").forEach((b) =>
            b.classList.toggle("active", b === btn)
          );
          draw();
        });
      });
    }

    draw();
  }

  function renderPulseReader(desk, bodyEl) {
    const rows = Array.isArray(state.pulse) ? state.pulse : [];
    if (!rows.length) {
      bodyEl.innerHTML = `<div class="mag-loading-block">No pulse logs loaded yet. <a href="${escapeHtml(rootHref(desk.page))}">Open full ${escapeHtml(desk.name)} dashboard →</a></div>`;
      return;
    }

    const latest = rows[rows.length - 1] || rows[0] || {};
    const keys = Object.keys(latest);
    const pick = (pattern) => {
      const k = keys.find((key) => pattern.test(key));
      return k ? latest[k] : "—";
    };

    const kpis = [
      { label: "Total Logs", val: String(rows.length) },
      { label: "Latest Date", val: pick(/date/i) },
      { label: "Sentiment Score", val: pick(/sentiment|score/i) },
      { label: "Top Theme", val: truncateExcerpt(pick(/theme|topic|summary/i), 28) },
    ];

    const displayCols = keys.slice(0, 7);
    const recentRows = rows.slice(-15).reverse();

    bodyEl.innerHTML = `
      <div class="mag-pulse-kpi-grid">
        ${kpis
          .map(
            (k) =>
              `<div class="mag-pulse-kpi"><div class="mag-pulse-kpi-label">${escapeHtml(k.label)}</div><div class="mag-pulse-kpi-val">${escapeHtml(k.val)}</div></div>`
          )
          .join("")}
      </div>
      <div class="np-table-wrap">
        <table class="np-table">
          <thead>
            <tr>${displayCols.map((c) => `<th>${escapeHtml(c.replace(/_/g, " "))}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${recentRows
              .map(
                (r) =>
                  `<tr>${displayCols
                    .map((c) => `<td>${escapeHtml(truncateExcerpt(String(r[c] || ""), 90))}</td>`)
                    .join("")}</tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <p style="margin-top:1.25rem;font-family:var(--font-sans);font-size:0.85rem;">
        <a class="mag-link-editorial" href="${escapeHtml(rootHref(desk.page))}">Open full interactive ${escapeHtml(desk.name)} charts →</a>
      </p>
    `;
  }

  function renderReaderView(slug) {
    const { DESK_LIST } = NP.getState();
    const deskIdx = DESK_LIST.findIndex((d) => d.slug === slug);
    const desk = DESK_LIST[deskIdx];
    if (!desk) {
      navigateTo("cover");
      return;
    }

    const numEl = document.getElementById("magReaderNum");
    const kickerEl = document.getElementById("magReaderKicker");
    const metaEl = document.getElementById("magReaderMeta");
    const titleEl = document.getElementById("magReaderTitle");
    const subtitleEl = document.getElementById("magReaderSubtitle");
    const sourceLinkEl = document.getElementById("magReaderSourceLink");
    const broadsheetLinkEl = document.getElementById("magReaderBroadsheetLink");
    const filterBarEl = document.getElementById("magReaderFilterBar");
    const bodyEl = document.getElementById("magReaderBody");

    if (numEl) numEl.textContent = padNum(deskIdx + 1);
    if (kickerEl) kickerEl.textContent = desk.kicker || desk.shortName;
    if (titleEl) titleEl.textContent = desk.name;
    if (subtitleEl) subtitleEl.textContent = desk.subtitle || desk.description || "";
    if (broadsheetLinkEl) broadsheetLinkEl.setAttribute("href", rootHref(desk.page));

    if (sourceLinkEl) {
      if (desk.type === "html-file" && desk.fileId && !isPlaceholderId(desk.fileId)) {
        sourceLinkEl.href = `https://drive.google.com/file/d/${desk.fileId}/view`;
        sourceLinkEl.textContent = "Open in Drive";
        sourceLinkEl.classList.remove("is-hidden");
      } else if (desk.type === "doc" && desk.docId && !isPlaceholderId(desk.docId)) {
        sourceLinkEl.href = `https://docs.google.com/document/d/${desk.docId}/edit`;
        sourceLinkEl.textContent = "Open Google Doc";
        sourceLinkEl.classList.remove("is-hidden");
      } else if (desk.sheetId && !isPlaceholderId(desk.sheetId)) {
        sourceLinkEl.href = `https://docs.google.com/spreadsheets/d/${desk.sheetId}/edit`;
        sourceLinkEl.textContent = "Open Google Sheet";
        sourceLinkEl.classList.remove("is-hidden");
      } else {
        sourceLinkEl.classList.add("is-hidden");
      }
    }

    if (filterBarEl) {
      filterBarEl.innerHTML = "";
      filterBarEl.classList.add("is-hidden");
    }
    if (bodyEl) bodyEl.classList.remove("is-html-frame");

    if (desk.type === "html-file") {
      const entry = state.htmlFiles[desk.slug];
      if (entry && entry.html) {
        if (metaEl) metaEl.textContent = "Interactive HTML · Live Google Drive";
        if (filterBarEl) {
          filterBarEl.classList.remove("is-hidden");
          filterBarEl.innerHTML = `
            <div class="fp-section-label">Interactive HTML Feature · Sandboxed View</div>
            <div class="desk-pills">
              <button type="button" id="magHtmlFullscreenBtn" class="desk-pill active">Open Fullscreen Tab ↗</button>
            </div>
          `;
          const fsBtn = document.getElementById("magHtmlFullscreenBtn");
          if (fsBtn) fsBtn.addEventListener("click", () => openHtmlInNewTab(entry.html));
        }
        bodyEl.classList.add("is-html-frame");
        bodyEl.innerHTML = "";
        const frame = document.createElement("iframe");
        frame.className = "mag-html-frame";
        frame.setAttribute("sandbox", "allow-scripts allow-popups allow-forms");
        frame.setAttribute("title", desk.name);
        frame.srcdoc = entry.html;
        bodyEl.appendChild(frame);
      } else if (entry && entry.error) {
        if (metaEl) metaEl.textContent = "Unable to load HTML";
        bodyEl.innerHTML = `
          <div class="mag-loading-block">
            <p><strong>Could not load ${escapeHtml(desk.name)}</strong></p>
            <p>${escapeHtml(entry.error)}</p>
            ${
              desk.sourceUrl
                ? `<p><a class="mag-link-editorial" href="${escapeHtml(desk.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open file in Google Drive →</a></p>`
                : ""
            }
          </div>
        `;
      } else {
        if (metaEl) metaEl.textContent = "Loading HTML…";
        bodyEl.innerHTML = `<div class="mag-loading-block">Loading live interactive HTML (${escapeHtml(desk.name)}) from Google Drive…</div>`;
      }
    } else if (desk.type === "doc") {
      const doc = state.docs[desk.slug];
      if (doc && doc.markdown) {
        if (metaEl) {
          metaEl.textContent = `${estimateReadTime(doc.markdown)} · ${doc.source === "live" ? "Live Google Doc" : "Snapshot Edition"}`;
        }
        bodyEl.innerHTML = renderDocFeatureHtml(doc.markdown);
        if ((desk.template || desk.slug) === "portfolio") {
          enhancePortfolioTables(bodyEl, filterBarEl);
          if (filterBarEl && !filterBarEl.classList.contains("hidden")) {
            filterBarEl.classList.remove("is-hidden");
          }
        }
      } else {
        if (metaEl) metaEl.textContent = "Syncing…";
        bodyEl.innerHTML = `<div class="mag-loading-block">Fetching latest ${escapeHtml(desk.name)} dispatch from Google Drive…</div>`;
      }
    } else if (desk.type === "events-sheet") {
      if (metaEl) metaEl.textContent = `${(state.events || []).length} Live Listings`;
      renderEventsReader(desk, bodyEl, filterBarEl);
    } else if (desk.type === "pulse-sheet") {
      if (metaEl) metaEl.textContent = `${(state.pulse || []).length} Market Logs`;
      renderPulseReader(desk, bodyEl);
    }

    // Page-Turner Pagination
    const turnerEl = document.getElementById("magPageTurner");
    if (turnerEl) {
      const prevDesk = deskIdx > 0 ? DESK_LIST[deskIdx - 1] : null;
      const nextDesk = deskIdx < DESK_LIST.length - 1 ? DESK_LIST[deskIdx + 1] : null;

      turnerEl.innerHTML = `
        ${
          prevDesk
            ? `<button type="button" class="mag-turn-btn" data-mag-turn="${escapeHtml(prevDesk.slug)}">
                <span class="mag-turn-label">← Previous · ${padNum(deskIdx)}</span>
                <span class="mag-turn-title">${escapeHtml(prevDesk.name)}</span>
              </button>`
            : `<button type="button" class="mag-turn-btn" data-mag-turn="cover">
                <span class="mag-turn-label">← Front of Issue</span>
                <span class="mag-turn-title">Cover &amp; Contents</span>
              </button>`
        }
        <button type="button" class="mag-btn-ghost" data-mag-turn="cover">All Contents</button>
        ${
          nextDesk
            ? `<button type="button" class="mag-turn-btn is-next" data-mag-turn="${escapeHtml(nextDesk.slug)}">
                <span class="mag-turn-label">Next · ${padNum(deskIdx + 2)} →</span>
                <span class="mag-turn-title">${escapeHtml(nextDesk.name)}</span>
              </button>`
            : `<button type="button" class="mag-turn-btn is-next" data-mag-turn="cover">
                <span class="mag-turn-label">End of Issue →</span>
                <span class="mag-turn-title">Return to Cover</span>
              </button>`
        }
      `;

      turnerEl.querySelectorAll("[data-mag-turn]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.magTurn));
      });
    }
  }

  /* ------------------------------------------------------------------------
     Navigation & Hash Routing (#cover, #biscope, #portfolio, ...)
     ------------------------------------------------------------------------ */

  function navigateTo(view, { pushHash = true } = {}) {
    const { DESK_LIST } = NP.getState();
    const validView = view === "cover" || DESK_LIST.some((d) => d.slug === view) ? view : "cover";
    state.activeView = validView;

    if (pushHash) {
      const targetHash = `#${validView}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, "", targetHash);
      }
    }

    const coverEl = document.getElementById("magCoverView");
    const readerEl = document.getElementById("magReaderView");

    if (validView === "cover") {
      if (coverEl) coverEl.classList.remove("is-hidden");
      if (readerEl) readerEl.classList.add("is-hidden");
      renderCoverView();
    } else {
      if (coverEl) coverEl.classList.add("is-hidden");
      if (readerEl) readerEl.classList.remove("is-hidden");
      renderReaderView(validView);
    }

    document.querySelectorAll("#magDeptNav [data-mag-view]").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.magView === validView);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    if (state.activeView === "cover") {
      renderCoverView();
    } else {
      renderReaderView(state.activeView);
    }
  }

  /* ------------------------------------------------------------------------
     Live Data Sync
     ------------------------------------------------------------------------ */

  async function syncAllDesks(forceLive) {
    const { DESK_LIST, HOSTED_CONFIG_ID, HOSTED_FOLDER_ID } = NP.getState();
    const hostedMode = Boolean(HOSTED_CONFIG_ID || HOSTED_FOLDER_ID);
    const refreshBtn = document.getElementById("magRefreshBtn");

    setSyncPill("loading", `Syncing ${DESK_LIST.length} departments…`);
    if (refreshBtn) refreshBtn.disabled = true;

    let liveCount = 0;
    let totalCount = 0;

    const tasks = DESK_LIST.map(async (desk) => {
      totalCount++;
      if (desk.type === "html-file") {
        if (isPlaceholderId(desk.fileId)) return;
        try {
          const res = await fetchDriveHtmlFile(desk, { forceLive });
          state.htmlFiles[desk.slug] = res;
          if (res.source === "live") liveCount++;
          renderCurrentView();
        } catch (err) {
          state.htmlFiles[desk.slug] = {
            html: "",
            source: "error",
            error: (err && err.message) || "Unable to fetch HTML file from Google Drive.",
          };
          renderCurrentView();
        }
      } else if (desk.type === "doc") {
        if (isPlaceholderId(desk.docId) && !desk.fallback) return;
        try {
          const res = await fetchDocMarkdown(desk, { forceLive });
          state.docs[desk.slug] = res;
          if (res.source === "live") liveCount++;
          renderCurrentView();
        } catch {
          // ignore
        }
      } else if (desk.type === "events-sheet") {
        const res = await loadEventsDesk(desk, hostedMode);
        state.events = res.items;
        if (res.source === "live") liveCount++;
        renderCurrentView();
      } else if (desk.type === "pulse-sheet") {
        const res = await loadPulseDesk(desk, hostedMode);
        state.pulse = res.items;
        if (res.source === "live") liveCount++;
        renderCurrentView();
      }
    });

    await Promise.all(tasks);

    if (liveCount > 0) {
      setSyncPill("live", `Live · ${liveCount}/${totalCount} Synced`);
    } else {
      setSyncPill("fallback", hostedMode ? "Waiting for Drive content" : "Snapshot Issue");
    }

    if (refreshBtn) refreshBtn.disabled = false;
  }

  /* ------------------------------------------------------------------------
     Scroll Reading Progress Hairline
     ------------------------------------------------------------------------ */

  function wireProgressBar() {
    const bar = document.getElementById("magProgressBar");
    if (!bar) return;
    window.addEventListener(
      "scroll",
      () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        bar.style.width = `${pct}%`;
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  async function initMagazine() {
    await NP.ready;

    hydrateMagazineChrome();
    wireProgressBar();

    // Instant hydration from same-day live cache if present
    const { DESK_LIST } = NP.getState();
    DESK_LIST.forEach((desk) => {
      if (desk.type === "doc") {
        const cached = getCachedLiveDoc(desk.slug);
        if (cached) {
          state.docs[desk.slug] = { markdown: cached, source: "live" };
        }
      }
    });

    // Wire static buttons
    const backBtn = document.getElementById("magBackToCoverBtn");
    if (backBtn) backBtn.addEventListener("click", () => navigateTo("cover"));

    const mastheadLink = document.getElementById("magMastheadLink");
    if (mastheadLink) {
      mastheadLink.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo("cover");
      });
    }

    const refreshBtn = document.getElementById("magRefreshBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => {
        const { HOSTED_CONFIG_ID, HOSTED_FOLDER_ID } = NP.getState();
        if (HOSTED_CONFIG_ID || HOSTED_FOLDER_ID) {
          await NP.loadHostedConfig({ force: true });
          hydrateMagazineChrome();
        }
        syncAllDesks(true);
      });
    }

    window.addEventListener("hashchange", () => {
      const hashView = (window.location.hash || "").replace(/^#/, "") || "cover";
      if (hashView !== state.activeView) {
        navigateTo(hashView, { pushHash: false });
      }
    });

    // Initial route from hash (#biscope, #portfolio, etc.) or ?desk=slug
    const params = new URLSearchParams(window.location.search);
    const initialView =
      (window.location.hash || "").replace(/^#/, "") || params.get("desk") || "cover";
    navigateTo(initialView, { pushHash: false });

    syncAllDesks(true);
  }

  initMagazine();
})();
