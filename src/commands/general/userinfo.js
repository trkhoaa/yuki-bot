const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { YUKI_EMBED_COLOR } = require("../../utils/theme");

module.exports = {
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Xem thông tin một người dùng và thành viên server.")
    .addUserOption((option) =>
      option.setName("user")
        .setDescription("Người dùng muốn xem thông tin.")
        .setRequired(false)
    ),
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const user = interaction.options.getUser("user") || interaction.user;
    const guild = interaction.guild || await client.guilds.fetch(process.env.GUILD_ID);
    const member = await guild.members.fetch(user.id).catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(YUKI_EMBED_COLOR)
      .setTitle("Thông tin người dùng")
      .setThumbnail(user.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: "Tên hiển thị", value: user.globalName || user.username, inline: true },
        { name: "Username", value: "@" + user.username, inline: true },
        { name: "User ID", value: user.id, inline: false },
        { name: "Ngày tạo tài khoản Discord", value: "<t:" + Math.floor(user.createdTimestamp / 1000) + ":F>", inline: false }
      );

    if (member) {
      const roles = member.roles.cache
        .filter((role) => role.id !== guild.id)
        .sort((a, b) => b.position - a.position)
        .map((role) => role.toString());
      embed.addFields(
        {
          name: "Ngày tham gia server",
          value: member.joinedTimestamp ? "<t:" + Math.floor(member.joinedTimestamp / 1000) + ":F>" : "Không có dữ liệu",
          inline: false
        },
        {
          name: "Roles (" + roles.length + ")",
          value: roles.length ? roles.join(", ").slice(0, 1000) : "Không có role riêng",
          inline: false
        }
      );
    } else {
      embed.addFields({
        name: "Trạng thái trong server",
        value: "Người dùng này không phải thành viên của server được cấu hình.",
        inline: false
      });
    }
    await interaction.editReply({ embeds: [embed] });
  }
};
