const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  ownerOnly: true,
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
        value: names.map((name) => "/" + name).join(" • ").slice(0, 1024) || "Chưa có lệnh nào."
      })
      .setFooter({ text: "Yuki Bot" });
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
