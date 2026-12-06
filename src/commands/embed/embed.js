const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");
const { YUKI_EMBED_COLOR } = require("../../utils/theme");
const {
  listEmbeds,
  getEmbed,
  createEmbed,
  updateEmbed,
  deleteEmbed,
  normalizeEmbedName,
  addEmbedField,
  removeEmbedField,
  clearEmbedFields
} = require("../../utils/embedStore");
const { getGreetingConfig } = require("../../utils/greetingStore");
const { extractEmbedNames, buildEmbed } = require("../../utils/embedRenderer");
const { buildEmbedEditorComponents } = require("../../utils/embedEditorUi");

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

function getNameOption(subcommand, description) {
  return subcommand.addStringOption((option) =>
    option
      .setName("name")
      .setDescription(description)
      .setMinLength(1)
      .setMaxLength(20)
      .setRequired(true)
  );
}

function buildPreview(template, interaction) {
  return buildEmbed(template, interaction.guild, interaction.member, "greet");
}

module.exports = {
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Tạo và quản lý các mẫu Embed của server.")
    .addSubcommand((subcommand) =>
      getNameOption(
        subcommand.setName("create").setDescription("Tạo một mẫu Embed mới và mở trình chỉnh sửa."),
        "Tên mẫu Embed, ví dụ: wlc."
      )
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("list").setDescription("Xem danh sách tất cả mẫu Embed của server.")
    )
    .addSubcommand((subcommand) =>
      getNameOption(
        subcommand.setName("show").setDescription("Xem trước một mẫu Embed đã lưu."),
        "Tên mẫu Embed cần xem."
      )
    )
    .addSubcommand((subcommand) =>
      getNameOption(
        subcommand.setName("test").setDescription("Gửi thử một mẫu Embed vào kênh hiện tại."),
        "Tên mẫu Embed cần gửi thử."
      )
    )
    .addSubcommand((subcommand) =>
      getNameOption(
        subcommand.setName("edit").setDescription("Mở lại trình chỉnh sửa của một mẫu Embed."),
        "Tên mẫu Embed cần chỉnh sửa."
      )
    )
    .addSubcommand((subcommand) =>
      getNameOption(
        subcommand.setName("delete").setDescription("Xóa một mẫu Embed đã lưu."),
        "Tên mẫu Embed cần xóa."
      )
    )
    .addSubcommandGroup((group) =>
      group
        .setName("field")
        .setDescription("Quản lý các trường nội dung trong Embed.")
        .addSubcommand((subcommand) =>
          subcommand
            .setName("add")
            .setDescription("Thêm một trường nội dung vào Embed.")
            .addStringOption((option) =>
              option.setName("name").setDescription("Tên trường.").setMaxLength(256).setRequired(true)
            )
            .addStringOption((option) =>
              option.setName("value").setDescription("Nội dung trường.").setMaxLength(1024).setRequired(true)
            )
            .addStringOption((option) =>
              option.setName("embed").setDescription("Tên mẫu Embed cần chỉnh.").setMaxLength(20).setRequired(true)
            )
            .addBooleanOption((option) =>
              option.setName("inline").setDescription("Hiển thị trường cùng hàng với trường khác?").setRequired(false)
            )
        )
        .addSubcommand((subcommand) =>
          subcommand
            .setName("remove")
            .setDescription("Xóa một trường theo số thứ tự.")
            .addIntegerOption((option) =>
              option.setName("index").setDescription("Số thứ tự trường, bắt đầu từ 1.").setMinValue(1).setMaxValue(25).setRequired(true)
            )
            .addStringOption((option) =>
              option.setName("embed").setDescription("Tên mẫu Embed cần chỉnh.").setMaxLength(20).setRequired(true)
            )
        )
        .addSubcommand((subcommand) =>
          subcommand
            .setName("clear")
            .setDescription("Xóa tất cả trường nội dung của một Embed.")
            .addStringOption((option) =>
              option.setName("embed").setDescription("Tên mẫu Embed cần chỉnh.").setMaxLength(20).setRequired(true)
            )
        )
    ),
  async execute(interaction) {
    if (!interaction.inGuild()) {
      await interaction.reply({ content: "Lệnh này chỉ sử dụng được trong server Discord.", ephemeral: true });
      return;
    }

    const subcommand = interaction.options.getSubcommand();
    const group = interaction.options.getSubcommandGroup(false);

    if (group === "field") {
      if (!canManageGuild(interaction)) {
        await interaction.reply({ content: "Bạn cần quyền Quản lý máy chủ để chỉnh sửa trường Embed.", ephemeral: true });
        return;
      }

      const name = interaction.options.getString("embed", true);
      const normalizedName = normalizeEmbedName(name);
      if (!normalizedName || !getEmbed(interaction.guildId, normalizedName)) {
        await interaction.reply({ content: "Không tìm thấy mẫu Embed " + name + ". Hãy dùng /embed list để kiểm tra tên.", ephemeral: true });
        return;
      }

      if (subcommand === "add") {
        const result = addEmbedField(interaction.guildId, normalizedName, {
          name: interaction.options.getString("name", true),
          value: interaction.options.getString("value", true),
          inline: interaction.options.getBoolean("inline") === true
        });
        const messages = {
          "not-found": "Không tìm thấy mẫu Embed.",
          "limit-reached": "Embed đã có đủ 25 trường nội dung.",
          "invalid-name": "Tên trường không hợp lệ.",
          "invalid-value": "Nội dung trường không hợp lệ."
        };
        if (!result.ok) {
          await interaction.reply({ content: messages[result.reason] || "Không thể thêm trường.", ephemeral: true });
          return;
        }
        await interaction.reply({
          content: "Đã thêm trường vào Embed " + normalizedName + ". Hiện có " + result.template.fields.length + " trường.",
          embeds: [buildPreview(result.template, interaction)],
          ephemeral: true
        });
        return;
      }

      if (subcommand === "remove") {
        const result = removeEmbedField(
          interaction.guildId,
          normalizedName,
          interaction.options.getInteger("index", true)
        );
        if (!result.ok) {
          await interaction.reply({
            content: result.reason === "not-found"
              ? "Không tìm thấy mẫu Embed."
              : "Số thứ tự không hợp lệ. Embed hiện có " + result.count + " trường.",
            ephemeral: true
          });
          return;
        }
        await interaction.reply({
          content: "Đã xóa trường " + interaction.options.getInteger("index", true) + " khỏi Embed " + normalizedName + ".",
          embeds: [buildPreview(result.template, interaction)],
          ephemeral: true
        });
        return;
      }

      const removed = clearEmbedFields(interaction.guildId, normalizedName);
      await interaction.reply({
        content: removed ? "Đã xóa toàn bộ trường nội dung của Embed " + normalizedName + "." : "Không thể cập nhật Embed.",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "list") {
      const templates = listEmbeds(interaction.guildId);
      const embed = new EmbedBuilder()
        .setColor(YUKI_EMBED_COLOR)
        .setTitle("Yuki | Danh sách mẫu Embed")
        .setFooter({ text: templates.length + " / 100 mẫu Embed" });

      if (!templates.length) {
        embed.setDescription("Server chưa có mẫu Embed nào. Dùng /embed create để tạo mẫu đầu tiên.");
      } else {
        embed.setDescription(templates.map((template, index) =>
          (index + 1) + ". " + template.name
            + " — " + (template.title || "Chưa có tiêu đề")
            + " • " + (template.fields?.length || 0) + " trường"
        ).join("\n").slice(0, 4000));
      }

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    const name = normalizeEmbedName(interaction.options.getString("name", true));
    if (!name) {
      await interaction.reply({
        content: "Tên Embed không hợp lệ. Chỉ dùng chữ không dấu, số, dấu gạch ngang hoặc gạch dưới; tối đa 20 ký tự.",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "create") {
      if (!canManageGuild(interaction)) {
        await interaction.reply({ content: "Bạn cần quyền Quản lý máy chủ để tạo Embed.", ephemeral: true });
        return;
      }

      const result = createEmbed(interaction.guildId, name, interaction.user.id);
      if (!result.ok) {
        const messages = {
          "invalid-name": "Tên Embed không hợp lệ.",
          "already-exists": "Tên Embed " + name + " đã được sử dụng. Hãy chọn tên khác.",
          "limit-reached": "Server đã đạt giới hạn " + result.limit + " mẫu Embed."
        };
        await interaction.reply({ content: messages[result.reason] || "Không thể tạo Embed.", ephemeral: true });
        return;
      }

      const template = result.template;
      const preview = buildPreview(template, interaction);
      const confirmation = [
        "Đã tạo Embed với tên " + name + ".",
        "• Có thể gọi lại mẫu này bằng {embed:" + name + "} trong lời chào hoặc lời tạm biệt.",
        "• Ví dụ: Chào mừng {user} đến với {server_name}! {embed:" + name + "}",
        "• Dùng /set greet msg và /set greet channel để cấu hình lời chào."
      ].join("\n");

      await interaction.reply({
        content: confirmation,
        embeds: [preview],
        components: require("../../utils/embedEditorUi").buildEmbedEditorComponents(
          interaction.guildId,
          interaction.user.id,
          name,
          "create"
        )
      });
      return;
    }

    const template = getEmbed(interaction.guildId, name);
    if (!template) {
      await interaction.reply({
        content: "Không tìm thấy mẫu Embed " + name + ". Hãy kiểm tra chính tả hoặc dùng /embed list.",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "show") {
      await interaction.reply({
        content: "Bản xem trước của Embed " + name + ".",
        embeds: [buildPreview(template, interaction)],
        ephemeral: true
      });
      return;
    }

    if (subcommand === "test") {
      if (!canManageGuild(interaction)) {
        await interaction.reply({ content: "Bạn cần quyền Quản lý máy chủ để gửi thử Embed.", ephemeral: true });
        return;
      }
      if (!interaction.channel || typeof interaction.channel.send !== "function") {
        await interaction.reply({ content: "Không thể gửi Embed trong kênh hiện tại.", ephemeral: true });
        return;
      }
      const preview = buildPreview(template, interaction);
      await interaction.channel.send({ embeds: [preview] });
      await interaction.reply({
        content: "Đã gửi thử Embed " + name + " vào kênh hiện tại.",
        ephemeral: true
      });
      return;
    }

    if (subcommand === "edit") {
      if (!canManageGuild(interaction)) {
        await interaction.reply({ content: "Bạn cần quyền Quản lý máy chủ để chỉnh sửa Embed.", ephemeral: true });
        return;
      }
      await interaction.reply({
        content: "Trình chỉnh sửa Embed " + name + ".",
        embeds: [buildPreview(template, interaction)],
        components: require("../../utils/embedEditorUi").buildEmbedEditorComponents(
          interaction.guildId,
          interaction.user.id,
          name,
          "edit"
        )
      });
      return;
    }

    if (subcommand === "delete") {
      if (!canManageGuild(interaction)) {
        await interaction.reply({ content: "Bạn cần quyền Quản lý máy chủ để xóa Embed.", ephemeral: true });
        return;
      }
      if (isReferenced(interaction.guildId, name)) {
        await interaction.reply({
          content: "Không thể xóa Embed " + name + " vì đang được Greet hoặc Leave sử dụng. Hãy đổi nội dung lời chào hoặc lời tạm biệt trước.",
          ephemeral: true
        });
        return;
      }

      const removed = deleteEmbed(interaction.guildId, name);
      await interaction.reply({
        content: removed ? "Đã xóa Embed " + name + " thành công." : "Không tìm thấy Embed " + name + ".",
        ephemeral: true
      });
    }
  }
};
