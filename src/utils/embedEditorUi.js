const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

function buildEmbedEditorComponents(guildId, userId, name) {
  const makeButton = (action, label, style) => new ButtonBuilder()
    .setCustomId("embed:" + action + ":" + guildId + ":" + userId + ":" + name)
    .setLabel(label)
    .setStyle(style);

  const basicRow = new ActionRowBuilder().addComponents(
    makeButton(
      "basic",
      "Sửa thông tin cơ bản (màu / tiêu đề / nội dung)",
      ButtonStyle.Primary
    )
  );

  const detailRow = new ActionRowBuilder().addComponents(
    makeButton("author", "Tác giả", ButtonStyle.Secondary),
    makeButton("footer", "Chân trang", ButtonStyle.Secondary),
    makeButton("images", "Hình ảnh", ButtonStyle.Secondary)
  );

  return [basicRow, detailRow];
}

module.exports = { buildEmbedEditorComponents };
