# Yuki Bot

A modular Discord bot built with Node.js and discord.js v14.

## Requirements

- Node.js 22.12.0 or newer
- A Discord Application and Bot
- A Discord server where Yuki is installed

## Environment variables

Configure these variables in the hosting provider:

- \`DISCORD_TOKEN\`: Bot token. Keep this secret.
- \`CLIENT_ID\`: Discord Application ID.
- \`GUILD_ID\`: Primary server used for private commands.
- \`OWNER_ID\`: Discord user ID allowed to operate private commands.
- \`YUKI_DATA_DIR\`: Persistent directory for runtime settings. FadeHost uses \`/data/yuki\`.
- \`YUKI_ENABLE_USER_INSTALL\`: Set to \`true\` only after enabling User Install in Discord Developer Portal.

Never commit \`.env\` or share the bot token in chat, screenshots, or source code.

## Install and run

\`\`\`bash
npm install
npm run deploy-commands
npm start
\`\`\`

## Command scopes and visibility

Every command must declare \`visibility: "public"\` or \`visibility: "private"\`.

- Public commands are registered globally only. They appear in every server where Yuki is installed.
- Private commands are registered in \`GUILD_ID\` only. They use default permissions \`0\` and the interaction handler additionally checks \`OWNER_ID\`.
- This split prevents one public command from appearing twice due to simultaneous Global and Guild registrations.
- Global commands with \`dmEnabled: true\` are available in DMs with Yuki's bot user when the user and bot share a mutual server.
- Public commands may opt into User Install with \`userInstallEnabled: true\`. To activate it, enable User Install in Developer Portal, add \`applications.commands\` as the User Install scope, set \`YUKI_ENABLE_USER_INSTALL=true\` on FadeHost, then redeploy.
- Commands with \`privateChannelEnabled: true\` can also be used in DMs/group DMs after User Install is enabled.
- Private commands are not registered in DMs.

## Welcome and goodbye

The private \`/welcome\` command configures automatic messages when members join or leave:

- \`/welcome set\`: Configure the welcome channel and message.
- \`/welcome test\`, \`/welcome status\`, \`/welcome disable\`.
- \`/welcome leave-set\`: Configure the goodbye channel and message.
- \`/welcome leave-test\`, \`/welcome leave-status\`, \`/welcome leave-disable\`.

Templates support \`{user}\`, \`{username}\`, \`{server}\`, and \`{memberCount}\`.
Welcome and goodbye configuration is stored as JSON in \`YUKI_DATA_DIR\` so it remains separate from the Git checkout.

## Project structure

- \`src/commands/\`: Slash commands, grouped by category; one command per file.
- \`src/events/\`: Discord event handlers.
- \`src/handlers/\`: Command, component, and event loading.
- \`src/components/\`: Button, select menu, and modal handlers.
- \`src/utils/\`: Shared utilities and access control.
- \`config/\`: Non-secret project configuration.
- \`scripts/\`: Syntax and command validation.

Run \`npm run check\` before deployment.
