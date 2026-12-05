const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  ownerOnly: true,
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Xem danh sách lệnh của Yuki."),
  async execute(interaction, client) {
    const commands = [...client.commands.values()]
      .map((command) => ({
        name: command.data.name,
        description: command.data.description || "Chưa có mô tả."
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const lines = commands.map((command) =>
      "**/" + command.name + "** — " + command.description
    );

    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Yuki | Trợ giúp")
      .setDescription(lines.join("\n").slice(0, 4000) || "Chưa có lệnh nào.")
      .setFooter({ text: commands.length + " lệnh • Chỉ chủ sở hữu có thể sử dụng Yuki." });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
