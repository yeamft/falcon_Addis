import { describe, expect, it } from "vitest";
import { api, as, demo } from "./helpers";

describe("auth", () => {
  it("logs in and returns the user's organizations, never the password hash", async () => {
    const res = await api()
      .post("/api/auth/login")
      .send({ email: "BUSINESS@addiscompass.et", password: "business123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf("string");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.organizations).toEqual([
      expect.objectContaining({ slug: "bole-hospitality", role: "owner" }),
    ]);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const wrong = await api().post("/api/auth/login").send({ email: "admin@addiscompass.et", password: "nope" });
    const unknown = await api().post("/api/auth/login").send({ email: "ghost@example.com", password: "nope" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it("registers a customer and rejects duplicates and weak passwords", async () => {
    const ok = await api()
      .post("/api/auth/register")
      .send({ name: "New Person", email: "new@example.com", password: "long-enough" });
    expect(ok.status).toBe(201);
    expect(ok.body.user.role).toBe("customer");

    const dup = await api()
      .post("/api/auth/register")
      .send({ name: "New Person", email: "NEW@example.com", password: "long-enough" });
    expect(dup.status).toBe(409);

    const weak = await api().post("/api/auth/register").send({ name: "Weak", email: "weak@example.com", password: "123" });
    expect(weak.status).toBe(400);
  });

  it("rejects missing and forged tokens", async () => {
    expect((await api().get("/api/auth/me")).status).toBe(401);
    expect((await api().get("/api/auth/me").set(as("not.a.token"))).status).toBe(401);
  });

  it("logout-all invalidates existing tokens", async () => {
    await api().post("/api/auth/register").send({ name: "Leaver", email: "leaver@example.com", password: "long-enough" });
    const token = (await api().post("/api/auth/login").send({ email: "leaver@example.com", password: "long-enough" })).body.token;
    expect((await api().get("/api/auth/me").set(as(token))).status).toBe(200);
    expect((await api().post("/api/auth/logout-all").set(as(token))).status).toBe(204);
    expect((await api().get("/api/auth/me").set(as(token))).status).toBe(401);
  });

  it("keeps admin routes for admins", async () => {
    expect((await api().get("/api/admin/dashboard").set(as(await demo.customer()))).status).toBe(403);
    const res = await api().get("/api/admin/dashboard").set(as(await demo.admin()));
    expect(res.status).toBe(200);
    expect(res.body.stats.organizations).toBe(2);
  });
});
