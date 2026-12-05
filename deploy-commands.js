require("dotenv").config();

const {
  REST,
  Routes,
  InteractionContextType,
  ApplicationIntegrationType
} = require("discord.js");
const path = require("node:path");
const { getJavaScriptFiles } = require("./src/handlers/loadCommands");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId || !guildId) {
  console.error("[Deploy] DISCORD_TOKEN, CLIENT_ID and GUILD_ID are required.");
  process.exit(1);
}

const commandsPath = path.join(__dirname, "src", "commands");
const commandFiles = getJavaScriptFiles(commandsPath);
const commands = commandFiles.map((filePath) => {
  const command = require(filePath);
  if (!command.data || typeof command.data.toJSON !== "function") {
    throw new Error("Invalid command definition: " + filePath);
  }

  const payload = command.data.toJSON();
  payload.integration_types = [ApplicationIntegrationType.GuildInstall];
  payload.contexts = [
    InteractionContextType.Guild,
    InteractionContextType.BotDM
  ];
  return payload;
});

const commandNames = commands.map((command) => command.name);
if (new Set(commandNames).size !== commandNames.length) {
  throw new Error("Duplicate slash command names found.");
}

const rest = new REST({ version: "10" }).setToken(token);

(async () => {
  try {
    console.log("[Deploy] Registering " + commands.length + " global command(s)...");
    await rest.put(
      Routes.applicationCommands(clientId),
      { body: commands }
    );
    console.log("[Deploy] Global commands registered for Guild and Bot DM contexts.");

    console.log("[Deploy] Removing old guild-scoped command copies...");
    await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: [] }
    );
    console.log("[Deploy] Old guild-scoped commands removed successfully.");
  } catch (error) {
    console.error("[Deploy] Failed to register commands:", error);
    process.exitCode = 1;
  }
})();
