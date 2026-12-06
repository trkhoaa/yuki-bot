const fs = require("node:fs");
const path = require("node:path");
const { YUKI_EMBED_COLOR } = require("./theme");

const dataDirectory = process.env.YUKI_DATA_DIR || "/data/yuki";
const storePath = path.join(dataDirectory, "embeds.json");
const MAX_EMBEDS_PER_GUILD = 100;
const MAX_FIELDS = 25;

function readAll() {
  if (!fs.existsSync(storePath)) return {};
  const parsed = JSON.parse(fs.readFileSync(storePath, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Embed store must contain a JSON object.");
  }
  return parsed;
}

function writeAll(data) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  const temporaryPath = storePath + "." + process.pid + ".tmp";
  fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(temporaryPath, storePath);
}

function normalizeEmbedName(value) {
  const name = String(value || "").trim().toLowerCase();
  return /^[a-z0-9_-]{1,20}$/.test(name) ? name : null;
}

function listEmbeds(guildId) {
  return Object.values(readAll()[guildId] || {}).sort((a, b) => a.name.localeCompare(b.name));
}

function getEmbed(guildId, value) {
  const name = normalizeEmbedName(value);
  return name ? readAll()[guildId]?.[name] || null : null;
}

function createEmbed(guildId, value, createdBy) {
  const name = normalizeEmbedName(value);
  if (!name) return { ok: false, reason: "invalid-name" };

  const data = readAll();
  const guildEmbeds = data[guildId] || {};
  if (guildEmbeds[name]) return { ok: false, reason: "already-exists", name };
  if (Object.keys(guildEmbeds).length >= MAX_EMBEDS_PER_GUILD) {
    return { ok: false, reason: "limit-reached", limit: MAX_EMBEDS_PER_GUILD };
  }

  const now = new Date().toISOString();
  const template = {
    name,
    createdBy,
    createdAt: now,
    updatedAt: now,
    title: "Embed: " + name,
    description: "Đây là bản xem trước. Hãy dùng các nút bên dưới để chỉnh sửa.",
    color: YUKI_EMBED_COLOR,
    url: "",
    timestamp: false,
    author: null,
    footer: null,
    thumbnailUrl: "",
    imageUrl: "",
    fields: []
  };

  data[guildId] = { ...guildEmbeds, [name]: template };
  writeAll(data);
  return { ok: true, template };
}

function updateEmbed(guildId, value, patch) {
  const name = normalizeEmbedName(value);
  if (!name) return null;

  const data = readAll();
  const current = data[guildId]?.[name];
  if (!current) return null;

  const updated = {
    ...current,
    ...patch,
    name,
    fields: Array.isArray(patch.fields) ? patch.fields : (current.fields || []),
    updatedAt: new Date().toISOString()
  };

  data[guildId][name] = updated;
  writeAll(data);
  return updated;
}

function deleteEmbed(guildId, value) {
  const name = normalizeEmbedName(value);
  if (!name) return false;

  const data = readAll();
  if (!data[guildId]?.[name]) return false;

  delete data[guildId][name];
  if (Object.keys(data[guildId]).length === 0) delete data[guildId];
  writeAll(data);
  return true;
}

function addEmbedField(guildId, value, field) {
  const template = getEmbed(guildId, value);
  if (!template) return { ok: false, reason: "not-found" };

  const fields = [...(template.fields || [])];
  if (fields.length >= MAX_FIELDS) return { ok: false, reason: "limit-reached", limit: MAX_FIELDS };

  const name = String(field.name || "").trim();
  const content = String(field.value || "").trim();
  if (!name || name.length > 256) return { ok: false, reason: "invalid-name" };
  if (!content || content.length > 1024) return { ok: false, reason: "invalid-value" };

  fields.push({ name, value: content, inline: field.inline === true });
  const updated = updateEmbed(guildId, value, { fields });
  return { ok: Boolean(updated), template: updated };
}

function removeEmbedField(guildId, value, index) {
  const template = getEmbed(guildId, value);
  if (!template) return { ok: false, reason: "not-found" };

  const fields = [...(template.fields || [])];
  if (!Number.isInteger(index) || index < 1 || index > fields.length) {
    return { ok: false, reason: "invalid-index", count: fields.length };
  }

  const removed = fields.splice(index - 1, 1)[0];
  const updated = updateEmbed(guildId, value, { fields });
  return { ok: Boolean(updated), removed, template: updated };
}

function clearEmbedFields(guildId, value) {
  const template = getEmbed(guildId, value);
  if (!template) return false;
  return Boolean(updateEmbed(guildId, value, { fields: [] }));
}

module.exports = {
  MAX_EMBEDS_PER_GUILD,
  MAX_FIELDS,
  storePath,
  normalizeEmbedName,
  listEmbeds,
  getEmbed,
  createEmbed,
  updateEmbed,
  deleteEmbed,
  addEmbedField,
  removeEmbedField,
  clearEmbedFields
};
