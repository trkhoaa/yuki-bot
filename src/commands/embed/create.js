const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits
} = require("discord.js");
const { createEmbed } = require("../../utils/embedStore");
const { buildEmbed } = require("../../utils/embedRenderer");

function canManageGuild(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    || interaction.user.id === process.env.OWNER_ID;
}

function buildEditorRow(guildId, userId, name) {
  const makeButton = (action, label, style) => new ButtonBuilder()
    .setCustomId("embed:" + action + ":" + guildId + ":" + userId + ":" + name)
    .setLabel(label)
    .setStyle(style);

  return new ActionRowBuilder().addComponents(
    makeButton("basic", "Sửa thông tin cơ bản", ButtonStyle.Primary),
    makeButton("author", "Sửa tác giả", ButtonStyle.Secondary),
    makeButton("footer", "Sửa chân trang", ButtonStyle.Secondary),
    makeButton("images", "Sửa hình ảnh", ButtonStyle.Secondary)
  );
}

module.exports = {
  visibility: "public",
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("create")
    .setDescription("Tạo nội dung mới cho Yuki.")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("embed")
        .setDescription("Tạo một Embed Template có thể tái sử dụng.")
        .addStringOption((option) =>
          option
            .setName("name")
            .setDescription("Tên dùng trong cú pháp {embed:name}, ví dụ wlc.")
            .setMinLength(1)
            .setMaxLength(20)
            .setRequired(true)
        )
    ),
  async execute(interaction) {
    if (!interaction.inGuild()) {
      await interaction.reply({ content: "Lệnh này chỉ dùng trong server.", ephemeral: true });
      return;
    }
    if (!canManageGuild(interaction)) {
      await interaction.reply({
        content: "Bạn cần quyền Manage Server để tạo Embed Template.",
        ephemeral: true
      });
      return;
    }

    const rawName = interaction.options.getString("name", true);
    const result = createEmbed(interaction.guildId, rawName, interaction.user.id);

    if (!result.ok) {
      const messages = {
        "invalid-name": "Tên embed chỉ dùng chữ không dấu, số, gạch ngang hoặc gạch dưới; độ dài 1–20 ký tự.",
        "already-exists": "Tên embed " + result.name + " đã tồn tại. Hãy chọn tên khác hoặc dùng /embed list.",
        "limit-reached": "Server đã đạt giới hạn " + result.limit + " Embed Template."
      };
      await interaction.reply({ content: messages[result.reason] || "Không thể tạo Embed.", ephemeral: true });
      return;
    }

    const template = result.template;
    const preview = buildEmbed(template, interaction.guild, null, "greet");
    preview.setTitle("Embed mới: " + template.name);
    preview.setDescription("Chưa có nội dung. Hãy dùng các nút bên dưới để thiết kế Embed này.");

    const confirmation = [
      "Đã tạo embed với tên " + template.name + ".",
      "• Bạn có thể tham chiếu embed bằng {embed:" + template.name + "} trong nội dung lời chào hoặc lời tạm biệt.",
      "• Ví dụ: /set greet msg với nội dung Chào mừng {user}! {embed:" + template.name + "}.",
      "• Sau khi cấu hình xong, dùng /set greet channel để chọn kênh gửi."
    ].join("\n");

    await interaction.reply({
      content: confirmation,
      embeds: [preview],
      components: [buildEditorRow(interaction.guildId, interaction.user.id, template.name)]
    });
  }
};
