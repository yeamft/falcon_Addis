import { afterEach, describe, expect, it, vi } from "vitest";

describe("Supabase Storage uploads", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("creates the public bucket once, then uploads and returns the public URL", async () => {
    vi.stubEnv("SUPABASE_URL", "https://proj.supabase.co/");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "secret-key");
    vi.resetModules();
    const calls: { url: string; method: string; headers: Record<string, string> }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init: RequestInit = {}) => {
        const method = init.method ?? "GET";
        calls.push({ url, method, headers: init.headers as Record<string, string> });
        if (method === "GET") return new Response("not found", { status: 404 });
        return new Response("{}", { status: 200 });
      }),
    );
    const { saveImage, useSupabaseStorage } = await import("../src/lib/storage");
    expect(useSupabaseStorage).toBe(true);

    const first = await saveImage(Buffer.from([1, 2, 3]), "png", "http://unused");
    expect(first.url).toMatch(/^https:\/\/proj\.supabase\.co\/storage\/v1\/object\/public\/uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/);
    await saveImage(Buffer.from([4, 5, 6]), "jpg", "http://unused");

    expect(calls.map((c) => `${c.method} ${c.url.replace(/\/\d{4}\/.*/, "/…")}`)).toEqual([
      "GET https://proj.supabase.co/storage/v1/bucket/uploads",
      "POST https://proj.supabase.co/storage/v1/bucket",
      "POST https://proj.supabase.co/storage/v1/object/uploads/…",
      "POST https://proj.supabase.co/storage/v1/object/uploads/…",
    ]);
    expect(calls[2].headers["Content-Type"]).toBe("image/png");
    expect(calls[2].headers.Authorization).toBe("Bearer secret-key");
  });

  it("reports a failed upload instead of returning a broken URL", async () => {
    vi.stubEnv("SUPABASE_URL", "https://proj.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "wrong-key");
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("Invalid key", { status: 403 })));
    const { saveImage } = await import("../src/lib/storage");
    await expect(saveImage(Buffer.from([1]), "webp", "http://unused")).rejects.toThrow(/403/);
  });
});
