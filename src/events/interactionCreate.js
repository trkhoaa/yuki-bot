const { Events, MessageFlags } = require("discord.js");

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);

    if (!command) {
      await interaction.reply({
        content: "Lệnh này hiện chưa được tải.",
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error("Error in /" + interaction.commandName + ":", error);
      const response = {
        content: "Đã xảy ra lỗi khi thực hiện lệnh. Vui lòng thử lại sau.",
        flags: MessageFlags.Ephemeral
      };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(response).catch(() => {});
      } else {
        await interaction.reply(response).catch(() => {});
      }
    }
  }
};
