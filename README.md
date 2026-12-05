# Yuki Bot

A private, modular Discord bot built with Node.js and discord.js v14.

## Requirements

- Node.js 22.12.0 or newer
- A Discord Application and Bot
- A private Discord server where Yuki is installed

## Environment variables

Create a local `.env` file or configure these variables in the hosting provider:

- `DISCORD_TOKEN`: Bot token. Keep this secret.
- `CLIENT_ID`: Discord Application ID.
- `GUILD_ID`: The one server where Yuki is allowed to run and where slash commands are registered.
- `OWNER_ID`: The Discord user ID allowed to operate owner-only commands.

Never commit `.env` or share the bot token in chat, screenshots, or source code. Use `.env.example` as a template.

## Install and run

```bash
npm install
npm run deploy-commands
npm start
```

## Project structure

- `src/commands/`: Slash commands, grouped by category. Each command has its own file.
- `src/events/`: Discord event handlers.
- `src/handlers/`: Command, component, and event loading.
- `src/components/`: Button, select menu, and modal handlers.
- `src/utils/`: Shared utilities and access control.
- `config/`: Non-secret project configuration.

Command and component handlers are private to the configured owner by default. A handler must explicitly set `ownerOnly: false` to be usable by other members.

## Notes

Slash commands are registered to the configured guild, not globally. This makes development updates available in the test server without waiting for global command propagation.
