const { MessageFlags } = require("discord.js");

function isOwner(userId) {
  const ownerId = process.env.OWNER_ID;
  return Boolean(ownerId && userId === ownerId);
}

async function deny(interaction, content) {
  const payload = { content };
  if (interaction.inGuild?.()) payload.flags = MessageFlags.Ephemeral;
  await interaction.reply(payload).catch(() => {});
}

async function checkInteractionAccess(interaction, handler) {
  const ownerId = process.env.OWNER_ID;
  const guildId = process.env.GUILD_ID;
  if (!ownerId || !guildId) {
    await deny(interaction, "Yuki chưa được cấu hình OWNER_ID hoặc GUILD_ID.");
    return false;
  }

  const visibility = handler?.visibility || "private";
  const privateCommand = visibility !== "public";

  if (interaction.inGuild?.()) {
    if (interaction.guildId !== guildId) {
      await deny(interaction, "Yuki chưa được cấu hình để hoạt động trong server này.");
      return false;
    }
    if (privateCommand && !isOwner(interaction.user.id)) {
      await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.");
      return false;
    }
    if (handler?.ownerOnly === true && !isOwner(interaction.user.id)) {
      await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.");
      return false;
    }
    return true;
  }

  if (handler?.dmEnabled !== true) {
    await deny(interaction, "Lệnh này chỉ có thể sử dụng trong server Discord đã cấu hình.");
    return false;
  }
  if (privateCommand && !isOwner(interaction.user.id)) {
    await deny(interaction, "Đây là lệnh riêng tư và chỉ chủ sở hữu Yuki được sử dụng.");
    return false;
  }
  if (handler?.ownerOnly === true && !isOwner(interaction.user.id)) {
    await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.");
    return false;
  }
  return true;
}

module.exports = { isOwner, checkInteractionAccess };
