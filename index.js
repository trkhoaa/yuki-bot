require("dotenv").config();
const { Client, GatewayIntentBits, Collection } = require("discord.js");
const { loadCommands } = require("./src/handlers/loadCommands");
const { registerEvents } = require("./src/handlers/registerEvents");

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("Missing DISCORD_TOKEN environment variable.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});
client.commands = new Collection();

loadCommands(client);
registerEvents(client);

client.login(token).catch((error) => {
  console.error("Failed to log in to Discord:", error);
  process.exit(1);
});
