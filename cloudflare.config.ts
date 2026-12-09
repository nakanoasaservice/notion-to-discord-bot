/**
 * Project configuration for the Cloudflare CLI (`cf`).
 * https://developers.cloudflare.com/cf/projects/cloudflare-config/
 */
import { bindings, defineConfig } from "cf/config";

// Importing the module (instead of naming its path) lets `cf` type
// `exports` and `ctx.exports` from what src/index.ts really exports.
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "notion-to-discord-bot",
    compatibilityDate: "2025-12-17",
    entrypoint,
    observability: {
      enabled: true,
    },
    // The generator page (index.html + src/client.tsx) is built by Vite and
    // served for every GET path, so a generated URL opens the form pre-filled.
    assets: {
      notFoundHandling: "single-page-application",
    },
    // Run close to Discord's API rather than close to Notion's sender.
    placement: { mode: "smart" },

    /**
     * Bindings, inline values and secrets go under `env`, built with the
     * `bindings` helpers from "cf/config". Run `pnpm cf-typegen` afterwards.
     * https://developers.cloudflare.com/cf/projects/cloudflare-config/#declare-bindings
     */
    env: {
      // The Discord bot's token. Its value is set outside this file:
      // `.dev.vars` locally, a Worker secret in production.
      DISCORD_BOT_TOKEN: bindings.secret(),
    },
  },
});
