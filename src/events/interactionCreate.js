const { Events, MessageFlags } = require("discord.js");
const { checkInteractionAccess } = require("../utils/accessControl");

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    const isCommand = interaction.isChatInputCommand()
      || interaction.isUserContextMenuCommand()
      || interaction.isMessageContextMenuCommand();

    if (isCommand) {
      const command = client.commands.get(interaction.commandName);
      if (!command) {
        await interaction.reply({ content: "Lệnh này hiện chưa được tải.", flags: MessageFlags.Ephemeral });
        return;
      }
      if (!await checkInteractionAccess(interaction, command)) return;

      try {
        await command.execute(interaction, client);
      } catch (error) {
        console.error("[Interaction] Error in " + interaction.commandName + ":", error);
        const response = { content: "Đã xảy ra lỗi khi thực hiện lệnh. Vui lòng thử lại sau." };
        if (command.visibility !== "public" && interaction.inGuild()) {
          response.flags = MessageFlags.Ephemeral;
        }
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(response).catch(() => {});
        } else {
          await interaction.reply(response).catch(() => {});
        }
      }
      return;
    }

    const isComponent = interaction.isButton()
      || interaction.isAnySelectMenu()
      || interaction.isModalSubmit();
    if (!isComponent) return;

    const component = [...(client.components || new Map()).values()]
      .find((handler) => handler.customId === interaction.customId
        || (handler.customIdPrefix && interaction.customId.startsWith(handler.customIdPrefix)));
    if (!component) return;
    if (!await checkInteractionAccess(interaction, component)) return;

    try {
      await component.execute(interaction, client);
    } catch (error) {
      console.error("[Components] Error handling " + interaction.customId + ":", error);
      const response = { content: "Đã xảy ra lỗi khi xử lý thao tác." };
      if (interaction.inGuild()) response.flags = MessageFlags.Ephemeral;
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(response).catch(() => {});
      } else {
        await interaction.reply(response).catch(() => {});
      }
    }
  }
};
