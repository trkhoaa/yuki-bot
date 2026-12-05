const fs = require("node:fs");
const path = require("node:path");

// FadeHost keeps /data across redeploys. Runtime configuration must live outside /data/app.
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
  const record = readAll()[guildId];
  if (!record) return null;

  const { goodbye, ...welcome } = record;
  return Object.keys(welcome).length ? welcome : null;
}

function setWelcomeConfig(guildId, config) {
  const all = readAll();
  all[guildId] = { ...(all[guildId] || {}), ...config };
  writeAll(all);
  return config;
}

function deleteWelcomeConfig(guildId) {
  const all = readAll();
  const record = all[guildId];
  if (!record) return false;

  const goodbye = record.goodbye;
  const hasWelcomeConfig = Object.keys(record).some((key) => key !== "goodbye");
  if (!hasWelcomeConfig) return false;

  if (goodbye) all[guildId] = { goodbye };
  else delete all[guildId];

  writeAll(all);
  return true;
}

function getGoodbyeConfig(guildId) {
  return readAll()[guildId]?.goodbye || null;
}

function setGoodbyeConfig(guildId, config) {
  const all = readAll();
  const record = all[guildId] || {};
  all[guildId] = { ...record, goodbye: config };
  writeAll(all);
  return config;
}

function deleteGoodbyeConfig(guildId) {
  const all = readAll();
  const record = all[guildId];
  if (!record || !record.goodbye) return false;

  const updated = { ...record };
  delete updated.goodbye;

  if (Object.keys(updated).length) all[guildId] = updated;
  else delete all[guildId];

  writeAll(all);
  return true;
}

module.exports = {
  getWelcomeConfig,
  setWelcomeConfig,
  deleteWelcomeConfig,
  getGoodbyeConfig,
  setGoodbyeConfig,
  deleteGoodbyeConfig,
  configPath
};
