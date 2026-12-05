const { Events } = require("discord.js");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log("Yuki is online as " + client.user.tag + ".");
    console.log("Connected to " + client.guilds.cache.size + " server(s).");
  }
};
