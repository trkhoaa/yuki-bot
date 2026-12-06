const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

function buildEmbedEditorComponents(guildId, userId, name, sourceCommand = "create") {
  const source = ["create", "edit", "parent"].includes(sourceCommand) ? sourceCommand : "create";
  const makeButton = (action, label, style) => new ButtonBuilder()
    .setCustomId("embed:" + action + ":" + guildId + ":" + userId + ":" + name + ":" + source)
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

function appendSavedStatus(previousContent, name) {
  const base = String(previousContent || "")
    .split("\n")
    .filter((line) => !/^✅?\s*Đã lưu thay đổi cho Embed /i.test(line.trim()))
    .join("\n")
    .trimEnd();

  const preserved = base || (
    "Đã tạo Embed với tên " + name + ".\n"
    + "• Có thể gọi lại mẫu này bằng {embed:" + name + "} trong lời chào hoặc lời tạm biệt.\n"
    + "• Dùng /set greet msg và /set greet channel để cấu hình lời chào."
  );

  return preserved + "\n\n✅ Đã lưu thay đổi cho Embed **" + name + "**.";
}

module.exports = { buildEmbedEditorComponents, appendSavedStatus };
