/* ==========================================================================
   Biscope — Google Drive Public Folder Proxy (Cloudflare Worker)
   ==========================================================================
   Fetches Google Drive's public `embeddedfolderview` HTML for a shared folder
   ("Anyone with the link -> Viewer") and returns CORS-enabled JSON:
     { folderId, folderName, shared, files: [{ id, kind, title }], fetchedAt }

   Zero secrets or Google API keys required.
   ========================================================================== */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function extractFolderId(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const m = s.match(/\/folders\/([a-zA-Z0-9_-]{10,120})/);
  if (m) return m[1];
  const q = s.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
  if (q) return q[1];
  if (/^[a-zA-Z0-9_-]{10,120}$/.test(s)) return s;
  return "";
}

function parseEmbeddedFolderHtml(html) {
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const rawTitle = titleMatch
    ? decodeHtmlEntities(titleMatch[1]).replace(/\s*-\s*Google Drive\s*$/i, "").trim()
    : "";

  const isSignIn =
    !rawTitle ||
    /sign[- ]?in|google accounts|meet google drive|one place for all your files/i.test(rawTitle);
  const isError = /^error\b|not found|404|403/i.test(rawTitle);

  if (isSignIn || isError) {
    return {
      shared: false,
      folderName: "",
      files: [],
      reason: isSignIn ? "not_shared" : "not_found",
    };
  }

  const files = [];
  const seen = new Set();
  const blocks = html.split('<div class="flip-entry"');

  for (const block of blocks.slice(1)) {
    const linkMatch = block.match(
      /href="https:\/\/docs\.google\.com\/(document|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/
    );
    const entryTitleMatch = block.match(/<div class="flip-entry-title">([^<]+)<\/div>/);
    if (!linkMatch || !entryTitleMatch) continue;

    const kind = linkMatch[1] === "spreadsheets" ? "sheet" : "doc";
    const id = linkMatch[2];
    const title = decodeHtmlEntities(entryTitleMatch[1]).trim();

    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    files.push({ id, kind, title });
  }

  files.sort((a, b) => a.title.localeCompare(b.title));

  return {
    shared: true,
    folderName: rawTitle,
    files,
  };
}

function jsonResponse(payload, status = 200, cacheSeconds = 60) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
      ...CORS_HEADERS,
    },
  });
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "GET") {
      return jsonResponse({ error: "Method not allowed" }, 405, 0);
    }

    const url = new URL(request.url);
    const rawId = url.searchParams.get("id") || url.searchParams.get("folderId") || "";
    const folderId = extractFolderId(rawId);

    if (!folderId) {
      return jsonResponse(
        { error: "Missing or invalid Google Drive folder id (?id=<folderId>)" },
        400,
        0
      );
    }

    const nocache = url.searchParams.get("nocache") === "1";
    const embedUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;

    try {
      const upstream = await fetch(embedUrl, {
        headers: { "User-Agent": "Biscope-Drive-Proxy/1.0" },
        redirect: "follow",
      });

      if (!upstream.ok) {
        return jsonResponse(
          {
            folderId,
            shared: false,
            folderName: "",
            files: [],
            error: `Google Drive returned HTTP ${upstream.status}`,
          },
          200,
          0
        );
      }

      const html = await upstream.text();
      const parsed = parseEmbeddedFolderHtml(html);

      return jsonResponse(
        {
          folderId,
          folderName: parsed.folderName,
          shared: parsed.shared,
          ...(parsed.reason ? { reason: parsed.reason } : {}),
          files: parsed.files,
          fetchedAt: new Date().toISOString(),
        },
        200,
        nocache || !parsed.shared ? 0 : 60
      );
    } catch (err) {
      return jsonResponse(
        {
          folderId,
          shared: false,
          folderName: "",
          files: [],
          error: (err && err.message) || "Upstream fetch failed",
        },
        502,
        0
      );
    }
  },
};
