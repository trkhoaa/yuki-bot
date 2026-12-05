const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");
const {
  getWelcomeConfig,
  setWelcomeConfig,
  deleteWelcomeConfig
} = require("../../utils/welcomeStore");
const { buildWelcomePayload } = require("../../utils/welcomeMessage");

function hexToColor(value) {
  if (!value) return null;
  const normalized = value.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  return Number.parseInt(normalized, 16);
}

module.exports = {
  visibility: "private",
  ownerOnly: true,
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("welcome")
    .setDescription("Cấu hình hệ thống chào mừng thành viên mới.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("set")
        .setDescription("Thiết lập kênh và nội dung chào mừng.")
        .addChannelOption((option) =>
          option
            .setName("channel")
            .setDescription("Kênh văn bản nhận lời chào.")
            .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("message")
            .setDescription("Nội dung embed. Dùng {user}, {username}, {server}, {memberCount}.")
            .setMaxLength(1000)
            .setRequired(false)
        )
        .addStringOption((option) =>
          option
            .setName("title")
            .setDescription("Tiêu đề embed chào mừng.")
            .setMaxLength(256)
            .setRequired(false)
        )
        .addStringOption((option) =>
          option
            .setName("color")
            .setDescription("Màu embed dạng HEX, ví dụ #829A86.")
            .setMaxLength(7)
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("test").setDescription("Gửi thử lời chào vào kênh đã cấu hình.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("status").setDescription("Xem cấu hình chào mừng hiện tại.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("disable").setDescription("Tắt và xóa cấu hình chào mừng.")
    ),
  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild || guild.id !== process.env.GUILD_ID) {
      await interaction.reply({
        content: "Lệnh này chỉ dùng trong server đã cấu hình cho Yuki.",
        ephemeral: true
      });
      return;
    }

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "set") {
      const channel = interaction.options.getChannel("channel", true);
      const message = interaction.options.getString("message");
      const title = interaction.options.getString("title");
      const colorInput = interaction.options.getString("color");
      const existing = getWelcomeConfig(guild.id);
      const color = colorInput ? hexToColor(colorInput) : (existing?.color ?? 0x829A86);

      if (color === null) {
        await interaction.reply({
          content: "Màu không hợp lệ. Hãy nhập mã HEX gồm 6 ký tự, ví dụ #829A86.",
          ephemeral: true
        });
        return;
      }

      const botMember = await guild.members.fetchMe();
      const channelPermissions = channel.permissionsFor(botMember);
      const requiredPermissions = [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.EmbedLinks
      ];
      if (!channelPermissions || !channelPermissions.has(requiredPermissions)) {
        await interaction.reply({
          content: "Yuki cần quyền View Channel, Send Messages và Embed Links trong kênh đã chọn.",
          ephemeral: true
        });
        return;
      }

      setWelcomeConfig(guild.id, {
        enabled: true,
        channelId: channel.id,
        message: message || existing?.message || "Chào mừng {user} đến với **{server}**!",
        title: title || existing?.title || "Chào mừng thành viên mới!",
        color
      });
      await interaction.reply({
        content: "Đã lưu cấu hình chào mừng tại kênh " + channel.toString() + ".",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "status") {
      const config = getWelcomeConfig(guild.id);
      if (!config || config.enabled !== true) {
        await interaction.reply({
          content: "Hệ thống chào mừng hiện đang tắt. Dùng lệnh /welcome set để thiết lập.",
          ephemeral: true
        });
        return;
      }

      const channel = await guild.channels.fetch(config.channelId).catch(() => null);
      const embed = new EmbedBuilder()
        .setColor(config.color || 0x829A86)
        .setTitle("Yuki | Welcome Settings")
        .addFields(
          { name: "Trạng thái", value: "Đang bật", inline: true },
          { name: "Kênh", value: channel ? channel.toString() : "Không tìm thấy kênh", inline: true },
          { name: "Tiêu đề", value: config.title || "Chưa đặt", inline: false },
          { name: "Nội dung", value: (config.message || "Chưa đặt").slice(0, 1000), inline: false }
        );
      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (subcommand === "test") {
      const config = getWelcomeConfig(guild.id);
      if (!config || config.enabled !== true) {
        await interaction.reply({
          content: "Chưa có cấu hình chào mừng. Dùng lệnh /welcome set trước nhé.",
          ephemeral: true
        });
        return;
      }

      const channel = await guild.channels.fetch(config.channelId).catch(() => null);
      if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
        await interaction.reply({
          content: "Không tìm thấy kênh chào mừng. Hãy cấu hình lại bằng lệnh /welcome set.",
          ephemeral: true
        });
        return;
      }

      const member = await guild.members.fetch(interaction.user.id);
      await channel.send(buildWelcomePayload(member, config));
      await interaction.reply({
        content: "Đã gửi lời chào thử tại " + channel.toString() + ".",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "disable") {
      const removed = deleteWelcomeConfig(guild.id);
      await interaction.reply({
        content: removed ? "Đã tắt hệ thống chào mừng." : "Hệ thống chào mừng vốn đang tắt.",
        ephemeral: true
      });
    }
  }
};
