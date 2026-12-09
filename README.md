# Notion to Discord Bot

> Forward Notion webhook events to Discord channels as beautifully formatted embeds.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Fnakanoasaservice%2Fnotion-to-discord-bot)

🤖 Using an AI assistant? Point it at [`/llms.txt`](https://notion-to-discord-bot.naas.workers.dev/llms.txt) — it describes how to build the URL for Notion from a Discord channel ID.

A lightweight Cloudflare Worker that bridges Notion and Discord. Set up an automation in Notion to send a webhook when a database entry is created or updated, and this bot will format the page properties and post them to your Discord channel as a rich embed — complete with a direct link back to the Notion page.

- 🔄 **Real-time**: Notion automation triggers → Discord message, instantly.
- 🎨 **Rich embeds**: All major property types formatted beautifully.
- 🔗 **Direct links**: Every embed includes an "Open in Notion" button.
- ⚙️ **URL-based config**: Webhook URL = settings page. No account needed.
- 🚀 **Serverless**: Runs on Cloudflare Workers — zero maintenance.

> [!TIP]
> **Don't want to invite a bot?** Try our sister project [Notion to Discord Relay](https://notion-to-discord-relay.naas.workers.dev/). It posts to Discord using a channel's Webhook URL, so there's no need to add a bot to your server.

## Quick Start

1. **Invite the bot** to your Discord server: [Click here to authorize](https://discord.com/oauth2/authorize?client_id=1314524073170042962&permissions=2048&integration_type=0&scope=bot)

2. **Get your Channel ID**: Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode), then right-click the channel you want notifications in and select "Copy Channel ID".

3. **Generate your webhook URL**: Open [notion-to-discord-bot.naas.workers.dev](https://notion-to-discord-bot.naas.workers.dev), enter the Channel ID and an optional title, then copy the generated URL.

4. **Configure Notion**: In your Notion database, go to Settings → Automations → New action → Send webhook, and paste the URL.

That's it. When Notion triggers the webhook, the bot will post a formatted embed to your channel.

## URL as Configuration

The webhook URL is also a settings page. Every parameter is encoded in the URL itself:

```
https://notion-to-discord-bot.naas.workers.dev/1234567890123456789?title=Task%20Updates
```

If you need to check or change your settings later, just open the URL in a browser — the form will load pre-filled with your current values. Edit the fields, and the URL updates live. Copy the new URL and replace the one in Notion.

No account, no stored state. Everything lives in the URL.

**URL parameters:**

- `{DISCORD_CHANNEL_ID}` (path, required): The Discord channel to post to.
- `title` (query, optional): Custom title shown at the top of the embed. Defaults to the Notion page title.

## Self-Hosting

If you want your own private instance with a custom domain or your own Discord bot token:

### One-Click Deploy

Click the **"Deploy to Cloudflare"** button at the top of this page and follow the instructions. When prompted for secret variables, enter your Discord Bot Token as `DISCORD_BOT_TOKEN`.

### Manual Deploy

```bash
git clone https://github.com/nakanoasaservice/notion-to-discord-bot.git
cd notion-to-discord-bot
pnpm install
cp .dev.vars.example .dev.vars   # then set DISCORD_BOT_TOKEN in .dev.vars
pnpm run deploy --secrets-file .dev.vars
```

`--secrets-file` uploads the token as a Worker secret together with the deploy. `.dev.vars` is also what `pnpm run dev` reads, and it is ignored by git.

> You'll need to create your own Discord Application and Bot at the [Discord Developer Portal](https://discord.com/developers/applications) to get a Bot Token.

## Supported Notion Properties

- **Text**: Title, Rich Text, URL, Email, Phone Number
- **Select**: Select, Multi-select, Status
- **Date**: Date, Created Time, Last Edited Time
- **People**: People, Created By, Last Edited By
- **Numbers**: Number, Formula (number)
- **Boolean**: Checkbox, Formula (boolean)
- **Relations**: Relation, Rollup
- **Files**: Files (internal & external)
- **Other**: Unique ID, Verification, Button

## Development

Requires Node.js and [pnpm](https://pnpm.io/). With [mise](https://mise.jdx.dev/), `mise install` sets up the versions pinned in [mise.toml](mise.toml). Otherwise, run `corepack enable` to use the pnpm version pinned in `packageManager` in [package.json](package.json).

```bash
pnpm install
cp .dev.vars.example .dev.vars   # then set DISCORD_BOT_TOKEN in .dev.vars
pnpm run dev
```

| Command                   | Description                          |
| ------------------------- | ------------------------------------ |
| `pnpm run dev`            | Start local dev server (worker + UI) |
| `pnpm run build`          | Build worker + static assets         |
| `pnpm run deploy`         | Deploy to Cloudflare Workers         |
| `pnpm run deploy:preview` | Deploy a Worker Preview              |
| `pnpm run test`           | Run tests (in the Workers runtime)   |
| `pnpm run check`          | Lint, format and type check          |
| `pnpm run check:fix`      | Auto-fix lint and format issues      |
| `pnpm run cf-typegen`     | Generate Cloudflare binding types    |

**Project structure:**

- `src/index.ts` — Main Hono application & Discord integration
- `src/formatter.ts` — Notion property formatting logic
- `src/client.tsx` — Client-side webhook URL generator UI (`hono/jsx/dom` with signals)
- `cloudflare.config.ts` — Cloudflare CLI (`cf`) configuration

### Configuration

The project is developed, built and deployed with the [Cloudflare CLI (`cf`)](https://developers.cloudflare.com/cf/), configured in [cloudflare.config.ts](cloudflare.config.ts). The toolchain is [Vite+](https://viteplus.dev/): Oxlint, Oxfmt and type checking via `vp check`, Vitest via `vp test`.

Types for `Env` are generated into `.cloudflare/types` (not committed) by `pnpm run dev`, `pnpm run build` and `pnpm run cf-typegen`.

### Previews

[Worker Previews](https://developers.cloudflare.com/workers/previews/) are isolated copies of the Worker with their own URL. `pnpm run deploy:preview` deploys one named after the current branch.

To create Previews for pull requests automatically, connect the repository with [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), enable Preview Builds, and set the preview command to `npx cf previews deploy`. Preview URLs are public unless you protect them with Cloudflare Access.

### Runtime versions

`package.json` is the source of truth for development Node.js (`devEngines.runtime`) and pnpm (`packageManager`). The major versions in `mise.toml` only bootstrap the environment. Install the [global Vite+ CLI](https://viteplus.dev/guide/global-cli) with environment management enabled, then use `vp install --frozen-lockfile` and `vp run <script>` to run with the declared versions. `pnpm` commands also use them when the Vite+ shims are active. The project-local CLI alone does not switch Node.js versions.

CI reads the same manifest automatically. pnpm runtime management is disabled so it does not override Vite+'s selection.

## Contributing

Contributions are welcome. Please feel free to submit a Pull Request.

## Acknowledgments

Built with [Hono](https://hono.dev/), powered by [Cloudflare Workers](https://workers.cloudflare.com/).
