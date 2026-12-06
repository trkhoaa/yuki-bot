const { EmbedBuilder } = require("discord.js");
const { getEmbed } = require("./embedStore");
const { YUKI_EMBED_COLOR } = require("./theme");

const EMBED_REFERENCE_PATTERN = /\{embed:([a-z0-9_-]{1,20})\}/gi;

function formatDate(value, includeTime = true) {
  if (!value) return "Không xác định";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Không xác định";

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" } : {}),
    timeZone: "Asia/Ho_Chi_Minh"
  }).format(date);
}

function getPlaceholderValues(guild, member, now = new Date()) {
  const user = member?.user || null;
  const username = user?.username || "thành viên";
  const avatar = user?.displayAvatarURL?.({ size: 512 }) || "";
  const nickname = member?.nickname || member?.displayName || username;
  const memberCount = Number(guild.memberCount || 0);
  const ownerId = guild.ownerId || null;
  const boostSince = member?.premiumSince || null;
  const serverIcon = guild.iconURL?.({ size: 512 }) || "";
  const date = formatDate(now, false);
  const time = new Intl.DateTimeFormat("vi-VN", {
    timeStyle: "medium",
    timeZone: "Asia/Ho_Chi_Minh"
  }).format(now);

  const values = {
    user: member ? "<@" + member.id + ">" : username,
    user_name: username,
    user_tag: username,
    username,
    user_id: user?.id || "",
    user_avatar: avatar,
    avatar_user: avatar,
    user_nick: nickname,
    user_joindate: formatDate(member?.joinedAt),
    user_createdate: formatDate(user?.createdAt),
    user_displaycolor: member?.displayHexColor || "#000000",
    user_boostsince: boostSince ? formatDate(boostSince) : "Không Boost",
    server_name: guild.name,
    server: guild.name,
    server_id: guild.id,
    server_icon: serverIcon,
    avatar_server: serverIcon,
    server_membercount: memberCount.toLocaleString("vi-VN"),
    server_membercount_ordinal: "thứ " + memberCount.toLocaleString("vi-VN"),
    server_rolecount: String(guild.roles?.cache?.size ?? 0),
    server_channelcount: String(guild.channels?.cache?.size ?? 0),
    server_owner: ownerId ? "<@" + ownerId + ">" : "Không xác định",
    server_owner_id: ownerId || "",
    server_createdate: formatDate(guild.createdAt),
    server_boostlevel: String(guild.premiumTier ?? 0),
    server_boostcount: String(guild.premiumSubscriptionCount ?? 0),
    date,
    time,
    datetime: formatDate(now),
    newline: "\n",
    membercount: memberCount.toLocaleString("vi-VN"),
    memberCount: memberCount.toLocaleString("vi-VN")
  };

  if (member && member.id) values.user = "<@" + member.id + ">";
  if (member && member.id && member.user) {
    values.user_name = member.user.username;
    values.user_tag = member.user.username;
    values.username = member.user.username;
  }

  return values;
}

function replacePlaceholders(value, guild, member, kind, now = new Date()) {
  const values = getPlaceholderValues(guild, member, now);
  let output = String(value ?? "");
  if (kind === "leave" && member) {
    output = output.replace(/\{user\}/gi, "**" + (member.user?.username || "thành viên") + "**");
  }

  return output.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    const normalized = key.toLowerCase();
    return Object.prototype.hasOwnProperty.call(values, normalized)
      ? String(values[normalized])
      : match;
  });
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

function buildEmbed(template, guild, member, kind = "greet", now = new Date()) {
  const embed = new EmbedBuilder();
  const title = replacePlaceholders(template.title, guild, member, kind, now);
  const description = replacePlaceholders(template.description, guild, member, kind, now);
  const color = Number.isInteger(template.color) && template.color >= 0 && template.color <= 0xffffff
    ? template.color : YUKI_EMBED_COLOR;

  embed.setColor(color);
  if (title) embed.setTitle(title.slice(0, 256));
  if (description) embed.setDescription(description.slice(0, 4096));

  const targetUrl = safeHttpUrl(replacePlaceholders(template.url, guild, member, kind, now));
  if (targetUrl) embed.setURL(targetUrl);

  if (template.author?.name) {
    const author = {
      name: replacePlaceholders(template.author.name, guild, member, kind, now).slice(0, 256)
    };
    const authorUrl = safeHttpUrl(replacePlaceholders(template.author.url, guild, member, kind, now));
    const iconUrl = safeHttpUrl(replacePlaceholders(template.author.iconUrl, guild, member, kind, now));
    if (authorUrl) author.url = authorUrl;
    if (iconUrl) author.iconURL = iconUrl;
    embed.setAuthor(author);
  }

  if (template.footer?.text) {
    const footer = {
      text: replacePlaceholders(template.footer.text, guild, member, kind, now).slice(0, 2048)
    };
    const iconUrl = safeHttpUrl(replacePlaceholders(template.footer.iconUrl, guild, member, kind, now));
    if (iconUrl) footer.iconURL = iconUrl;
    embed.setFooter(footer);
  }

  const thumbnailUrl = safeHttpUrl(replacePlaceholders(template.thumbnailUrl, guild, member, kind, now));
  const imageUrl = safeHttpUrl(replacePlaceholders(template.imageUrl, guild, member, kind, now));
  if (thumbnailUrl) embed.setThumbnail(thumbnailUrl);
  if (imageUrl) embed.setImage(imageUrl);

  const fields = Array.isArray(template.fields) ? template.fields : [];
  for (const field of fields.slice(0, 25)) {
    const name = replacePlaceholders(field.name, guild, member, kind, now).slice(0, 256);
    const fieldValue = replacePlaceholders(field.value, guild, member, kind, now).slice(0, 1024);
    if (name && fieldValue) {
      embed.addFields({ name, value: fieldValue, inline: field.inline === true });
    }
  }

  if (template.timestamp === true) embed.setTimestamp(now);

  if (!title && !description && !template.author?.name && !template.footer?.text
      && !thumbnailUrl && !imageUrl && fields.length === 0) {
    embed.setDescription("Embed " + template.name + " chưa có nội dung.");
  }

  // Force discord.js to validate the final embed against API constraints now.
  embed.toJSON();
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

function buildGreetingPayload(guild, member, config, kind, now = new Date()) {
  const validation = validateEmbedReferences(guild.id, config.message);
  if (!validation.ok) {
    throw new Error("Không tìm thấy Embed Template: " + (validation.missing || []).join(", "));
  }

  const content = replacePlaceholders(config.message, guild, member, kind, now)
    .replace(/\{dm\}/gi, "")
    .replace(/\{embed:[a-z0-9_-]{1,20}\}/gi, "")
    .trim()
    .slice(0, 2000);

  const embeds = validation.names.map((name) => {
    const template = getEmbed(guild.id, name);
    if (!template) throw new Error("Không tìm thấy Embed Template: " + name);
    return buildEmbed(template, guild, member, kind, now);
  });

  if (!content && embeds.length === 0) {
    throw new Error("Nội dung lời chào hoặc lời tạm biệt đang trống.");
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
  formatDate,
  getPlaceholderValues,
  replacePlaceholders,
  replaceMemberTokens: replacePlaceholders,
  safeHttpUrl,
  buildEmbed,
  extractEmbedNames,
  validateEmbedReferences,
  buildGreetingPayload
};
