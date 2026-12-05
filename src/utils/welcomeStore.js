const fs = require("node:fs");
const path = require("node:path");

// FadeHost keeps /data across redeploys. Runtime config must live outside /data/app.
const dataDirectory = process.env.YUKI_DATA_DIR || "/data/yuki";
const configPath = path.join(dataDirectory, "welcome-config.json");

function readAll() {
  if (!fs.existsSync(configPath)) return {};
  const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Welcome configuration file must contain a JSON object.");
  }
  return parsed;
}

function writeAll(config) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  const temporaryPath = configPath + "." + process.pid + ".tmp";
  fs.writeFileSync(temporaryPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  fs.renameSync(temporaryPath, configPath);
}

function getWelcomeConfig(guildId) {
  const all = readAll();
  return all[guildId] || null;
}

function setWelcomeConfig(guildId, config) {
  const all = readAll();
  all[guildId] = config;
  writeAll(all);
  return config;
}

function deleteWelcomeConfig(guildId) {
  const all = readAll();
  const existed = Object.prototype.hasOwnProperty.call(all, guildId);
  delete all[guildId];
  if (existed) writeAll(all);
  return existed;
}

module.exports = { getWelcomeConfig, setWelcomeConfig, deleteWelcomeConfig, configPath };
