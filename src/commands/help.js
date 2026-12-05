const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Xem danh sách lệnh của Yuki."),
  async execute(interaction, client) {
    const names = [...client.commands.keys()].sort();
    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Yuki | Trợ giúp")
      .setDescription("Danh sách lệnh hiện có:")
      .addFields({
        name: "Lệnh",
        value: names.map((name) => "/" + name).join(" • ") || "Chưa có lệnh nào."
      })
      .setFooter({ text: "Yuki Bot" });
    await interaction.reply({ embeds: [embed] });
  }
};
