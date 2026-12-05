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
      .setThumbnail(user.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: "Tên hiển thị", value: user.globalName || user.username, inline: true },
        { name: "Username", value: "@" + user.username, inline: true },
        { name: "User ID", value: user.id, inline: false },
        { name: "Ngày tạo tài khoản Discord", value: "<t:" + Math.floor(user.createdTimestamp / 1000) + ":F>", inline: false }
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

      const roleText = roles.length
        ? roles.join(", ").slice(0, 1000) + (roles.join(", ").length > 1000 ? "…" : "")
        : "Không có role riêng";

      embed.addFields({
        name: "Roles (" + roles.length + ")",
        value: roleText,
        inline: false
      });
    } else {
      embed.addFields({
        name: "Trạng thái trong server",
        value: "Không tìm thấy thành viên này trong server.",
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
