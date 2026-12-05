const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  ownerOnly: true,
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Xem thông tin một thành viên trong server.")
    .addUserOption((option) =>
      option.setName("user")
        .setDescription("Thành viên muốn xem thông tin.")
        .setRequired(false)
    ),
  async execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Thông tin thành viên")
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "Tên", value: user.globalName || user.username, inline: true },
        { name: "Username", value: "@" + user.username, inline: true },
        { name: "Ngày tham gia Discord", value: "<t:" + Math.floor(user.createdTimestamp / 1000) + ":F>", inline: false }
      );

    if (member) {
      embed.addFields({
        name: "Ngày tham gia server",
        value: member.joinedTimestamp
          ? "<t:" + Math.floor(member.joinedTimestamp / 1000) + ":F>"
          : "Không có dữ liệu",
        inline: false
      });

      const roles = member.roles.cache
        .filter((role) => role.id !== interaction.guild.id)
        .sort((a, b) => b.position - a.position)
        .map((role) => role.toString());

      embed.addFields({
        name: "Role",
        value: roles.length ? roles.join(", ").slice(0, 1024) : "Không có role",
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
