const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Kiểm tra độ trễ của Yuki."),
  async execute(interaction, client) {
    const latency = Math.round(client.ws.ping);
    await interaction.reply("Pong! Độ trễ Gateway: " + latency + " ms.");
  }
};
