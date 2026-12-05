const { EmbedBuilder } = require("discord.js");

function renderTemplate(template, member) {
  const replacements = {
    user: "<@" + member.id + ">",
    username: member.user.username,
    server: member.guild.name,
    memberCount: member.guild.memberCount.toLocaleString("vi-VN")
  };
  return String(template || "").replace(/\{(user|username|server|memberCount)\}/g, (_, key) => replacements[key]);
}

function buildWelcomePayload(member, config) {
  const title = renderTemplate(config.title || "Chào mừng đến với {server}", member);
  const description = renderTemplate(
    config.message || "Chào mừng {user} đến với **{server}**!",
    member
  );

  const embed = new EmbedBuilder()
    .setColor(Number.isInteger(config.color) ? config.color : 0x829A86)
    .setTitle(title.slice(0, 256))
    .setDescription(description.slice(0, 4000))
    .setThumbnail(member.user.displayAvatarURL({ size: 512 }))
    .addFields(
      { name: "Thành viên", value: member.guild.memberCount.toLocaleString("vi-VN"), inline: true },
      { name: "Tài khoản Discord", value: "<t:" + Math.floor(member.user.createdTimestamp / 1000) + ":R>", inline: true }
    )
    .setFooter({ text: "Chào mừng đến với " + member.guild.name });

  return {
    content: "<@" + member.id + ">",
    embeds: [embed],
    allowedMentions: { parse: [], users: [member.id], roles: [] }
  };
}

module.exports = { renderTemplate, buildWelcomePayload };
