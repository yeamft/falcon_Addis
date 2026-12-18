import { describe, expect, it } from "vitest";
import { signTelegramInitData, verifyTelegramInitData } from "../src/lib/telegram";
import { api, as } from "./helpers";

const TOKEN = "123456:test-bot-token";
const now = () => String(Math.floor(Date.now() / 1000));
const launch = (user: object, extra: Record<string, string> = {}, token = TOKEN) =>
  signTelegramInitData({ auth_date: now(), query_id: "AAE", user: JSON.stringify(user), ...extra }, token);

describe("Telegram sign-in", () => {
  it("verifies Telegram's signature and rejects tampering, other bots and old data", () => {
    const data = launch({ id: 42, first_name: "Abebe" }, { start_param: "place_tomoca" });
    expect(verifyTelegramInitData(data, TOKEN)?.startParam).toBe("place_tomoca");
    expect(verifyTelegramInitData(data.replace("Abebe", "Mallory"), TOKEN)).toBeNull();
    expect(verifyTelegramInitData(data, "999:other-bot")).toBeNull();
    const old = signTelegramInitData(
      { auth_date: String(Math.floor(Date.now() / 1000) - 2 * 86400), user: JSON.stringify({ id: 42, first_name: "A" }) },
      TOKEN,
    );
    expect(verifyTelegramInitData(old, TOKEN)).toBeNull();
    expect(verifyTelegramInitData("hash=abc", TOKEN)).toBeNull();
  });

  it("creates a customer on first launch and signs the same person in afterwards", async () => {
    const user = { id: 777001, first_name: "Selam", last_name: "Bekele", username: "selam_b" };
    const first = await api().post("/api/auth/telegram").send({ initData: launch(user, { start_param: "event_timket-2027" }) });
    expect(first.status).toBe(200);
    expect(first.body.user).toMatchObject({ name: "Selam Bekele", role: "customer", telegramUsername: "selam_b" });
    expect(first.body.user.email).toBeUndefined();
    expect(first.body.startParam).toBe("event_timket-2027");

    const again = await api().post("/api/auth/telegram").send({ initData: launch({ ...user, username: "selam_new" }) });
    expect(again.body.user.id).toBe(first.body.user.id);
    expect(again.body.user.telegramUsername).toBe("selam_new");

    const me = await api().get("/api/auth/me").set(as(again.body.token));
    expect(me.status).toBe(200);
    expect(me.body.user.id).toBe(first.body.user.id);
  });

  it("refuses forged data", async () => {
    const forged = launch({ id: 1, first_name: "Admin" }, {}, "999:not-our-bot");
    expect((await api().post("/api/auth/telegram").send({ initData: forged })).status).toBe(401);
  });

  it("lets a Telegram-only account delete itself without a password, but not change one", async () => {
    const res = await api().post("/api/auth/telegram").send({ initData: launch({ id: 777002, first_name: "Dawit" }) });
    const token = res.body.token as string;
    const change = await api()
      .post("/api/auth/change-password")
      .set(as(token))
      .send({ currentPassword: "x", newPassword: "long-enough-1" });
    expect(change.status).toBe(400);
    expect((await api().delete("/api/me").set(as(token)).send({})).status).toBe(204);
  });
});
