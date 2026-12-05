const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  visibility: "public",
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("membercount")
    .setDescription("Xem tổng số thành viên trong server hiện tại."),
  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild) {
      await interaction.reply({
        content: "Lệnh này chỉ dùng trong server Discord.",
        ephemeral: true
      });
      return;
    }

    await guild.fetch();
    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Thành viên | " + guild.name)
      .setDescription("Server hiện có **" + guild.memberCount.toLocaleString("vi-VN") + "** thành viên.")
      .setFooter({ text: "Dữ liệu thành viên do Discord cung cấp." });

    const iconUrl = guild.iconURL({ size: 512 });
    if (iconUrl) embed.setThumbnail(iconUrl);

    await interaction.reply({ embeds: [embed] });
  }
};
