const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ignoredDirectories = new Set(["node_modules", ".git"]);
const root = path.join(__dirname, "..");

function collectJavaScriptFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      if (ignoredDirectories.has(entry.name)) return [];
      return collectJavaScriptFiles(path.join(directory, entry.name));
    }
    return entry.isFile() && entry.name.endsWith(".js")
      ? [path.join(directory, entry.name)]
      : [];
  });
}

const files = collectJavaScriptFiles(root);
let failed = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (result.status !== 0) failed = true;
}

if (failed) {
  console.error("[Check] One or more JavaScript files contain syntax errors.");
  process.exit(1);
}

console.log("[Check] Syntax check passed for " + files.length + " JavaScript file(s).");
