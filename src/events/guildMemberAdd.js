const { Events } = require("discord.js");
const { getGreetingConfig } = require("../utils/greetingStore");
const { buildGreetingPayload } = require("../utils/embedRenderer");

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    try {
      const config = getGreetingConfig(member.guild.id, "greet");
      if (!config?.channelId || !config.message) return;

      const payload = buildGreetingPayload(member.guild, member, config, "greet");
      const channel = await member.guild.channels.fetch(config.channelId).catch(() => null);

      if (channel && channel.isTextBased() && typeof channel.send === "function") {
        await channel.send(payload);
      } else {
        console.error("[Greet] The configured channel is missing or unavailable.");
      }

      if (config.dm === true) {
        await member.send(payload).catch((error) => {
          console.warn("[Greet] Could not DM the new member:", error.message);
        });
      }

      console.log("[Greet] Processed welcome for " + member.user.tag + " in " + member.guild.name + ".");
    } catch (error) {
      console.error("[Greet] Failed to process member join:", error);
    }
  }
};
