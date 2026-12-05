const { Events, MessageType } = require("discord.js");

module.exports = {
  name: Events.MessageCreate,
  execute(message, client) {
    if (!message.guild || message.system) return;

    if (!client.messageCountsSinceStartup) {
      client.messageCountsSinceStartup = new Map();
    }

    const current = client.messageCountsSinceStartup.get(message.channelId) || 0;
    client.messageCountsSinceStartup.set(message.channelId, current + 1);
  }
};
