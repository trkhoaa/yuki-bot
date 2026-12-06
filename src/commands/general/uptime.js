const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { YUKI_EMBED_COLOR } = require("../../utils/theme");
const { formatDuration } = require("../../utils/formatDuration");

module.exports = {
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("uptime")
    .setDescription("Xem thời gian Yuki đã hoạt động kể từ lần khởi động gần nhất."),
  async execute(interaction, client) {
    const uptime = Math.max(0, client.uptime || 0);
    const startedAt = Date.now() - uptime;
    const embed = new EmbedBuilder()
      .setColor(YUKI_EMBED_COLOR)
      .setTitle("Yuki | Uptime")
      .addFields(
        { name: "Thời gian hoạt động", value: formatDuration(uptime), inline: false },
        { name: "Khởi động lúc", value: "<t:" + Math.floor(startedAt / 1000) + ":F>", inline: false }
      )
      .setFooter({ text: "Đây là uptime của tiến trình hiện tại, không phải thống kê lịch sử uptime." });
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
