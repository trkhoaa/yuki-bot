const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { getGreetingConfig } = require("../../utils/greetingStore");
const { buildGreetingPayload } = require("../../utils/embedRenderer");

function canManageGuild(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    || interaction.user.id === process.env.OWNER_ID;
}

module.exports = {
  visibility: "public",
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("test")
    .setDescription("Kiểm thử lời chào hoặc lời tạm biệt.")
    .addSubcommand((subcommand) =>
      subcommand.setName("greet").setDescription("Gửi thử lời chào vào kênh đã cấu hình.")
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("leave").setDescription("Gửi thử lời tạm biệt vào kênh đã cấu hình.")
    ),
  async execute(interaction) {
    if (!interaction.inGuild()) {
      await interaction.reply({ content: "Lệnh này chỉ dùng trong server Discord.", ephemeral: true });
      return;
    }
    if (!canManageGuild(interaction)) {
      await interaction.reply({
        content: "Bạn cần quyền Quản lý máy chủ để kiểm thử Greet hoặc Leave.",
        ephemeral: true
      });
      return;
    }

    const kind = interaction.options.getSubcommand();
    const config = getGreetingConfig(interaction.guildId, kind);
    const label = kind === "greet" ? "Greet" : "Leave";

    if (!config?.channelId || !config.message) {
      await interaction.reply({
        content: "Chưa cấu hình đầy đủ " + label + ". Hãy dùng /set " + kind + " msg và /set " + kind + " channel trước.",
        ephemeral: true
      });
      return;
    }

    const channel = await interaction.guild.channels.fetch(config.channelId).catch(() => null);
    if (!channel || !channel.isTextBased() || typeof channel.send !== "function") {
      await interaction.reply({
        content: "Không tìm thấy kênh nhận " + label + ". Hãy cấu hình lại bằng /set " + kind + " channel.",
        ephemeral: true
      });
      return;
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    let payload;
    try {
      payload = buildGreetingPayload(interaction.guild, member, config, kind);
    } catch (error) {
      await interaction.reply({
        content: "Không thể dựng bản thử " + label + ": " + error.message,
        ephemeral: true
      });
      return;
    }

    await channel.send(payload);
    await interaction.reply({
      content: "Đã gửi bản thử " + label + " tại " + channel.toString() + "."
        + (kind === "greet" && config.dm === true
          ? "\nBản thử không gửi DM để tránh gửi tin nhắn riêng ngoài ý muốn."
          : ""),
      ephemeral: true
    });
  }
};
