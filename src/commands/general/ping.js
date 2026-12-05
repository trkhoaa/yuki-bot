const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  visibility: "public",
  dmEnabled: true,
  userInstallEnabled: true,
  privateChannelEnabled: true,
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Kiểm tra độ trễ kết nối của Yuki."),
  async execute(interaction, client) {
    const startedAt = Date.now();
    await interaction.deferReply();
    const apiLatency = Date.now() - startedAt;
    const gatewayLatency = Math.round(client.ws.ping);
    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Yuki | Pong!")
      .addFields(
        { name: "WebSocket Ping", value: gatewayLatency >= 0 ? gatewayLatency + " ms" : "Chưa có dữ liệu", inline: true },
        { name: "API Response", value: apiLatency + " ms", inline: true }
      )
      .setFooter({ text: "Số liệu được đo tại thời điểm thực hiện lệnh." });
    await interaction.editReply({ embeds: [embed] });
  }
};
