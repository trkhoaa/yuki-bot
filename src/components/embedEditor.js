const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionFlagsBits
} = require("discord.js");
const { getEmbed, updateEmbed } = require("../utils/embedStore");
const { buildEmbed, safeHttpUrl } = require("../utils/embedRenderer");

function canEdit(interaction, createdBy) {
  return interaction.user.id === createdBy
    || interaction.user.id === process.env.OWNER_ID
    || interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
}

function parseCustomId(customId) {
  const parts = customId.split(":");
  if (parts.length !== 5) return null;
  const [prefix, action, guildId, userId, name] = parts;
  if (!["embed", "embedmodal"].includes(prefix)) return null;
  if (!["basic", "author", "footer", "images"].includes(action)) return null;
  return { prefix, action, guildId, userId, name };
}

function buildEditorRow(guildId, userId, name) {
  const button = (action, label, style) => new ButtonBuilder()
    .setCustomId("embed:" + action + ":" + guildId + ":" + userId + ":" + name)
    .setLabel(label)
    .setStyle(style);

  return new ActionRowBuilder().addComponents(
    button("basic", "Sửa thông tin cơ bản", ButtonStyle.Primary),
    button("author", "Sửa tác giả", ButtonStyle.Secondary),
    button("footer", "Sửa chân trang", ButtonStyle.Secondary),
    button("images", "Sửa hình ảnh", ButtonStyle.Secondary)
  );
}

function makeInput(customId, label, value, style, maxLength, placeholder) {
  const input = new TextInputBuilder()
    .setCustomId(customId)
    .setLabel(label)
    .setStyle(style)
    .setRequired(false)
    .setMaxLength(maxLength);

  if (value) input.setValue(String(value).slice(0, maxLength));
  if (placeholder) input.setPlaceholder(placeholder);
  return new ActionRowBuilder().addComponents(input);
}

function buildModal(action, context, template) {
  const titles = {
    basic: "Chỉnh sửa thông tin Embed",
    author: "Chỉnh sửa Author",
    footer: "Chỉnh sửa Footer",
    images: "Chỉnh sửa hình ảnh"
  };
  const modal = new ModalBuilder()
    .setCustomId("embedmodal:" + action + ":" + context.guildId + ":" + context.userId + ":" + context.name)
    .setTitle(titles[action]);

  if (action === "basic") {
    modal.addComponents(
      makeInput("title", "Tiêu đề", template.title, TextInputStyle.Short, 256, "Nhập tiêu đề Embed"),
      makeInput("description", "Mô tả", template.description, TextInputStyle.Paragraph, 4000, "Nhập nội dung Embed"),
      makeInput("color", "Màu HEX", Number(template.color).toString(16).padStart(6, "0"), TextInputStyle.Short, 7, "Ví dụ: #829A86")
    );
  } else if (action === "author") {
    modal.addComponents(
      makeInput("authorName", "Tên Author", template.author?.name, TextInputStyle.Short, 256, "Tên tác giả"),
      makeInput("authorUrl", "Đường dẫn Author", template.author?.url, TextInputStyle.Short, 400, "https://..."),
      makeInput("authorIcon", "URL biểu tượng Author", template.author?.iconUrl, TextInputStyle.Short, 400, "https://...")
    );
  } else if (action === "footer") {
    modal.addComponents(
      makeInput("footerText", "Nội dung Footer", template.footer?.text, TextInputStyle.Short, 2048, "Nội dung chân trang"),
      makeInput("footerIcon", "URL biểu tượng Footer", template.footer?.iconUrl, TextInputStyle.Short, 400, "https://...")
    );
  } else if (action === "images") {
    modal.addComponents(
      makeInput("thumbnailUrl", "URL Thumbnail", template.thumbnailUrl, TextInputStyle.Short, 400, "https://..."),
      makeInput("imageUrl", "URL Image", template.imageUrl, TextInputStyle.Short, 400, "https://...")
    );
  }

  return modal;
}

