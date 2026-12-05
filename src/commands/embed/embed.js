const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { listEmbeds, deleteEmbed, normalizeEmbedName } = require("../../utils/embedStore");
const { getGreetingConfig } = require("../../utils/greetingStore");
const { extractEmbedNames } = require("../../utils/embedRenderer");

function canManageGuild(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    || interaction.user.id === process.env.OWNER_ID;
}

function isReferenced(guildId, name) {
  return ["greet", "leave"].some((kind) => {
    const config = getGreetingConfig(guildId, kind);
    return extractEmbedNames(config?.message || "").includes(name);
  });
}

module.exports = {
  visibility: "public",
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Quản lý Embed Template của server.")
    .addSubcommand((subcommand) =>
      subcommand.setName("list").setDescription("Xem danh sách Embed Template đã tạo.")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("delete")
        .setDescription("Xóa một Embed Template theo tên.")
        .addStringOption((option) =>
          option
            .setName("name")
            .setDescription("Tên chính xác của Embed Template.")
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

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "list") {
      const templates = listEmbeds(interaction.guildId);
      const embed = new EmbedBuilder()
        .setColor(0x829A86)
        .setTitle("Yuki | Danh sách Embed")
        .setFooter({ text: templates.length + " / 100 Embed Template" });

      if (!templates.length) {
        embed.setDescription("Server chưa có Embed Template nào. Dùng /create embed để tạo mới.");
      } else {
        const lines = templates.map((template, index) =>
          (index + 1) + ". " + template.name + " — " + (template.title || "Chưa có tiêu đề")
        );
        embed.setDescription(lines.join("\n").slice(0, 4000));
      }

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (!canManageGuild(interaction)) {
      await interaction.reply({
        content: "Bạn cần quyền Manage Server để xóa Embed Template.",
        ephemeral: true
      });
      return;
    }

    const name = normalizeEmbedName(interaction.options.getString("name", true));
    if (!name) {
      await interaction.reply({
        content: "Tên embed không hợp lệ. Hãy dùng /embed list để xem tên đang có.",
        ephemeral: true
      });
      return;
    }

    if (isReferenced(interaction.guildId, name)) {
      await interaction.reply({
        content: "Không thể xóa " + name + " vì đang được dùng trong cấu hình Greet hoặc Leave. Hãy đổi nội dung bằng /set greet msg hoặc /set leave msg trước.",
        ephemeral: true
      });
      return;
    }

    const removed = deleteEmbed(interaction.guildId, name);
    await interaction.reply({
      content: removed
        ? "Đã xóa Embed Template " + name + "."
        : "Không tìm thấy Embed Template " + name + ". Hãy kiểm tra chính tả hoặc dùng /embed list.",
      ephemeral: true
    });
  }
};
