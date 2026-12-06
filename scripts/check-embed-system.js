const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "yuki-embed-check-"));
process.env.YUKI_DATA_DIR = temporaryDirectory;

try {
  const embedStore = require("../src/utils/embedStore");
  const greetingStore = require("../src/utils/greetingStore");
  const renderer = require("../src/utils/embedRenderer");
  const { buildEmbedEditorComponents, appendSavedStatus } = require("../src/utils/embedEditorUi");

  const guildId = "guild-test";
  const userId = "user-test";
  const createdAt = new Date("2024-01-02T03:04:05.000Z");
  const avatarUrl = "https://cdn.example.test/user.png";
  const serverIconUrl = "https://cdn.example.test/server.png";

  assert.equal(embedStore.normalizeEmbedName(" WLC "), "wlc");
  assert.equal(embedStore.normalizeEmbedName("tên có dấu"), null);

  const editorRows = buildEmbedEditorComponents(guildId, userId, "wlc").map((row) => row.toJSON());
  assert.equal(editorRows.length, 2);
  assert.equal(editorRows[0].components.length, 1);
  assert.equal(editorRows[1].components.length, 3);
  assert.equal(editorRows[0].components[0].label, "Sửa thông tin cơ bản (màu / tiêu đề / nội dung)");

  const originalEditorText = "Đã tạo Embed với tên wlc.\n• Có thể gọi lại bằng {embed:wlc}.\n• Dùng /set greet msg để cấu hình lời chào.";
  const firstSaveText = appendSavedStatus(originalEditorText, "wlc");
  const secondSaveText = appendSavedStatus(firstSaveText, "wlc");
  assert.ok(secondSaveText.startsWith(originalEditorText));
  assert.equal((secondSaveText.match(/Đã lưu thay đổi cho Embed/g) || []).length, 1);

  const created = embedStore.createEmbed(guildId, "wlc", userId);
  assert.equal(created.ok, true);
  assert.equal(created.template.color, require("../src/utils/theme").YUKI_EMBED_COLOR);
  assert.equal(embedStore.createEmbed(guildId, "wlc", userId).reason, "already-exists");

  const guild = {
    id: guildId,
    name: "Yuki Test",
    memberCount: 3,
    ownerId: "owner-test",
    createdAt,
    premiumTier: 2,
    premiumSubscriptionCount: 4,
    roles: { cache: { size: 7 } },
    channels: { cache: { size: 9 } },
    iconURL: () => serverIconUrl
  };
  const member = {
    id: "member-1",
    nickname: "Sample nick",
    displayName: "Sample nick",
    displayHexColor: "#829A86",
    joinedAt: createdAt,
    premiumSince: null,
    user: {
      id: "member-1",
      username: "sample",
      createdAt,
      displayAvatarURL: () => avatarUrl
    }
  };

  const updated = embedStore.updateEmbed(guildId, "wlc", {
    title: "Chào {user_name}",
    description: "Chào {user}! {newline}Chào mừng đến {server_name}.",
    color: 0x829A86,
    url: "https://example.test/{server_id}",
    timestamp: true,
    thumbnailUrl: "{user_avatar}",
    imageUrl: "{server_icon}",
    author: { name: "{user_name}", iconUrl: "{user_avatar}" },
    footer: { text: "Thành viên {server_membercount_ordinal}", iconUrl: "{server_icon}" }
  });
  assert.equal(updated.timestamp, true);

  const fieldResult = embedStore.addEmbedField(guildId, "wlc", {
    name: "Tài khoản",
    value: "ID: {user_id}",
    inline: true
  });
  assert.equal(fieldResult.ok, true);
  assert.equal(fieldResult.template.fields.length, 1);

  const valid = renderer.validateEmbedReferences(guildId, "Xin chào {user_name} {embed:wlc}");
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.names, ["wlc"]);

  const invalid = renderer.validateEmbedReferences(guildId, "{embed:missing}");
  assert.equal(invalid.ok, false);
  assert.deepEqual(invalid.missing, ["missing"]);

  const now = new Date("2026-12-06T05:00:00.000Z");
  const payload = renderer.buildGreetingPayload(
    guild,
    member,
    { message: "Chào {user}! {embed:wlc}", dm: true },
    "greet",
    now
  );

  assert.equal(payload.content, "Chào <@member-1>!");
  assert.equal(payload.embeds.length, 1);
  assert.equal(payload.embeds[0].data.thumbnail.url, avatarUrl);
  assert.equal(payload.embeds[0].data.image.url, serverIconUrl);
  assert.equal(payload.embeds[0].data.author.icon_url, avatarUrl);
  assert.equal(payload.embeds[0].data.fields[0].value, "ID: member-1");
  assert.ok(payload.embeds[0].data.timestamp);
  assert.ok(renderer.replacePlaceholders("{server_name}|{user_nick}|{date}|{time}|{datetime}", guild, member, "greet", now).includes("Yuki Test"));
  assert.equal(renderer.replacePlaceholders("{server_membercount_ordinal}", guild, member, "greet", now), "thứ 3");
  assert.equal(renderer.replacePlaceholders("{memberCount}", guild, member, "greet", now), "3");

  greetingStore.setGreetingConfig(guildId, "greet", {
    channelId: "channel-test",
    message: "Hello {embed:wlc}",
    dm: true
  });
  assert.equal(greetingStore.getGreetingConfig(guildId, "greet").dm, true);

  const removedField = embedStore.removeEmbedField(guildId, "wlc", 1);
  assert.equal(removedField.ok, true);
  assert.equal(removedField.template.fields.length, 0);

  assert.equal(embedStore.deleteEmbed(guildId, "wlc"), true);
  assert.equal(renderer.validateEmbedReferences(guildId, "{embed:wlc}").ok, false);

  console.log("[Check] Embed storage, fields, timestamp, URL placeholders, image placeholders and Greet rendering passed.");
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}
