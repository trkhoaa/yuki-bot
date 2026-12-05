const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Xem thông tin cơ bản của một thành viên.")
    .addUserOption((option) =>
      option.setName("user")
        .setDescription("Thành viên muốn xem thông tin.")
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const member = interaction.guild
      ? await interaction.guild.members.fetch(user.id).catch(() => null)
      : null;

    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Thông tin: " + user.username)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "Tên người dùng", value: user.tag, inline: true },
        { name: "User ID", value: user.id, inline: true },
        { name: "Tài khoản tạo lúc", value: "<t:" + Math.floor(user.createdTimestamp / 1000) + ":F>", inline: false }
      );

    if (member && member.joinedTimestamp) {
      embed.addFields({
        name: "Tham gia server lúc",
        value: "<t:" + Math.floor(member.joinedTimestamp / 1000) + ":F>",
        inline: false
      });
    }
    await interaction.reply({ embeds: [embed] });
  }
};
