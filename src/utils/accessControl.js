const { MessageFlags } = require("discord.js");

function isOwner(userId) {
  const ownerId = process.env.OWNER_ID;
  return Boolean(ownerId && userId === ownerId);
}

async function deny(interaction, content, handler) {
  const payload = { content };
  if (handler?.ephemeralReplies !== false && interaction.inGuild?.()) {
    payload.flags = MessageFlags.Ephemeral;
  }
  await interaction.reply(payload).catch(() => {});
}

async function checkInteractionAccess(interaction, handler) {
  const ownerId = process.env.OWNER_ID;
  const configuredGuildId = process.env.GUILD_ID;
  if (!ownerId || !configuredGuildId) {
    await deny(interaction, "Yuki chưa được cấu hình OWNER_ID hoặc GUILD_ID.", handler);
    return false;
  }

  const visibility = handler?.visibility || "private";
  const privateCommand = visibility !== "public";

  if (interaction.inGuild?.()) {
    // Public commands work in every server where Yuki is installed.
    if (privateCommand && interaction.guildId !== configuredGuildId) {
      await deny(interaction, "Lệnh riêng tư chỉ hoạt động trong server chính đã cấu hình cho Yuki.", handler);
      return false;
    }
    if (privateCommand && !isOwner(interaction.user.id)) {
      await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.", handler);
      return false;
    }
    if (handler?.ownerOnly === true && !isOwner(interaction.user.id)) {
      await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.", handler);
      return false;
    }
    return true;
  }

  if (handler?.dmEnabled !== true) {
    await deny(interaction, "Lệnh này chỉ có thể sử dụng trong server Discord đã cấu hình.", handler);
    return false;
  }
  if (privateCommand && !isOwner(interaction.user.id)) {
    await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.", handler);
    return false;
  }
  if (handler?.ownerOnly === true && !isOwner(interaction.user.id)) {
    await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.", handler);
    return false;
  }
  return true;
}

module.exports = { isOwner, checkInteractionAccess };
