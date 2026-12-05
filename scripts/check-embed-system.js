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

  const guildId = "guild-test";
  const userId = "user-test";

  assert.equal(embedStore.normalizeEmbedName(" WLC "), "wlc");
  assert.equal(embedStore.normalizeEmbedName("tên có dấu"), null);

  const created = embedStore.createEmbed(guildId, "wlc", userId);
  assert.equal(created.ok, true);
  assert.equal(embedStore.createEmbed(guildId, "wlc", userId).reason, "already-exists");

  embedStore.updateEmbed(guildId, "wlc", {
    title: "Chào {username}",
    description: "Chào mừng {user} đến {server}",
    color: 0x829A86
  });

  const valid = renderer.validateEmbedReferences(guildId, "Xin chào {user} {embed:wlc}");
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.names, ["wlc"]);

  const invalid = renderer.validateEmbedReferences(guildId, "{embed:missing}");
  assert.equal(invalid.ok, false);
  assert.deepEqual(invalid.missing, ["missing"]);

  const guild = { id: guildId, name: "Yuki Test", memberCount: 3 };
  const member = { id: "member-1", user: { username: "sample" } };
  const config = { message: "Chào {user}! {embed:wlc}", dm: true };
  const payload = renderer.buildGreetingPayload(guild, member, config, "greet");

  assert.equal(payload.content, "Chào <@member-1>!");
  assert.equal(payload.embeds.length, 1);

  greetingStore.setGreetingConfig(guildId, "greet", {
    channelId: "channel-test",
    message: "Hello {embed:wlc}",
    dm: true
  });
  assert.equal(greetingStore.getGreetingConfig(guildId, "greet").dm, true);

  assert.equal(embedStore.deleteEmbed(guildId, "wlc"), true);
  assert.equal(renderer.validateEmbedReferences(guildId, "{embed:wlc}").ok, false);

  console.log("[Check] Embed store, reference validation, rendering and greeting storage passed.");
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}
