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
      TELEGRAM_BOT_TOKEN: "123456:test-bot-token",
    },
    setupFiles: ["./test/setup.ts"],
    // One embedded database per test file; files run in separate workers.
    pool: "forks",
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
