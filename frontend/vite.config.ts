// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
import { VitePWA } from "vite-plugin-pwa";
import { nitro } from "nitro/vite";

// Vercel can't run the Cloudflare Worker the default build produces (every page would 404),
// so on Vercel (which sets VERCEL=1 during builds) Nitro builds Vercel's output format
// instead. Everywhere else the Cloudflare build is unchanged.
const onVercel = Boolean(process.env.VERCEL);

export default defineConfig({
  cloudflare: onVercel ? false : undefined,
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      ...(onVercel ? [nitro()] : []),
      VitePWA({
        registerType: "autoUpdate",
        manifest: false,
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,jpg,svg,woff2}"],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/.*\.tile\.openstreetmap\.org\/.*/i,
              handler: "CacheFirst",
              options: { cacheName: "osm-tiles", expiration: { maxEntries: 200 } },
            },
          ],
        },
      }),
    ],
  },
});
