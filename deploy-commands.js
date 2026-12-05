require("dotenv").config();

const { REST, Routes, ApplicationIntegrationType, InteractionContextType } = require("discord.js");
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
  if (!command.data || typeof command.data.toJSON !== "function" || typeof command.execute !== "function") {
    throw new Error("Invalid command definition: " + filePath);
  }
  const payload = command.data.toJSON();
  const visibility = command.visibility || "private";
  if (!["public", "private"].includes(visibility)) {
    throw new Error("Invalid visibility for command: " + payload.name);
  }
  payload.integration_types = [ApplicationIntegrationType.GuildInstall];
  payload.contexts = command.dmEnabled
    ? [InteractionContextType.Guild, InteractionContextType.BotDM]
    : [InteractionContextType.Guild];
  if (visibility === "private") payload.default_member_permissions = "0";
  else delete payload.default_member_permissions;
  return payload;
});

const names = commands.map((command) => command.name);
if (new Set(names).size !== names.length) throw new Error("Duplicate slash command names found.");

const rest = new REST({ version: "10" }).setToken(token);
(async () => {
  try {
    console.log("[Deploy] Registering " + commands.length + " global command(s)...");
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log("[Deploy] Global commands registered successfully.");
    try {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: [] });
      console.log("[Deploy] Old guild-scoped commands removed successfully.");
    } catch (error) {
      console.warn("[Deploy] Global registration succeeded, but old guild commands could not be cleared:", error);
    }
  } catch (error) {
    console.error("[Deploy] Failed to register global commands:", error);
    process.exitCode = 1;
  }
})();
