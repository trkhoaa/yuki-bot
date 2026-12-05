const { MessageFlags } = require("discord.js");

function isOwner(userId) {
  const ownerId = process.env.OWNER_ID;
  return Boolean(ownerId && userId === ownerId);
}

async function checkInteractionAccess(interaction, handler) {
  const ownerId = process.env.OWNER_ID;
  const guildId = process.env.GUILD_ID;

  if (!ownerId || !guildId) {
    await interaction.reply({
      content: "Yuki chưa được cấu hình OWNER_ID hoặc GUILD_ID. Vui lòng hoàn tất cấu hình môi trường trước khi sử dụng.",
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  if (!interaction.guildId || interaction.guildId !== guildId) {
    await interaction.reply({
      content: "Yuki không được cấu hình để hoạt động trong server này.",
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  if (handler?.ownerOnly !== false && !isOwner(interaction.user.id)) {
    await interaction.reply({
      content: "Lệnh này chỉ dành cho chủ sở hữu Yuki.",
      flags: MessageFlags.Ephemeral
    });
    return false;
  }

  return true;
}

module.exports = { isOwner, checkInteractionAccess };
