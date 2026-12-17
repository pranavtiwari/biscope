# Biscope Drive Folder Proxy (Cloudflare Worker)

A ~120-line, zero-secret Cloudflare Worker that lets `biscope.primegraph.in` resolve a shared Google Drive folder's **folder name** and **Docs/Sheets by filename** directly in the browser.

## Why It Exists

Google allows browser CORS requests on individual Doc/Sheet export URLs (`docs.google.com/document/d/<id>/export`), but blocks CORS on folder listings (`drive.google.com/embeddedfolderview?id=<folderId>`). This Worker fetches the public `embeddedfolderview` HTML and returns CORS-enabled JSON:

```json
{
  "folderId": "1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy",
  "folderName": "Biscope",
  "shared": true,
  "files": [
    { "id": "...", "kind": "doc", "title": "Morning Briefing" }
  ],
  "fetchedAt": "2026-12-17T07:00:00.000Z"
}
```

## Deploy in 3 Minutes (Free Tier: 100,000 req/day)

### Option A: Cloudflare Dashboard (No CLI needed)
1. Open [dash.cloudflare.com](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Create Worker**.
2. Name it `biscope-drive-folder-proxy` and click **Deploy**.
3. Click **Edit code**, paste the contents of [`src/index.js`](src/index.js), and click **Deploy**.
4. *(Recommended)* Under **Settings → Domains & Routes → Add → Custom Domain**, attach `drive-api.primegraph.in` (this matches `DEFAULT_DRIVE_PROXY_URL` in `newspaper.js`).

### Option B: Wrangler CLI
```bash
cd workers/drive-folder-proxy
npx wrangler login
npx wrangler deploy
```

To bind `drive-api.primegraph.in` via CLI, uncomment the `routes` block in [`wrangler.toml`](wrangler.toml) before running `npx wrangler deploy`.

## Test Your Deployment

```bash
curl "https://drive-api.primegraph.in/?id=1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy"
```
