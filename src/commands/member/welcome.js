const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");
const {
  getWelcomeConfig,
  setWelcomeConfig,
  deleteWelcomeConfig,
  getGoodbyeConfig,
  setGoodbyeConfig,
  deleteGoodbyeConfig
} = require("../../utils/welcomeStore");
const {
  buildWelcomePayload,
  buildGoodbyePayload
} = require("../../utils/welcomeMessage");

function hexToColor(value) {
  if (!value) return null;
  const normalized = value.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  return Number.parseInt(normalized, 16);
}

function addChannelOptions(subcommand, description) {
  return subcommand
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription(description)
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
      option.setName("title").setDescription("Tiêu đề embed.").setMaxLength(256).setRequired(false)
    )
    .addStringOption((option) =>
      option.setName("color").setDescription("Màu HEX, ví dụ #829A86.").setMaxLength(7).setRequired(false)
    );
}

async function hasChannelPermissions(guild, channel) {
  const botMember = await guild.members.fetchMe();
  const permissions = channel.permissionsFor(botMember);
  return Boolean(permissions && permissions.has([
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks
  ]));
}

module.exports = {
  visibility: "private",
  ownerOnly: true,
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("welcome")
    .setDescription("Cấu hình lời chào và lời tạm biệt thành viên.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((subcommand) =>
      addChannelOptions(subcommand
        .setName("set")
        .setDescription("Thiết lập lời chào khi thành viên tham gia."), "Kênh nhận lời chào.")
    )
    .addSubcommand((subcommand) =>
      addChannelOptions(subcommand
        .setName("leave-set")
        .setDescription("Thiết lập lời tạm biệt khi thành viên rời server."), "Kênh nhận lời tạm biệt.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("status").setDescription("Xem cấu hình lời chào.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("leave-status").setDescription("Xem cấu hình lời tạm biệt.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("test").setDescription("Gửi thử lời chào vào kênh đã cấu hình.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("leave-test").setDescription("Gửi thử lời tạm biệt vào kênh đã cấu hình.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("disable").setDescription("Tắt hệ thống lời chào.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("leave-disable").setDescription("Tắt hệ thống lời tạm biệt.")
    ),
  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild || guild.id !== process.env.GUILD_ID) {
      await interaction.reply({
        content: "Lệnh này chỉ dùng trong server chính đã cấu hình cho Yuki.",
        ephemeral: true
      });
      return;
    }

    const subcommand = interaction.options.getSubcommand();
    const isGoodbye = subcommand.startsWith("leave-");
    const configGetter = isGoodbye ? getGoodbyeConfig : getWelcomeConfig;
    const configSetter = isGoodbye ? setGoodbyeConfig : setWelcomeConfig;
    const configDeleter = isGoodbye ? deleteGoodbyeConfig : deleteWelcomeConfig;
    const buildPayload = isGoodbye ? buildGoodbyePayload : buildWelcomePayload;
    const systemName = isGoodbye ? "lời tạm biệt" : "lời chào";

    if (subcommand === "set" || subcommand === "leave-set") {
      const channel = interaction.options.getChannel("channel", true);
      const message = interaction.options.getString("message");
      const title = interaction.options.getString("title");
      const colorInput = interaction.options.getString("color");
      const existing = configGetter(guild.id);
      const color = colorInput ? hexToColor(colorInput) : (existing?.color ?? 0x829A86);

      if (color === null) {
        await interaction.reply({
          content: "Màu không hợp lệ. Hãy nhập mã HEX gồm 6 ký tự, ví dụ #829A86.",
          ephemeral: true
        });
        return;
      }

      const canSend = await hasChannelPermissions(guild, channel).catch(() => false);
      if (!canSend) {
        await interaction.reply({
          content: "Yuki cần quyền View Channel, Send Messages và Embed Links trong kênh đã chọn.",
          ephemeral: true
        });
        return;
      }

      const defaultMessage = isGoodbye
        ? "**{username}** đã rời khỏi **{server}**."
        : "Chào mừng {user} đến với **{server}**!";
      const defaultTitle = isGoodbye ? "Tạm biệt, {username}" : "Chào mừng thành viên mới!";

      configSetter(guild.id, {
        enabled: true,
        channelId: channel.id,
        message: message || existing?.message || defaultMessage,
        title: title || existing?.title || defaultTitle,
        color
      });

      await interaction.reply({
        content: "Đã lưu cấu hình " + systemName + " tại " + channel.toString() + ".",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "status" || subcommand === "leave-status") {
      const config = configGetter(guild.id);
      if (!config || config.enabled !== true) {
        await interaction.reply({
          content: "Hệ thống " + systemName + " hiện đang tắt.",
          ephemeral: true
        });
        return;
      }

      const channel = await guild.channels.fetch(config.channelId).catch(() => null);
      const embed = new EmbedBuilder()
        .setColor(config.color || 0x829A86)
        .setTitle("Yuki | Cấu hình " + systemName)
        .addFields(
          { name: "Trạng thái", value: "Đang bật", inline: true },
          { name: "Kênh", value: channel ? channel.toString() : "Không tìm thấy kênh", inline: true },
          { name: "Tiêu đề", value: config.title || "Chưa đặt", inline: false },
          { name: "Nội dung", value: (config.message || "Chưa đặt").slice(0, 1000), inline: false }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (subcommand === "test" || subcommand === "leave-test") {
      const config = configGetter(guild.id);
      if (!config || config.enabled !== true) {
        await interaction.reply({
          content: "Chưa có cấu hình " + systemName + ". Hãy thiết lập trước bằng /welcome.",
          ephemeral: true
        });
        return;
      }

      const channel = await guild.channels.fetch(config.channelId).catch(() => null);
      if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
        await interaction.reply({
          content: "Không tìm thấy kênh " + systemName + ". Hãy cấu hình lại bằng /welcome.",
          ephemeral: true
        });
        return;
      }

      const member = await guild.members.fetch(interaction.user.id);
      await channel.send(buildPayload(member, config));
      await interaction.reply({
        content: "Đã gửi thử " + systemName + " tại " + channel.toString() + ".",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "disable" || subcommand === "leave-disable") {
      const removed = configDeleter(guild.id);
      await interaction.reply({
        content: removed
          ? "Đã tắt hệ thống " + systemName + "."
          : "Hệ thống " + systemName + " vốn đang tắt.",
        ephemeral: true
      });
    }
  }
};
