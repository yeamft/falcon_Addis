import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      NODE_ENV: "test",
      PGLITE_DIR: "memory",
      DATABASE_URL: "",
      UPLOAD_DIR: ".test-uploads",
      // Tests never touch real storage, whatever .env says.
      SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      // Tests use their own keys and a fake sender.
      VAPID_PUBLIC_KEY: "BGtkbcjrO12YMoDuq2sCQeHlu47uPx3SHTgFKZFYiBW8Qr0D9vgyZSZPdw6_4ZFEI9Snk1VEAj2qTYI1I1YxBXE",
      VAPID_PRIVATE_KEY: "I0_d0vnesxbBSUmlDdOKibGo6vEXRO-Vu88QlSlm5j0",
      VAPID_SUBJECT: "https://example.com",
      TELEGRAM_BOT_TOKEN: "123456:test-bot-token",
    },
    setupFiles: ["./test/setup.ts"],
    // One embedded database per test file; files run in separate workers.
    pool: "forks",
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
