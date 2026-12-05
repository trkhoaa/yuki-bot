const { Events } = require("discord.js");
const { getWelcomeConfig } = require("../utils/welcomeStore");
const { buildWelcomePayload } = require("../utils/welcomeMessage");

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const configuredGuildId = process.env.GUILD_ID;
    if (!configuredGuildId || member.guild.id !== configuredGuildId) return;

    try {
      const config = getWelcomeConfig(member.guild.id);
      if (!config || config.enabled !== true || !config.channelId) return;

      const channel = await member.guild.channels.fetch(config.channelId).catch(() => null);
      if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
        console.error("[Welcome] Configured welcome channel is missing or is not a text channel.");
        return;
      }

      await channel.send(buildWelcomePayload(member, config));
      console.log("[Welcome] Sent welcome message for " + member.user.tag + ".");
    } catch (error) {
      console.error("[Welcome] Failed to send welcome message:", error);
    }
  }
};
