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
- Commands that change server configuration require Manage Server permission or the bot owner.

## Embed Template commands

- /embed create: Create an Embed Template and open the preview editor.\n- /list (type: command): List public commands and, for the bot owner, private commands.\n- /list (type: Placeholder): List all supported placeholders.
- /embed list: List saved Embed Templates.
- /embed show: Show an ephemeral preview of a saved Embed.
- /embed test: Send a saved Embed into the current channel.
- /embed edit: Reopen the four-button editor for an existing Embed.
- /embed delete: Delete an Embed that is not referenced by Greet or Leave.
- /embed field add: Add a field to an Embed.
- /embed field remove: Remove a field by its one-based index.
- /embed field clear: Remove all fields from an Embed.

The editor keeps exactly four buttons: one full-width basic-information button, then Author, Footer and Images in a second row. Discord determines button sizing; the first row contains one button and the second row contains three equal-width buttons.

Basic information includes title, description, HEX color and title URL. Timestamp is configured in the Footer modal and is rendered in Discord's embed footer area. Author, Footer, Thumbnail and Image have their own modal forms.

Discord supports up to 25 fields per embed. The API also limits total text length and the individual title, description, field, author and footer sizes. The bot validates the final Embed through discord.js before sending.

## Placeholders

User:
- {user}: mention the member.
- {user_name}, {user_tag}, {username}: username.
- {user_id}: Discord user ID.
- {user_avatar}, {avatar_user}: avatar URL.
- {user_nick}: server nickname or display name.
- {user_joindate}: server join date.
- {user_createdate}: Discord account creation date.
- {user_displaycolor}: member display color.
- {user_boostsince}: boost start date, or Không Boost.

Server:
- {server_name}, {server}: server name.
- {server_id}: server ID.
- {server_icon}, {avatar_server}: server icon URL.
- {server_membercount}: member count.
- {server_membercount_ordinal}: ordinal member count.
- {server_rolecount}: cached role count.
- {server_channelcount}: cached channel count.
- {server_owner}, {server_owner_id}: server owner mention and ID.
- {server_createdate}: server creation date.
- {server_boostlevel}, {server_boostcount}: server boost level and count.

Time:
- {date}: current date in Vietnam time.
- {time}: current time in Vietnam time.
- {datetime}: current date and time in Vietnam time.
- {newline}: line break.

Embed references use {embed:name}, for example {embed:wlc}. Placeholders are resolved when the message is rendered, including user and server image URLs.

## Greet and Leave

- /set greet msg: Set the message for member joins.
- /set greet channel: Set the channel for member joins.
- /test greet: Send a test using the command user as the sample member.
- /set leave msg: Set the message for member departures.
- /set leave channel: Set the channel for member departures.
- /test leave: Send a test using the command user as the sample member.

Greet supports an optional DM boolean. DM delivery depends on the recipient's privacy settings. The test commands send to the configured channel only and do not send a DM.

Before saving, Yuki checks every {embed:name} reference. Unknown names are rejected and the previous configuration remains unchanged.

## Runtime data

Embed templates and Greet/Leave settings are stored separately from source code:

- /data/yuki/embeds.json
- /data/yuki/greetings.json

These files live on FadeHost's persistent data volume and survive redeploys. They are runtime data, not GitHub source files.

## Project structure

- src/commands/: Slash commands, grouped by category; one command per file.
- src/components/: Button, select menu and modal handlers.
- src/events/: Discord event handlers.
- src/handlers/: Command, component and event loading.
- src/utils/: Stores, rendering and shared utilities.
- scripts/: Syntax and behavioral checks.

Run npm run check before deployment.
\n\n## Command and placeholder index\n\nUse `/list` and choose `command` or `Placeholder` from the required `type` option. The Private group is fully shown only to the bot owner. Replies from `/list`, `/set greet/leave` and `/test greet/leave` are public; private owner commands remain ephemeral.\n