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
const { buildEmbedEditorComponents, appendSavedStatus } = require("../utils/embedEditorUi");

function canEdit(interaction, createdBy) {
  return interaction.user.id === createdBy
    || interaction.user.id === process.env.OWNER_ID
    || interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
}

function parseCustomId(customId) {
  const parts = customId.split(":");
  if (parts.length !== 5 && parts.length !== 6) return null;

  const [prefix, action, guildId, userId, name, rawSource] = parts;
  if (!["embed", "embedmodal"].includes(prefix)) return null;
  if (!["basic", "author", "footer", "images"].includes(action)) return null;
  const source = rawSource || "parent";
  if (!["create", "edit", "parent"].includes(source)) return null;
  return { prefix, action, guildId, userId, name, source };
}

function makeInput(customId, label, value, style, maxLength, placeholder) {
  const input = new TextInputBuilder()
    .setCustomId(customId)
    .setLabel(label)
    .setStyle(style)
    .setRequired(false)
    .setMaxLength(maxLength);

  if (value !== undefined && value !== null && String(value).length) {
    input.setValue(String(value).slice(0, maxLength));
  }
  if (placeholder) input.setPlaceholder(placeholder);
  return new ActionRowBuilder().addComponents(input);
}

function buildModal(action, context, template) {
  const titles = {
    basic: "Thông tin cơ bản của Embed",
    author: "Chỉnh sửa tác giả",
    footer: "Chỉnh sửa chân trang",
    images: "Chỉnh sửa hình ảnh"
  };

  const modal = new ModalBuilder()
    .setCustomId("embedmodal:" + action + ":" + context.guildId + ":" + context.userId + ":" + context.name + ":" + context.source)
    .setTitle(titles[action]);

  if (action === "basic") {
    modal.addComponents(
      makeInput("title", "Tiêu đề", template.title, TextInputStyle.Short, 256, "Tên tiêu đề của Embed"),
      makeInput("description", "Nội dung", template.description, TextInputStyle.Paragraph, 4000, "Nội dung chính của Embed"),
      makeInput("color", "Màu HEX", "#" + Number(template.color).toString(16).padStart(6, "0"), TextInputStyle.Short, 7, "Ví dụ: #3498DB"),
      makeInput("url", "Đường dẫn tiêu đề", template.url, TextInputStyle.Short, 400, "Để trống nếu không cần liên kết")
    );
  } else if (action === "author") {
    modal.addComponents(
      makeInput("authorName", "Tên tác giả", template.author?.name, TextInputStyle.Short, 256, "Tên hiển thị của tác giả"),
      makeInput("authorUrl", "Đường dẫn tác giả", template.author?.url, TextInputStyle.Short, 400, "https://... hoặc để trống"),
      makeInput("authorIcon", "Đường dẫn biểu tượng tác giả", template.author?.iconUrl, TextInputStyle.Short, 400, "URL ảnh hoặc {user_avatar}")
    );
  } else if (action === "footer") {
    modal.addComponents(
      makeInput("footerText", "Nội dung chân trang", template.footer?.text, TextInputStyle.Short, 2048, "Nội dung ở cuối Embed"),
      makeInput("footerIcon", "Đường dẫn biểu tượng chân trang", template.footer?.iconUrl, TextInputStyle.Short, 400, "URL ảnh hoặc {server_icon}"),
      makeInput("timestamp", "Hiển thị thời gian (true/false)", String(template.timestamp === true), TextInputStyle.Short, 5, "true hoặc false")
    );
  } else if (action === "images") {
    modal.addComponents(
      makeInput("thumbnailUrl", "Ảnh thu nhỏ bên phải", template.thumbnailUrl, TextInputStyle.Short, 400, "URL ảnh hoặc {user_avatar}"),
      makeInput("imageUrl", "Ảnh lớn bên dưới", template.imageUrl, TextInputStyle.Short, 400, "URL ảnh hoặc {server_icon}")
    );
  }

  return modal;
}

function isUrlTemplateValid(value) {
  if (!value) return true;
  const sample = String(value).replace(/\{[a-zA-Z0-9_]+\}/g, "https://placeholder.example/image.png");
  return Boolean(safeHttpUrl(sample));
}

function getField(interaction, id) {
  return interaction.fields.getTextInputValue(id).trim();
}

