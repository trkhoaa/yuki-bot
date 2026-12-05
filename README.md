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
- \`GUILD_ID\`: Primary server used for private commands and immediate guild command updates.
- \`OWNER_ID\`: Discord user ID allowed to operate private commands.
- \`YUKI_DATA_DIR\`: Persistent directory for runtime settings. FadeHost uses \`/data/yuki\`.

Never commit \`.env\` or share the bot token in chat, screenshots, or source code.

## Install and run

\`\`\`bash
npm install
npm run deploy-commands
npm start
\`\`\`

## Command visibility

Every command must declare \`visibility: "public"\` or \`visibility: "private"\`.

- Public commands are available to members in servers where Yuki is installed and appear in \`/help\`.
- Private commands use Discord's default permission value \`0\`, are hidden from ordinary members, and are additionally restricted to \`OWNER_ID\` by the interaction handler.
- Discord administrators can still see commands with default permissions set to \`0\`; the handler rejects anyone who is not \`OWNER_ID\`.
- Every reply, defer, and follow-up from a private command is forced to be ephemeral by the interaction handler.
- Commands are registered globally and also copied to \`GUILD_ID\` so they update immediately in the primary server.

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
