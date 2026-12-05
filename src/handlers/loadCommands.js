const fs = require("node:fs");
const path = require("node:path");

function loadCommands(client) {
  const commandsPath = path.join(__dirname, "..", "commands");
  const files = fs.readdirSync(commandsPath).filter((file) => file.endsWith(".js"));

  for (const file of files) {
    const command = require(path.join(commandsPath, file));
    if (!command.data || typeof command.execute !== "function") {
      console.warn("Skipped invalid command file: " + file);
      continue;
    }
    client.commands.set(command.data.name, command);
  }
  console.log("Loaded " + client.commands.size + " command(s).");
}

module.exports = { loadCommands };
