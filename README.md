# Yuki Bot

A modular Discord bot built with Node.js and discord.js v14.

## Requirements

- Node.js 22.12.0 or newer
- A Discord Application and Bot
- A Discord server where Yuki is installed

## Environment variables

Configure these variables in the hosting provider:

- DISCORD_TOKEN: Bot token. Keep this secret.
- CLIENT_ID: Discord Application ID.
- GUILD_ID: Primary server used for private commands.
- OWNER_ID: Discord user ID allowed to operate private commands.
- YUKI_DATA_DIR: Persistent directory for runtime data. FadeHost uses /data/yuki.
- YUKI_ENABLE_USER_INSTALL: Set to true only after enabling User Install in Discord Developer Portal.

Never commit .env or share the bot token in chat, screenshots, or source code.

## Install and run

    npm install
    npm run deploy-commands
    npm start

## Command visibility

Every command declares visibility as public or private.

- Public commands are registered globally and are available in servers where Yuki is installed.
- Private information and owner commands are registered only in GUILD_ID.
- Private replies are forced to be ephemeral by the interaction handler.
- Public server-configuration commands require the Manage Server permission at runtime.
- The old /welcome command has been replaced by the Embed Template and Greet/Leave commands.

## Embed Template system

Each server can create up to 100 reusable Embed Templates.

- /create embed name:wlc: Create a template and open its preview editor.
- Preview buttons open Discord modal forms for basic information, author, footer and images.
- /embed list: List saved templates.
- /embed delete name:wlc: Delete a template unless it is still referenced by a Greet or Leave message.

Templates support title, description, HEX color, author name/URL/icon, footer text/icon, thumbnail and main image.

Placeholders supported in embed fields and message text:
- {user}
- {username}
- {server}
- {memberCount}

Embed references use {embed:name}, for example {embed:wlc}.

## Greet and Leave

Use /set greet msg and /set greet channel to configure join messages.
Use /set leave msg and /set leave channel to configure leave messages.

The Greet message supports an optional dm boolean or the {dm} marker to send a second copy to the joining member. DM delivery depends on the member's privacy settings. Leave messages do not support DM because the member has already left the server.

Before saving, Yuki checks that every {embed:name} reference exists. Unknown names are rejected and the previous setting remains unchanged.

## Runtime data

Embed templates and Greet/Leave settings are stored separately from source code:

- /data/yuki/embeds.json
- /data/yuki/greetings.json

These files live on FadeHost's persistent data volume and survive redeploys. They are runtime data, not GitHub source files; storing user-created settings in the code repository would require a repository write token on the running bot.

## Project structure

- src/commands/: Slash commands, grouped by category; one command per file.
- src/components/: Button, select menu and modal handlers.
- src/events/: Discord event handlers.
- src/handlers/: Command, component and event loading.
- src/utils/: Stores, rendering and shared utilities.
- scripts/: Syntax and behavioral checks.

Run npm run check before deployment.
