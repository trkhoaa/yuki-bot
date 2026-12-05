const { EmbedBuilder } = require("discord.js");
const { getEmbed } = require("./embedStore");

const EMBED_REFERENCE_PATTERN = /\{embed:([a-z0-9_-]{1,20})\}/gi;

function replaceMemberTokens(value, guild, member, kind) {
  const username = member?.user?.username || "thành viên";
  const userToken = kind === "leave" ? "**" + username + "**" : (member ? "<@" + member.id + ">" : "{user}");
  return String(value || "")
    .replace(/\{user\}/gi, userToken)
    .replace(/\{username\}/gi, username)
    .replace(/\{server\}/gi, guild.name)
    .replace(/\{memberCount\}/gi, guild.memberCount.toLocaleString("vi-VN"));
}

function safeHttpUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function buildEmbed(template, guild, member, kind = "greet") {
  const embed = new EmbedBuilder();
  const title = replaceMemberTokens(template.title, guild, member, kind);
  const description = replaceMemberTokens(template.description, guild, member, kind);
  const color = Number.isInteger(template.color) && template.color >= 0 && template.color <= 0xffffff
    ? template.color : 0x829A86;

  embed.setColor(color);
  if (title) embed.setTitle(title.slice(0, 256));
  if (description) embed.setDescription(description.slice(0, 4000));

  if (template.author?.name) {
    const author = { name: replaceMemberTokens(template.author.name, guild, member, kind).slice(0, 256) };
    const authorUrl = safeHttpUrl(template.author.url);
    const iconUrl = safeHttpUrl(template.author.iconUrl);
    if (authorUrl) author.url = authorUrl;
    if (iconUrl) author.iconURL = iconUrl;
    embed.setAuthor(author);
  }

  if (template.footer?.text) {
    const footer = { text: replaceMemberTokens(template.footer.text, guild, member, kind).slice(0, 2048) };
    const iconUrl = safeHttpUrl(template.footer.iconUrl);
    if (iconUrl) footer.iconURL = iconUrl;
    embed.setFooter(footer);
  }

  const thumbnailUrl = safeHttpUrl(template.thumbnailUrl);
  const imageUrl = safeHttpUrl(template.imageUrl);
  if (thumbnailUrl) embed.setThumbnail(thumbnailUrl);
  if (imageUrl) embed.setImage(imageUrl);

  if (!title && !description && !template.author?.name && !template.footer?.text && !thumbnailUrl && !imageUrl) {
    embed.setDescription("Embed \"" + template.name + "\" chưa có nội dung.");
  }
  return embed;
}

function extractEmbedNames(message) {
  return [...String(message || "").matchAll(EMBED_REFERENCE_PATTERN)]
    .map((match) => match[1].toLowerCase());
}

function validateEmbedReferences(guildId, message) {
  const names = extractEmbedNames(message);
  const missing = [...new Set(names.filter((name) => !getEmbed(guildId, name)))];
  if (names.length > 10) return { ok: false, reason: "too-many", names, missing };
  if (missing.length) return { ok: false, reason: "missing", names, missing };
  return { ok: true, names };
}

function buildGreetingPayload(guild, member, config, kind) {
  const validation = validateEmbedReferences(guild.id, config.message);
  if (!validation.ok) {
    throw new Error("Invalid embed reference(s): " + (validation.missing || []).join(", "));
  }

  const content = replaceMemberTokens(config.message, guild, member, kind)
    .replace(/\{dm\}/gi, "")
    .replace(/\{embed:[a-z0-9_-]{1,20}\}/gi, "")
    .trim()
    .slice(0, 2000);

  const embeds = validation.names.map((name) => {
    const template = getEmbed(guild.id, name);
    if (!template) throw new Error("Embed template disappeared during message rendering: " + name);
    return buildEmbed(template, guild, member, kind);
  });

  if (!content && embeds.length === 0) {
    throw new Error("Greeting message is empty and does not reference an embed.");
  }

  const allowedMentions = kind === "greet"
    ? { parse: [], users: member ? [member.id] : [], roles: [] }
    : { parse: [], users: [], roles: [] };

  return {
    ...(content ? { content } : {}),
    ...(embeds.length ? { embeds } : {}),
    allowedMentions
  };
}

module.exports = {
  replaceMemberTokens,
  safeHttpUrl,
  buildEmbed,
  extractEmbedNames,
  validateEmbedReferences,
  buildGreetingPayload
};