function getField(interaction, id) {
  return interaction.fields.getTextInputValue(id).trim();
}

function buildPatch(interaction, action) {
  if (action === "basic") {
    const title = getField(interaction, "title");
    const description = getField(interaction, "description");
    const colorInput = getField(interaction, "color").replace(/^#/, "") || "829A86";

    if (!/^[0-9a-fA-F]{6}$/.test(colorInput)) {
      return { ok: false, message: "Mã màu không hợp lệ. Hãy nhập đủ 6 ký tự HEX, ví dụ #829A86." };
    }

    return { ok: true, patch: { title, description, color: Number.parseInt(colorInput, 16) } };
  }

  if (action === "author") {
    const name = getField(interaction, "authorName");
    const url = getField(interaction, "authorUrl");
    const iconUrl = getField(interaction, "authorIcon");

    if (url && !safeHttpUrl(url)) return { ok: false, message: "URL Author phải bắt đầu bằng http:// hoặc https://." };
    if (iconUrl && !safeHttpUrl(iconUrl)) return { ok: false, message: "URL biểu tượng Author không hợp lệ." };
    return { ok: true, patch: { author: name ? { name, url, iconUrl } : null } };
  }

  if (action === "footer") {
    const text = getField(interaction, "footerText");
    const iconUrl = getField(interaction, "footerIcon");

    if (iconUrl && !safeHttpUrl(iconUrl)) return { ok: false, message: "URL biểu tượng Footer không hợp lệ." };
    return { ok: true, patch: { footer: text ? { text, iconUrl } : null } };
  }

  if (action === "images") {
    const thumbnailUrl = getField(interaction, "thumbnailUrl");
    const imageUrl = getField(interaction, "imageUrl");

    if (thumbnailUrl && !safeHttpUrl(thumbnailUrl)) return { ok: false, message: "Thumbnail phải là URL http:// hoặc https:// hợp lệ." };
    if (imageUrl && !safeHttpUrl(imageUrl)) return { ok: false, message: "Image phải là URL http:// hoặc https:// hợp lệ." };
    return { ok: true, patch: { thumbnailUrl, imageUrl } };
  }

  return { ok: false, message: "Không nhận diện được phần cần chỉnh sửa." };
}

module.exports = {
  customIdPrefix: "embed",
  visibility: "public",
  async execute(interaction) {
    const context = parseCustomId(interaction.customId);
    if (!context || !interaction.inGuild() || interaction.guildId !== context.guildId) {
      await interaction.reply({ content: "Phiên chỉnh sửa Embed không hợp lệ hoặc đã hết hạn.", ephemeral: true });
      return;
    }

    const template = getEmbed(context.guildId, context.name);
    if (!template) {
      await interaction.reply({ content: "Embed này không còn tồn tại. Hãy dùng /embed list để xem danh sách.", ephemeral: true });
      return;
    }

    if (!canEdit(interaction, template.createdBy)) {
      await interaction.reply({ content: "Chỉ người tạo Embed hoặc quản trị server mới có thể chỉnh sửa bản này.", ephemeral: true });
      return;
    }

    if (context.prefix === "embed") {
      await interaction.showModal(buildModal(context.action, context, template));
      return;
    }

    const result = buildPatch(interaction, context.action);
    if (!result.ok) {
      await interaction.reply({ content: result.message, ephemeral: true });
      return;
    }

    const updated = updateEmbed(context.guildId, context.name, result.patch);
    if (!updated) {
      await interaction.reply({ content: "Không thể lưu Embed vì mẫu này không còn tồn tại.", ephemeral: true });
      return;
    }

    const preview = buildEmbed(updated, interaction.guild, null, "greet");
    await interaction.update({
      content: "Đã cập nhật Embed " + updated.name + " thành công. Bạn có thể tiếp tục chỉnh sửa bằng các nút bên dưới.",
      embeds: [preview],
      components: [buildEditorRow(context.guildId, context.userId, context.name)]
    });
  }
};
