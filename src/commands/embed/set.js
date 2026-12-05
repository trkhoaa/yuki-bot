const {
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");
const { getGreetingConfig, setGreetingConfig } = require("../../utils/greetingStore");
const { validateEmbedReferences } = require("../../utils/embedRenderer");

function canManageGuild(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    || interaction.user.id === process.env.OWNER_ID;
}

async function channelIsReady(guild, channel) {
  if (!channel || !channel.isTextBased() || typeof channel.send !== "function") return false;
  const botMember = await guild.members.fetchMe();
  const permissions = channel.permissionsFor(botMember);
  return Boolean(permissions && permissions.has([
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.EmbedLinks
  ]));
}

function addMessageSubcommand(group, kind) {
  const description = kind === "greet"
    ? "Nội dung gửi khi thành viên tham gia."
    : "Nội dung gửi khi thành viên rời server.";

  group.addSubcommand((command) => {
    command
      .setName("msg")
      .setDescription(description)
      .addStringOption((option) =>
        option
          .setName("message")
          .setDescription("Dùng {user_name}, {server_name}, {date}, {time}, {embed:name}.")
          .setMaxLength(2000)
          .setRequired(true)
      );

    if (kind === "greet") {
      command.addBooleanOption((option) =>
        option
          .setName("dm")
          .setDescription("Có gửi thêm tin nhắn riêng cho thành viên mới không?")
          .setRequired(false)
      );
    }

    return command;
  });

  return group;
}

function addChannelSubcommand(group, kind) {
  const description = kind === "greet"
    ? "Chọn kênh gửi lời chào."
    : "Chọn kênh gửi lời tạm biệt.";

  group.addSubcommand((command) =>
    command
      .setName("channel")
      .setDescription(description)
      .addChannelOption((option) =>
        option
          .setName("channel")
          .setDescription("Chọn kênh văn bản nhận tin nhắn.")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(true)
      )
  );

  return group;
}

function buildGreetingGroup(group, kind) {
  const description = kind === "greet" ? "Cấu hình lời chào." : "Cấu hình lời tạm biệt.";
  group.setName(kind).setDescription(description);
  addMessageSubcommand(group, kind);
  addChannelSubcommand(group, kind);
  return group;
}

module.exports = {
  visibility: "public",
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("set")
    .setDescription("Thiết lập nội dung và kênh Greet / Leave.")
    .addSubcommandGroup((group) => buildGreetingGroup(group, "greet"))
    .addSubcommandGroup((group) => buildGreetingGroup(group, "leave")),
  async execute(interaction) {
    if (!interaction.inGuild()) {
      await interaction.reply({ content: "Lệnh này chỉ sử dụng được trong server Discord.", ephemeral: true });
      return;
    }
    if (!canManageGuild(interaction)) {
      await interaction.reply({
        content: "Bạn cần quyền Quản lý máy chủ để thay đổi cấu hình Greet / Leave.",
        ephemeral: true
      });
      return;
    }

    const kind = interaction.options.getSubcommandGroup();
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "msg") {
      const message = interaction.options.getString("message", true);
      const hasDmMarker = /\{dm\}/i.test(message);

      if (kind === "leave" && hasDmMarker) {
        await interaction.reply({
          content: "DM chỉ áp dụng cho Greet vì thành viên đã rời server thì bot không thể bảo đảm gửi DM. Hãy bỏ {dm} khỏi nội dung Leave.",
          ephemeral: true
        });
        return;
      }

      const validation = validateEmbedReferences(interaction.guildId, message);
      if (!validation.ok) {
        if (validation.reason === "too-many") {
          await interaction.reply({
            content: "Một tin nhắn chỉ được gắn tối đa 10 embed. Nội dung chưa được lưu.",
            ephemeral: true
          });
          return;
        }
        await interaction.reply({
          content: "Không tìm thấy mẫu Embed " + validation.missing.join(", ")
            + ". Hãy dùng /embed list để kiểm tra tên. Cấu hình cũ được giữ nguyên.",
          ephemeral: true
        });
        return;
      }

      const patch = { message, updatedBy: interaction.user.id };
      if (kind === "greet") {
        const dmOption = interaction.options.getBoolean("dm");
        patch.dm = dmOption === null ? hasDmMarker : dmOption;
      }

      setGreetingConfig(interaction.guildId, kind, patch);
      const refs = validation.names.length
        ? "\nEmbed được liên kết: " + validation.names.join(", ") + "."
        : "";

      await interaction.reply({
        content: "Đã lưu nội dung " + (kind === "greet" ? "Greet" : "Leave") + " thành công."
          + (kind === "greet" && patch.dm ? "\nĐã bật gửi thêm DM cho thành viên mới." : "")
          + refs,
        ephemeral: true
      });
      return;
    }

    if (subcommand === "channel") {
      const channel = interaction.options.getChannel("channel", true);
      const ready = await channelIsReady(interaction.guild, channel).catch(() => false);

      if (!ready) {
        await interaction.reply({
          content: "Kênh không hợp lệ hoặc Yuki thiếu quyền View Channel, Send Messages hay Embed Links.",
          ephemeral: true
        });
        return;
      }

      setGreetingConfig(interaction.guildId, kind, {
        channelId: channel.id,
        updatedBy: interaction.user.id
      });
      const current = getGreetingConfig(interaction.guildId, kind);
      const hasMessage = Boolean(current?.message);

      await interaction.reply({
        content: "Đã đặt kênh " + (kind === "greet" ? "Greet" : "Leave") + " thành " + channel.toString() + "."
          + (hasMessage ? "" : "\nTiếp theo hãy dùng /set " + kind + " msg để nhập nội dung."),
        ephemeral: true
      });
    }
  }
};
