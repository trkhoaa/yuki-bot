const { Events } = require("discord.js");
const { getGoodbyeConfig } = require("../utils/welcomeStore");
const { buildGoodbyePayload } = require("../utils/welcomeMessage");

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member) {
    const configuredGuildId = process.env.GUILD_ID;
    if (!configuredGuildId || member.guild.id !== configuredGuildId) return;

    try {
      const config = getGoodbyeConfig(member.guild.id);
      if (!config || config.enabled !== true || !config.channelId) return;

      const channel = await member.guild.channels.fetch(config.channelId).catch(() => null);
      if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
        console.error("[Goodbye] Configured goodbye channel is missing or is not a text channel.");
        return;
      }

      await channel.send(buildGoodbyePayload(member, config));
      console.log("[Goodbye] Sent goodbye message for " + member.user.tag + ".");
    } catch (error) {
      console.error("[Goodbye] Failed to send goodbye message:", error);
    }
  }
};
