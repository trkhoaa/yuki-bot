const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require("discord.js");
const { YUKI_EMBED_COLOR } = require("../../utils/theme");

module.exports = {
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Xem thông tin server và thống kê kênh."),
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const guild = interaction.guild || await client.guilds.fetch(process.env.GUILD_ID);
    await guild.fetch();
    await guild.channels.fetch().catch(() => null);

    const iconUrl = guild.iconURL({ size: 512 });
    const bannerUrl = guild.bannerURL({ size: 1024 });
    const textChannelTypes = new Set([
      ChannelType.GuildText,
      ChannelType.GuildAnnouncement,
      ChannelType.GuildForum,
      ChannelType.PublicThread,
      ChannelType.PrivateThread,
      ChannelType.AnnouncementThread
    ]);
    const channels = [...guild.channels.cache.values()]
      .filter((channel) => textChannelTypes.has(channel.type))
      .sort((a, b) => a.rawPosition - b.rawPosition);
    const countLines = channels.map((channel) => {
      const count = client.messageCountsSinceStartup?.get(channel.id) || 0;
      return channel.toString() + " — **" + count.toLocaleString("vi-VN") + "**";
    });

    let channelList = countLines.join("\n") || "Không tìm thấy kênh văn bản.";
    if (channelList.length > 1024) {
      channelList = channelList.slice(0, 989).trimEnd() + "\n… Danh sách đã được rút gọn.";
    }

    const embed = new EmbedBuilder()
      .setColor(YUKI_EMBED_COLOR)
      .setTitle("Thông tin Server")
      .setDescription("**" + guild.name + "**")
      .addFields(
        { name: "Ngày tạo server", value: "<t:" + Math.floor(guild.createdTimestamp / 1000) + ":F>", inline: false },
        { name: "Thành viên", value: guild.memberCount.toLocaleString("vi-VN"), inline: true },
        { name: "Số kênh văn bản", value: String(channels.length), inline: true },
        { name: "Tin nhắn thành viên từ lần Yuki khởi động", value: channelList, inline: false }
      );
    if (iconUrl) embed.setThumbnail(iconUrl);
    if (bannerUrl) embed.setImage(bannerUrl);
    embed.setFooter({
      text: "Chỉ đếm tin nhắn thành viên từ lần khởi động hiện tại; Discord API không cung cấp tổng tin nhắn lịch sử từng kênh."
    });
    await interaction.editReply({ embeds: [embed] });
  }
};
