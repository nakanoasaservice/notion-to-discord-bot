# AGENTS.md

## Project

A Cloudflare Worker (Hono) that receives Notion automation webhooks and posts them to a Discord channel as embeds via a Discord bot. The landing page is also a webhook URL generator.

- `src/index.ts`: Worker entry, Hono routes, and Discord API calls
- `src/formatter.ts`: Notion property → Discord text formatting
- `src/client.tsx`: Landing page / URL generator UI (`hono/jsx/dom`, state in `hono/jsx/signal` signals), served as an SPA
- `cloudflare.config.ts`: Cloudflare CLI (`cf`) configuration
- `test/`: Tests that run in the Workers runtime

Sister project: [Notion to Discord Relay](https://notion-to-discord-relay.naas.workers.dev/) works with a Discord Webhook URL instead of a bot.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm run dev         # Local development
pnpm run check       # Format, lint, and type check (Vite+)
pnpm run check:fix   # Auto-fix formatting and lint issues
pnpm run test        # Run tests
pnpm run build       # Build
pnpm run cf-typegen  # Regenerate Worker binding types (.cloudflare/types, not committed)
```

Run `pnpm run check` and `pnpm run test` before committing.

## Cloudflare Workers

Your knowledge of Cloudflare APIs and limits may be outdated. Check current docs before any Cloudflare task: `pnpm exec cf docs search "<question>"`.

This project uses the Cloudflare CLI (`cf`), not Wrangler. Configuration lives in `cloudflare.config.ts`. Find commands with `pnpm exec cf cli search "<task>"`.

<!-- hono-cli:start -->

## Hono CLI

- Verify changes with Hono CLI instead of a browser or curl: `pnpm exec hono request <path>`, `pnpm exec hono batch -` for flows. Run `pnpm exec hono --help` first.
- `c.env` has the local bindings (KV, D1, R2, vars). Keep the default `vite` runtime: `--runtime workerd` does not support `cloudflare.config.ts` yet.
- A `POST /:discordChannelId` request really calls Discord with the token in `.dev.vars`. Use a made-up channel ID unless a real message is intended.

<!-- hono-cli:end -->

## Conventions

- Import from `vite-plus`, not `vite` (enforced by lint).
- The URL is the configuration: the channel ID is in the path and `title` is a query parameter. Don't add server-side state.
- `DISCORD_BOT_TOKEN` is the only required secret. It is declared in `cloudflare.config.ts` and read from `.dev.vars` locally. Never log it.

## Language

Write issues, pull requests, and commit messages in English.
