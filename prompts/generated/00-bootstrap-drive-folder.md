# Bootstrap Drive Folder

> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) by `scripts/generate-prompts.mjs`.

- **Target (Google Drive Folder):** [All configured Drive files](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Drive Folder:** [Open Google Drive Folder](https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing)
- **Recommended Cadence:** One-time setup

---

## Copy-Paste Prompt for Gemini Scheduled Task

```text
Create any missing files from this list with the exact titles below (do not overwrite existing files), and place or move EVERY newly created file inside my shared Google Drive folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing (Folder ID: 1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy) — do NOT leave them in "My Drive" root:

1. Google Doc: "Biscope" (already exists: https://docs.google.com/document/d/1ZjIHclb4JER3OD-4q7EZCxwrLN-YeCSRXax2mvNHBSg/edit)
2. Google Doc: "Portfolio Advice" (already exists: https://docs.google.com/document/d/1XunqS69487bkUNgWPVMiPVTXZ55n_NbJ12xFJIq632w/edit)
3. Google Doc: "AI Research" (already exists: https://docs.google.com/document/d/1YN2rJCoJDRrADe9JJH5s4Qk0UjhN2JUgN6leJQnCFlM/edit)
4. Google Doc: "Health and Longevity" (already exists: https://docs.google.com/document/d/1nh3z0ZE2rxOr_Pu9zVaWA9ZD6oymBOv-LymugAksQJo/edit)
5. Google Sheet: "Bangalore Events" (already exists: https://docs.google.com/spreadsheets/d/1bD7iUv2YTf8aKaoOxntbqucqKP9RN7t825NWB8aTc0Q/edit)
6. Google Sheet: "Postman Pulse History" (already exists: https://docs.google.com/spreadsheets/d/1UjgqkNUpbaKR4rJoFtGwblOtlH7VqoKVMCM7YE4wnvQ/edit)

Important folder check:
- After creating each file, move it into folder https://drive.google.com/drive/folders/1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy?usp=sharing (Folder ID: 1cVHSyWRqsO2JVQhBGjZRvfGex4yH4EVy) and confirm its parent folder is that folder (not "My Drive" root), because files must be inside this shared folder to inherit Viewer permissions.
- If your Google Drive tool creates files in "My Drive" root and cannot move them into a folder automatically, explicitly warn me at the end of your reply which files are still in "My Drive" root so I can drag them into the shared folder myself.

Reply with a simple list of each file's title and its direct Google Docs or Google Sheets URL (one per line, like `Title: https://docs.google.com/...`).
```
