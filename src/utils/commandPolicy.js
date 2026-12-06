const fs = require("node:fs");
const path = require("node:path");

const CONFIG_PATH = path.join(__dirname, "../../config/command-settings.txt");
const DEFAULT_POLICY = Object.freeze({
  access: "public",
  response: "public"
});
const VALID_SETTINGS = new Set(["pr", "em", "pm"]);

function normalizeCommandPath(value) {
  const normalized = String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
  if (!/^\/[a-z0-9_-]+(?: [a-z0-9_-]+)*$/.test(normalized)) return null;
  return normalized;
}

function getCommandModules(commands) {
  if (commands instanceof Map || (commands && typeof commands.values === "function")) {
    return [...commands.values()];
  }
  return Array.isArray(commands) ? commands : [];
}

function collectCommandIndex(commands) {
  const knownPaths = new Set();
  const routesByCommand = new Map();

  for (const command of getCommandModules(commands)) {
    if (!command?.data || typeof command.data.toJSON !== "function") continue;

    const payload = command.data.toJSON();
    if (!payload?.name) continue;

    const rootPath = "/" + String(payload.name).toLowerCase();
    knownPaths.add(rootPath);
    const routes = [];

    function walk(options, parentPath) {
      for (const option of Array.isArray(options) ? options : []) {
        if (option.type === 1 && option.name) {
          const route = parentPath + " " + String(option.name).toLowerCase();
          knownPaths.add(route);
          routes.push(route);
        } else if (option.type === 2 && option.name) {
          const groupPath = parentPath + " " + String(option.name).toLowerCase();
          knownPaths.add(groupPath);
          const before = routes.length;
          walk(option.options, groupPath);
          if (routes.length === before) routes.push(groupPath);
        }
      }
    }

    walk(payload.options, rootPath);
    if (routes.length === 0) routes.push(rootPath);
    routesByCommand.set(String(payload.name).toLowerCase(), routes);
  }

  return { knownPaths, routesByCommand };
}

function samePolicy(a, b) {
  return a.access === b.access && a.response === b.response;
}

function createCommandPolicy(commands, configPath = CONFIG_PATH) {
  const index = collectCommandIndex(commands);
  const rules = new Map();
  const invalidPaths = new Set();
  const warnings = [];

  function warn(lineNumber, message) {
    warnings.push("Line " + lineNumber + ": " + message);
  }

  let lines = [];
  try {
    lines = fs.readFileSync(configPath, "utf8").split(/\r?\n/);
  } catch (error) {
    const reason = error && error.code === "ENOENT"
      ? "Configuration file is missing"
      : "Configuration file could not be read";
    const warning = reason + "; all commands use the public/public default. " + configPath;
    warnings.push(warning);
    console.warn("[CommandPolicy] " + warning);
  }

  for (let i = 0; i < lines.length; i += 1) {
    const original = lines[i];
    const line = original.split("#", 1)[0].trim();
    if (!line) continue;

    const slashIndex = line.indexOf("/");
    if (slashIndex < 0) {
      warn(i + 1, "Missing command path; line ignored.");
      continue;
    }

    const settingsText = line.slice(0, slashIndex).trim();
    const commandPath = normalizeCommandPath(line.slice(slashIndex));
    if (!commandPath) {
      warn(i + 1, "Invalid command path; line ignored.");
      continue;
    }
    if (!index.knownPaths.has(commandPath)) {
      warn(i + 1, "Unknown command path " + commandPath + "; line ignored.");
      continue;
    }

    const settings = settingsText
      ? settingsText.split("~").map((item) => item.trim().toLowerCase())
      : [];

    if (settings.some((item) => !item) || settings.some((item) => !VALID_SETTINGS.has(item))) {
      warn(i + 1, "Unknown or empty setting; line ignored.");
      continue;
    }

    if (new Set(settings).size !== settings.length) {
      warn(i + 1, "Repeated setting; line ignored.");
      continue;
    }

    if (settings.includes("em") && settings.includes("pm")) {
      warn(i + 1, "EM and PM conflict; line ignored.");
      continue;
    }

    const policy = {
      access: settings.includes("pr") ? "private" : "public",
      response: settings.includes("em") ? "ephemeral" : "public"
    };

    if (invalidPaths.has(commandPath)) {
      warn(i + 1, "This path already has conflicting entries; line ignored.");
      continue;
    }

    const existing = rules.get(commandPath);
    if (existing) {
      if (samePolicy(existing, policy)) {
        warn(i + 1, "Duplicate setting for " + commandPath + "; keeping the first entry.");
      } else {
        rules.delete(commandPath);
        invalidPaths.add(commandPath);
        warn(i + 1, "Conflicting settings for " + commandPath + "; all entries for this path are ignored.");
      }
      continue;
    }

    rules.set(commandPath, policy);
  }

  for (const warning of warnings) {
    console.warn("[CommandPolicy] " + warning);
  }
  console.log(
    "[CommandPolicy] Loaded " + rules.size + " valid rule(s); "
    + warnings.length + " warning(s). Unlisted paths use public/public."
  );

  function resolve(commandPath) {
    const normalized = normalizeCommandPath(commandPath);
    if (!normalized) return { ...DEFAULT_POLICY };

    const parts = normalized.slice(1).split(" ");
    let result = { ...DEFAULT_POLICY };

    for (let i = 1; i <= parts.length; i += 1) {
      const prefix = "/" + parts.slice(0, i).join(" ");
      const rule = rules.get(prefix);
      if (rule) result = { ...rule };
    }

    return result;
  }

  function getExecutablePaths(command) {
    const name = String(command?.data?.name || "").toLowerCase();
    return [...(index.routesByCommand.get(name) || ["/" + name])];
  }

  function isEntireCommandPrivate(command) {
    const routes = getExecutablePaths(command);
    return routes.length > 0 && routes.every((route) => resolve(route).access === "private");
  }

  return {
    rules,
    warnings,
    knownPaths: index.knownPaths,
    resolve,
    getExecutablePaths,
    isEntireCommandPrivate
  };
}

function getInteractionCommandPath(interaction) {
  const commandName = String(interaction?.commandName || "").toLowerCase();
  if (!commandName) return null;

  let group = null;
  let subcommand = null;

  try {
    group = interaction.options?.getSubcommandGroup?.(false) || null;
  } catch {
    group = null;
  }

  try {
    subcommand = interaction.options?.getSubcommand?.(false) || null;
  } catch {
    subcommand = null;
  }

  if (group && subcommand) return "/" + commandName + " " + group + " " + subcommand;
  if (group) return "/" + commandName + " " + group;
  if (subcommand) return "/" + commandName + " " + subcommand;
  return "/" + commandName;
}

module.exports = {
  CONFIG_PATH,
  DEFAULT_POLICY,
  normalizeCommandPath,
  collectCommandIndex,
  createCommandPolicy,
  getInteractionCommandPath
};
