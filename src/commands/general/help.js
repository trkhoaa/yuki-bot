const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  visibility: "public",
  dmEnabled: true,
  userInstallEnabled: true,
  privateChannelEnabled: true,
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Xem danh sách lệnh công khai của Yuki."),
  async execute(interaction, client) {
    const commands = [...client.commands.values()]
      .filter((command) => command.visibility === "public")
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
      .setTitle("Yuki | Lệnh công khai")
      .setDescription(lines.join("\n").slice(0, 4000) || "Hiện chưa có lệnh công khai nào.")
      .setFooter({
        text: commands.length + " lệnh công khai • Lệnh quản trị và thông tin riêng tư không hiển thị tại đây."
      });
    await interaction.reply({ embeds: [embed] });
  }
};
