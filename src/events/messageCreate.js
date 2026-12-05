const { Events } = require("discord.js");

module.exports = {
  name: Events.MessageCreate,
  execute(message, client) {
    // Only count real messages sent in a server; ignore system and bot messages.
    if (!message.guild || message.system || message.author?.bot) return;

    if (!client.messageCountsSinceStartup) {
      client.messageCountsSinceStartup = new Map();
    }

    const channelId = message.channelId;
    if (!channelId) return;

    const current = client.messageCountsSinceStartup.get(channelId) || 0;
    client.messageCountsSinceStartup.set(channelId, current + 1);
  }
};
