const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { formatDuration } = require("../../utils/formatDuration");

module.exports = {
  visibility: "private",
  ownerOnly: true,
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("botinfo")
    .setDescription("Xem thông tin và trạng thái hoạt động của Yuki."),
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const guild = interaction.guild || await client.guilds.fetch(process.env.GUILD_ID);
    const botUser = await client.user.fetch();
    const member = await guild.members.fetch(client.user.id).catch(() => null);
    const roles = member
      ? member.roles.cache
          .filter((role) => role.id !== guild.id)
          .sort((a, b) => b.position - a.position)
          .map((role) => role.toString())
      : [];

    const embed = new EmbedBuilder()
      .setColor(0x829A86)
      .setTitle("Yuki | Thông tin Bot")
      .setThumbnail(botUser.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: "Tên", value: botUser.globalName || botUser.username, inline: true },
        { name: "Username", value: "@" + botUser.username, inline: true },
        { name: "ID", value: botUser.id, inline: false },
        { name: "Thời gian hoạt động", value: formatDuration(client.uptime || 0), inline: true },
        { name: "Ngày tạo tài khoản", value: "<t:" + Math.floor(botUser.createdTimestamp / 1000) + ":F>", inline: false },
        { name: "Role trong server", value: roles.length ? roles.join(", ").slice(0, 1024) : "Chưa có role riêng", inline: false }
      );
    const bannerUrl = botUser.bannerURL({ size: 1024 });
    if (bannerUrl) embed.setImage(bannerUrl);
    else embed.addFields({ name: "Banner", value: "Bot hiện chưa thiết lập banner.", inline: false });
    embed.setFooter({ text: "Uptime tính từ lần khởi động gần nhất của Yuki." });
    await interaction.editReply({ embeds: [embed] });
  }
};