function buildPatch(interaction, action) {
  if (action === "basic") {
    const title = getField(interaction, "title");
    const description = getField(interaction, "description");
    const colorInput = getField(interaction, "color").replace(/^#/, "");
    const url = getField(interaction, "url");

    if (!/^[0-9a-fA-F]{6}$/.test(colorInput)) {
      return { ok: false, message: "Mã màu không hợp lệ. Hãy nhập đủ 6 ký tự HEX, ví dụ #3498DB." };
    }
    if (!isUrlTemplateValid(url)) {
      return { ok: false, message: "Đường dẫn tiêu đề phải là URL http:// hoặc https:// hợp lệ." };
    }

    return {
      ok: true,
      patch: {
        title,
        description,
        color: Number.parseInt(colorInput, 16),
        url,
      }
    };
  }

  if (action === "author") {
    const name = getField(interaction, "authorName");
    const url = getField(interaction, "authorUrl");
    const iconUrl = getField(interaction, "authorIcon");

    if (!isUrlTemplateValid(url)) return { ok: false, message: "Đường dẫn tác giả phải là URL hợp lệ." };
    if (!isUrlTemplateValid(iconUrl)) return { ok: false, message: "Đường dẫn biểu tượng tác giả phải là URL hợp lệ." };

    return {
      ok: true,
      patch: { author: name ? { name, url, iconUrl } : null }
    };
  }

  if (action === "footer") {
    const text = getField(interaction, "footerText");
    const iconUrl = getField(interaction, "footerIcon");
    const timestampInput = getField(interaction, "timestamp").toLowerCase();

    if (!isUrlTemplateValid(iconUrl)) return { ok: false, message: "Đường dẫn biểu tượng chân trang phải là URL hợp lệ." };
    if (!["true", "false"].includes(timestampInput)) {
      return { ok: false, message: "Dấu thời gian chỉ nhận true hoặc false." };
    }

    return {
      ok: true,
      patch: {
        footer: text ? { text, iconUrl } : null,
        timestamp: timestampInput === "true"
      }
    };
  }

  if (action === "images") {
    const thumbnailUrl = getField(interaction, "thumbnailUrl");
    const imageUrl = getField(interaction, "imageUrl");

    if (!isUrlTemplateValid(thumbnailUrl)) return { ok: false, message: "Đường dẫn ảnh thu nhỏ phải là URL hợp lệ." };
    if (!isUrlTemplateValid(imageUrl)) return { ok: false, message: "Đường dẫn ảnh lớn phải là URL hợp lệ." };
    return { ok: true, patch: { thumbnailUrl, imageUrl } };
  }

  return { ok: false, message: "Không nhận diện được phần cần chỉnh sửa." };
}

module.exports = {
  customIdPrefix: "embed",
  getPolicyPath(interaction) {
    const context = parseCustomId(interaction.customId);
    if (!context || context.source === "parent") return "/embed";
    return "/embed " + context.source;
  },
  async execute(interaction) {
    const context = parseCustomId(interaction.customId);
    if (!context || !interaction.inGuild() || interaction.guildId !== context.guildId) {
      await interaction.reply({ content: "Phiên chỉnh sửa Embed không hợp lệ hoặc đã hết hạn.", ephemeral: true });
      return;
    }

    const template = getEmbed(context.guildId, context.name);
    if (!template) {
      await interaction.reply({ content: "Mẫu Embed không còn tồn tại. Hãy dùng /embed list để xem danh sách.", ephemeral: true });
      return;
    }

    if (interaction.user.id !== context.userId || !canEdit(interaction, template.createdBy)) {
      await interaction.reply({ content: "Chỉ người đã mở trình chỉnh sửa, người tạo mẫu hoặc quản trị server mới có thể chỉnh sửa.", ephemeral: true });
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
      await interaction.reply({ content: "Không thể lưu thay đổi vì mẫu Embed không còn tồn tại.", ephemeral: true });
      return;
    }

    const preview = buildEmbed(updated, interaction.guild, interaction.member, "greet");
    const updatedContent = appendSavedStatus(interaction.message?.content, updated.name);

    await interaction.update({
      content: updatedContent,
      embeds: [preview],
      components: buildEmbedEditorComponents(context.guildId, context.userId, context.name, context.source)
    });
  }
};
