const { Events } = require("discord.js");
const { getGreetingConfig } = require("../utils/greetingStore");
const { buildGreetingPayload } = require("../utils/embedRenderer");

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member) {
    try {
      const config = getGreetingConfig(member.guild.id, "leave");
      if (!config?.channelId || !config.message) return;

      const payload = buildGreetingPayload(member.guild, member, config, "leave");
      const channel = await member.guild.channels.fetch(config.channelId).catch(() => null);

      if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
        console.error("[Leave] The configured channel is missing or unavailable.");
        return;
      }

      await channel.send(payload);
      console.log("[Leave] Processed farewell for " + member.user.tag + " in " + member.guild.name + ".");
    } catch (error) {
      console.error("[Leave] Failed to process member leave:", error);
    }
  }
};
