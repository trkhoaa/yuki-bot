const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("Xem ảnh đại diện của bạn hoặc một thành viên.")
    .addUserOption((option) =>
      option.setName("user")
        .setDescription("Thành viên muốn xem ảnh đại diện.")
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const url = user.displayAvatarURL({ size: 1024 });
    await interaction.reply("Ảnh đại diện của " + user.username + ": " + url);
  }
};
