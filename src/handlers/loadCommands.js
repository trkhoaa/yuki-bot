const fs = require("node:fs");
const path = require("node:path");

function getJavaScriptFiles(directory) {
  if (!fs.existsSync(directory)) return [];

  return fs.readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return getJavaScriptFiles(fullPath);
      return entry.isFile() && entry.name.endsWith(".js") ? [fullPath] : [];
    });
}

function loadCommands(client) {
  const commandsPath = path.join(__dirname, "..", "commands");
  const files = getJavaScriptFiles(commandsPath);
  const loadedNames = new Set();

  for (const filePath of files) {
    try {
      const command = require(filePath);
      if (!command.data || typeof command.data.toJSON !== "function" || typeof command.execute !== "function") {
        console.warn("[Commands] Skipped invalid file: " + path.relative(commandsPath, filePath));
        continue;
      }

      const commandName = command.data.name;
      if (loadedNames.has(commandName)) {
        throw new Error("Duplicate command name: " + commandName);
      }

      loadedNames.add(commandName);
      client.commands.set(commandName, command);
    } catch (error) {
      console.error("[Commands] Failed to load " + filePath + ":", error);
      throw error;
    }
  }

  console.log("[Commands] Loaded " + client.commands.size + " command(s).");
  return files.length;
}

module.exports = { loadCommands, getJavaScriptFiles };
