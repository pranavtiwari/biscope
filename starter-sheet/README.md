# Biscope Newspaper Starter (1-Click Google Sheet Template)

The lowest-friction way for anyone on a **free Gmail or Google Workspace account** to launch their own Biscope newspaper — **no `script.new`, no pasting code, no `Script Properties`, no credit card (\$0 forever)**.

## One-Time Setup for the Template Owner (2 Minutes)

1. Open the starter Google Sheet:
   https://docs.google.com/spreadsheets/d/1m8AQgQQYSyx1jTj8MOTiQVcCjC9iwZpEb7eqzJgC1fk/edit
2. In the Sheet toolbar, click **Extensions → Apps Script**.
3. Delete the empty `myFunction`, paste the entire contents of [`Code.gs`](Code.gs), rename the project to **Biscope Newspaper Starter**, and press **Ctrl+S / Cmd+S**.
4. Close the Apps Script tab and reload the Sheet — you'll see the **📰 Biscope** menu appear in the top toolbar!
5. Click **Share** (top right) → General access → **Anyone with the link → Viewer** so anyone can make their own copy.

## What End Users Do (3 Clicks, ~45 Seconds)

1. Click the 1-click copy link:
   https://docs.google.com/spreadsheets/d/1m8AQgQQYSyx1jTj8MOTiQVcCjC9iwZpEb7eqzJgC1fk/copy
   → click **Make a copy**.
2. On the **Setup** tab, fill in Newspaper Title, Name, City, Beats, and paste a free Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) into cell `B9`.
3. Click **📰 Biscope → 🚀 Launch My Newspaper** in the top menu!
   - Auto-creates & shares their Drive folder (`Viewer`)
   - Writes `Biscope Config` and creates all enabled Docs/Sheets inside that folder
   - Schedules daily (7:00 AM) and weekly (Sunday 7:30 AM) triggers using free RSS/Open-Meteo/arXiv + Free-Tier Gemini Flash (with automatic 503/429 model fallback)
   - Puts their clickable personal newspaper link right into cell `B2`!
4. **Adding new sections later:** Just add a new row on the **Desks** tab, check **Enabled**, and click **📰 Biscope → 🔄 Sync Desks & Refresh All Now**.
