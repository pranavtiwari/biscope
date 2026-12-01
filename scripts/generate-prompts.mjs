#!/usr/bin/env node
/* ==========================================================================
   Biscope — Personalized Gemini Prompt Generator
   ==========================================================================
   Reads `config.js` and `drive-manifest.js` (if present), uses the shared
   `prompts/prompt-builder.js` engine, and writes ready-to-paste Gemini
   Scheduled Task prompts into `prompts/generated/`.

   Usage: node scripts/generate-prompts.mjs
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "config.js");
const MANIFEST_PATH = path.join(ROOT, "drive-manifest.js");
const BUILDER_PATH = path.join(ROOT, "prompts", "prompt-builder.js");
const OUT_DIR = path.join(ROOT, "prompts", "generated");

function loadScriptWindowVar(filePath, varName, required) {
  if (!fs.existsSync(filePath)) {
    if (required) {
      throw new Error(`${path.relative(ROOT, filePath)} not found.`);
    }
    return null;
  }
  const code = fs.readFileSync(filePath, "utf8");
  const sandbox = { window: {}, globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.window[varName] || sandbox[varName] || null;
}

function writeIfChanged(filePath, content) {
  if (fs.existsSync(filePath)) {
    const existing = fs.readFileSync(filePath, "utf8");
    if (existing === content) return false;
  }
  fs.writeFileSync(filePath, content, "utf8");
  return true;
}

function formatEntryFile(entry) {
  const targetType =
    entry.kind === "bootstrap"
      ? "Google Drive Folder"
      : entry.kind === "sheet"
      ? "Google Sheet"
      : "Google Doc";

  const lines = [
    `# ${entry.title}`,
    "",
    `> Auto-generated from [\`config.js\`](../../config.js) and [\`drive-manifest.js\`](../../drive-manifest.js) by \`scripts/generate-prompts.mjs\`.`,
    "",
    `- **Target (${targetType}):** ${
      entry.targetUrl
        ? `[${entry.targetTitle}](${entry.targetUrl})`
        : `\`${entry.targetTitle}\``
    }`,
    `- **Drive Folder:** ${
      entry.folderUrl
        ? `[Open Google Drive Folder](${entry.folderUrl})`
        : "*(Set `site.driveFolderUrl` in `config.js`)*"
    }`,
    `- **Recommended Cadence:** ${entry.cadence}`,
    "",
    "---",
    "",
    "## Copy-Paste Prompt for Gemini Scheduled Task",
    "",
    "```text",
    entry.prompt,
    "```",
    "",
  ];
  return lines.join("\n");
}

function formatIndexFile(config, manifest, entries) {
  const site = (config && config.site) || {};
  const folderUrl =
    entries[0] && entries[0].folderUrl ? entries[0].folderUrl : "";

  const rows = entries
    .map((entry) => {
      const targetCell = entry.targetUrl
        ? `[${entry.targetTitle}](${entry.targetUrl})`
        : `\`${entry.targetTitle}\``;
      const typeLabel =
        entry.kind === "bootstrap"
          ? "Bootstrap"
          : entry.kind === "sheet"
          ? "Google Sheet"
          : "Google Doc";
      return `| [${entry.title}](${entry.slug}.md) | ${typeLabel} | ${targetCell} | ${entry.cadence} |`;
    })
    .join("\n");

  return [
    `# Generated Gemini Prompts — ${site.title || "Biscope"}`,
    "",
    "> Auto-generated from [`config.js`](../../config.js) and [`drive-manifest.js`](../../drive-manifest.js) whenever your configuration or Drive manifest updates. You can also copy these live from [`setup.html`](../../setup.html).",
    "",
    `- **Edition City:** ${site.city || "N/A"}`,
    `- **Google Drive Folder:** ${
      folderUrl
        ? `[Open Folder](${folderUrl})`
        : "*(Configure `site.driveFolderUrl` in `config.js`)*"
    }`,
    `- **Discovered Drive Files:** ${
      manifest && Array.isArray(manifest.files) ? manifest.files.length : 0
    }`,
    "",
    "| Prompt | Type | Target File | Recommended Cadence |",
    "| :--- | :--- | :--- | :--- |",
    rows,
    "",
  ].join("\n");
}

function main() {
  const config = loadScriptWindowVar(CONFIG_PATH, "BISCOPE_CONFIG", true) || {};
  const manifest = loadScriptWindowVar(
    MANIFEST_PATH,
    "BISCOPE_DRIVE_MANIFEST",
    false
  );
  const builder = loadScriptWindowVar(
    BUILDER_PATH,
    "BiscopePromptBuilder",
    true
  );

  const entries = builder.buildAllPrompts(config, manifest);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const desiredFiles = new Map();
  desiredFiles.set("README.md", formatIndexFile(config, manifest, entries));
  for (const entry of entries) {
    desiredFiles.set(`${entry.slug}.md`, formatEntryFile(entry));
  }

  let updatedCount = 0;
  let removedCount = 0;

  for (const [filename, content] of desiredFiles.entries()) {
    const filePath = path.join(OUT_DIR, filename);
    if (writeIfChanged(filePath, content)) {
      updatedCount += 1;
    }
  }

  for (const existingName of fs.readdirSync(OUT_DIR)) {
    if (existingName.endsWith(".md") && !desiredFiles.has(existingName)) {
      fs.unlinkSync(path.join(OUT_DIR, existingName));
      removedCount += 1;
    }
  }

  console.log(
    `Generated ${entries.length} prompts in prompts/generated/ (${updatedCount} updated, ${removedCount} removed).`
  );
}

main();
