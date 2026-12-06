require("dotenv").config();

const { Client, GatewayIntentBits, Collection } = require("discord.js");
const { loadCommands } = require("./src/handlers/loadCommands");
const { loadComponents } = require("./src/handlers/loadComponents");
const { registerEvents } = require("./src/handlers/registerEvents");
const { createCommandPolicy } = require("./src/utils/commandPolicy");

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("[Startup] Missing DISCORD_TOKEN environment variable.");
  process.exit(1);
}

if (!process.env.OWNER_ID || !process.env.GUILD_ID) {
  console.warn("[Startup] Set OWNER_ID and GUILD_ID before using Yuki commands.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages
  ]
});

client.commands = new Collection();
client.messageCountsSinceStartup = new Map();

try {
  loadCommands(client);
  client.commandPolicy = createCommandPolicy(client.commands);
  loadComponents(client);
  registerEvents(client);
} catch (error) {
  console.error("[Startup] Failed to prepare Yuki:", error);
  process.exit(1);
}

process.on("unhandledRejection", (error) => {
  console.error("[Process] Unhandled promise rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("[Process] Uncaught exception:", error);
  process.exit(1);
});

client.login(token).catch((error) => {
  console.error("[Startup] Failed to log in to Discord:", error);
  process.exit(1);
});
