const { MessageFlags } = require("discord.js");

function isOwner(userId) {
  const ownerId = process.env.OWNER_ID;
  return Boolean(ownerId && userId === ownerId);
}

async function deny(interaction, content) {
  await interaction.reply({
    content,
    flags: MessageFlags.Ephemeral
  }).catch(() => {});
}

async function checkInteractionAccess(interaction, handler, policy = {}) {
  const ownerId = process.env.OWNER_ID;
  const configuredGuildId = process.env.GUILD_ID;

  if (!ownerId || !configuredGuildId) {
    await deny(interaction, "Yuki chưa được cấu hình OWNER_ID hoặc GUILD_ID.");
    return false;
  }

  const privateCommand = policy.access === "private";

  if (privateCommand && interaction.inGuild?.()) {
    if (interaction.guildId !== configuredGuildId) {
      await deny(interaction, "Lệnh riêng tư chỉ hoạt động trong server chính đã cấu hình cho Yuki.");
      return false;
    }
    if (!isOwner(interaction.user.id)) {
      await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.");
      return false;
    }
  }

  if (handler?.ownerOnly === true && !isOwner(interaction.user.id)) {
    await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.");
    return false;
  }

  if (!interaction.inGuild?.() && handler?.dmEnabled !== true) {
    await deny(interaction, "Lệnh này chỉ có thể sử dụng trong server Discord đã cấu hình.");
    return false;
  }

  if (privateCommand && !interaction.inGuild?.() && !isOwner(interaction.user.id)) {
    await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.");
    return false;
  }

  return true;
}

module.exports = { isOwner, checkInteractionAccess };
