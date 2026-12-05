require("dotenv").config();

const {
  REST,
  Routes,
  ApplicationIntegrationType,
  InteractionContextType
} = require("discord.js");
const path = require("node:path");
const { getJavaScriptFiles } = require("./src/handlers/loadCommands");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;
const enableUserInstall = process.env.YUKI_ENABLE_USER_INSTALL === "true";

if (!token || !clientId || !guildId) {
  console.error("[Deploy] DISCORD_TOKEN, CLIENT_ID and GUILD_ID are required.");
  process.exit(1);
}

const commandsPath = path.join(__dirname, "src", "commands");
const commandFiles = getJavaScriptFiles(commandsPath);
const globalCommands = [];
const privateGuildCommands = [];
const allNames = new Set();

for (const filePath of commandFiles) {
  const command = require(filePath);

  if (!command.data || typeof command.data.toJSON !== "function" || typeof command.execute !== "function") {
    throw new Error("Invalid command definition: " + filePath);
  }

  const payload = command.data.toJSON();
  const visibility = command.visibility;

  if (!["public", "private"].includes(visibility)) {
    throw new Error("Command must explicitly declare public or private visibility: " + payload.name);
  }

  if (allNames.has(payload.name)) {
    throw new Error("Duplicate command name found in command files: " + payload.name);
  }
  allNames.add(payload.name);

  if (visibility === "public") {
    const integrations = [ApplicationIntegrationType.GuildInstall];
    if (enableUserInstall && command.userInstallEnabled === true) {
      integrations.push(ApplicationIntegrationType.UserInstall);
    }

    const contexts = [InteractionContextType.Guild];
    if (command.dmEnabled === true) {
      contexts.push(InteractionContextType.BotDM);
    }
    if (
      enableUserInstall
      && command.userInstallEnabled === true
      && command.privateChannelEnabled === true
    ) {
      contexts.push(InteractionContextType.PrivateChannel);
    }

    payload.integration_types = integrations;
    payload.contexts = contexts;
    delete payload.default_member_permissions;
    globalCommands.push(payload);
    continue;
  }

  // Private commands exist only in the configured server.
  // Permission 0 hides them from ordinary members; OWNER_ID is enforced at runtime.
  payload.default_member_permissions = "0";
  delete payload.integration_types;
  delete payload.contexts;
  privateGuildCommands.push(payload);
}

const rest = new REST({ version: "10" }).setToken(token);

(async () => {
  try {
    console.log(
      "[Deploy] Registering " + globalCommands.length + " public global command(s)..."
    );
    await rest.put(Routes.applicationCommands(clientId), { body: globalCommands });
    console.log("[Deploy] Public global commands registered; stale private global commands removed.");

    console.log(
      "[Deploy] Registering " + privateGuildCommands.length + " private command(s) in primary guild..."
    );
    await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: privateGuildCommands }
    );
    console.log("[Deploy] Private guild commands registered; stale public guild duplicates removed.");

    console.log(
      "[Deploy] Complete. User Install " + (enableUserInstall ? "enabled in code." : "is disabled in code.")
    );
  } catch (error) {
    console.error("[Deploy] Failed to register commands:", error);
    process.exitCode = 1;
  }
})();
