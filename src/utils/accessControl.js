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

async function checkInteractionAccess(interaction, handler) {
  const ownerId = process.env.OWNER_ID;
  const guildId = process.env.GUILD_ID;

  if (!ownerId || !guildId) {
    await deny(
      interaction,
      "Yuki chưa được cấu hình OWNER_ID hoặc GUILD_ID. Vui lòng hoàn tất cấu hình môi trường."
    );
    return false;
  }

  if (interaction.inGuild()) {
    if (interaction.guildId !== guildId) {
      await deny(interaction, "Yuki chưa được cấu hình để hoạt động trong server này.");
      return false;
    }

    if (handler?.ownerOnly !== false && !isOwner(interaction.user.id)) {
      await deny(interaction, "Lệnh này chỉ dành cho chủ sở hữu Yuki.");
      return false;
    }

    return true;
  }

  if (handler?.dmEnabled !== true) {
    await deny(interaction, "Lệnh này hiện không hỗ trợ tin nhắn riêng với Yuki.");
    return false;
  }

  if (!isOwner(interaction.user.id)) {
    await deny(interaction, "Trong tin nhắn riêng, chỉ chủ sở hữu Yuki được sử dụng lệnh.");
    return false;
  }

  return true;
}

module.exports = { isOwner, checkInteractionAccess };
