const { Events, MessageFlags } = require("discord.js");
const { checkInteractionAccess } = require("../utils/accessControl");
const { getInteractionCommandPath } = require("../utils/commandPolicy");

const POLICY_REPLY_METHODS = new Set(["reply", "deferReply", "followUp"]);

function applyResponseMode(options, responseMode) {
  const payload = typeof options === "string"
    ? { content: options }
    : { ...(options || {}) };

  let currentFlags = 0;
  if (payload.flags !== undefined && payload.flags !== null) {
    const numericFlags = Number(payload.flags);
    if (Number.isFinite(numericFlags)) currentFlags = numericFlags;
  }

  if (responseMode === "ephemeral") {
    currentFlags |= MessageFlags.Ephemeral;
  } else {
    currentFlags &= ~MessageFlags.Ephemeral;
  }

  delete payload.ephemeral;
  if (currentFlags) payload.flags = currentFlags;
  else delete payload.flags;

  return payload;
}

function createPolicyInteraction(interaction, responseMode = "public") {
  return new Proxy(interaction, {
    get(target, property) {
      if (POLICY_REPLY_METHODS.has(property)) {
        return (options, ...rest) => target[property](
          applyResponseMode(options, responseMode),
          ...rest
        );
      }

      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    }
  });
}

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    const isCommand = interaction.isChatInputCommand()
      || interaction.isUserContextMenuCommand()
      || interaction.isMessageContextMenuCommand();

    if (isCommand) {
      const command = client.commands.get(interaction.commandName);

      if (!command) {
        await interaction.reply({
          content: "Lệnh này hiện chưa được tải.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      const commandPath = getInteractionCommandPath(interaction);
      const policy = client.commandPolicy?.resolve(commandPath) || {
        access: "public",
        response: "public"
      };

      if (!await checkInteractionAccess(interaction, command, policy)) return;

      const commandInteraction = createPolicyInteraction(interaction, policy.response);

      try {
        await command.execute(commandInteraction, client);
      } catch (error) {
        console.error("[Interaction] Error in " + interaction.commandName + ":", error);
        const errorInteraction = createPolicyInteraction(interaction, "ephemeral");
        const response = {
          content: "Đã xảy ra lỗi khi thực hiện lệnh. Vui lòng thử lại sau."
        };

        if (interaction.replied || interaction.deferred) {
          await errorInteraction.followUp(response).catch(() => {});
        } else {
          await errorInteraction.reply(response).catch(() => {});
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

    const componentPath = typeof component.getPolicyPath === "function"
      ? component.getPolicyPath(interaction)
      : null;
    const policy = componentPath
      ? client.commandPolicy?.resolve(componentPath)
      : { access: "public", response: "public" };
    const activePolicy = policy || { access: "public", response: "public" };

    if (!await checkInteractionAccess(interaction, component, activePolicy)) return;

    const componentInteraction = createPolicyInteraction(interaction, activePolicy.response);

    try {
      await component.execute(componentInteraction, client);
    } catch (error) {
      console.error("[Components] Error handling " + interaction.customId + ":", error);
      const errorInteraction = createPolicyInteraction(interaction, "ephemeral");
      const response = { content: "Đã xảy ra lỗi khi xử lý thao tác." };

      if (interaction.replied || interaction.deferred) {
        await errorInteraction.followUp(response).catch(() => {});
      } else {
        await errorInteraction.reply(response).catch(() => {});
      }
    }
  }
};
