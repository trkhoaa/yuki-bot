const fs = require("node:fs");
const path = require("node:path");

const dataDirectory = process.env.YUKI_DATA_DIR || "/data/yuki";
const storePath = path.join(dataDirectory, "greetings.json");

function readAll() {
  if (!fs.existsSync(storePath)) return {};
  const parsed = JSON.parse(fs.readFileSync(storePath, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Greeting store must contain a JSON object.");
  }
  return parsed;
}

function writeAll(data) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  const temporaryPath = storePath + "." + process.pid + ".tmp";
  fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(temporaryPath, storePath);
}

function getGreetingConfig(guildId, kind) {
  if (!["greet", "leave"].includes(kind)) throw new Error("Unknown greeting kind: " + kind);
  return readAll()[guildId]?.[kind] || null;
}

function setGreetingConfig(guildId, kind, patch) {
  if (!["greet", "leave"].includes(kind)) throw new Error("Unknown greeting kind: " + kind);
  const data = readAll();
  const guildConfig = data[guildId] || {};
  const current = guildConfig[kind] || {};
  data[guildId] = {
    ...guildConfig,
    [kind]: { ...current, ...patch, updatedAt: new Date().toISOString() }
  };
  writeAll(data);
  return data[guildId][kind];
}

module.exports = { storePath, getGreetingConfig, setGreetingConfig };
