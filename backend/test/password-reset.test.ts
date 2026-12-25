import { describe, expect, it } from "vitest";
import { devOutbox } from "../src/lib/mailer";
import { api, as } from "./helpers";

let counter = 0;
const newPhone = () => `09${String(20_000_000 + ++counter * 6113).slice(-8)}`;

async function newAccount(password = "old-password-1") {
  const email = `reset-${Date.now()}-${++counter}@example.com`;
  const phone = newPhone();
  const res = await api()
    .post("/api/auth/phone/register")
    .send({ name: "Selam Tesfaye", phone, email, password });
  expect(res.status).toBe(201);
  return { email, phone, password, token: res.body.token as string };
}

/** Asks for a reset and returns the code from the email. */
async function requestCode(email: string) {
  const before = devOutbox.length;
  const res = await api().post("/api/auth/password/forgot").send({ email });
  expect(res.status).toBe(200);
  const mail = devOutbox.slice(before).find((m) => m.to === email);
  expect(mail).toBeTruthy();
  return mail!.text.match(/\b(\d{6})\b/)![1];
}

const reset = (body: object) => api().post("/api/auth/password/reset").send(body);

describe("forgot password", () => {
  it("emails a code that sets a new password and signs in", async () => {
    const account = await newAccount();
    const code = await requestCode(account.email);

    const res = await reset({ email: account.email, code, password: "new-password-2" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe(account.email);

    const oldLogin = await api().post("/api/auth/phone/login").send({ phone: account.phone, password: account.password });
    expect(oldLogin.status).toBe(401);
    const newLogin = await api().post("/api/auth/phone/login").send({ phone: account.phone, password: "new-password-2" });
    expect(newLogin.status).toBe(200);
  });

  it("signs out other devices and ends PIN sign-in", async () => {
    const account = await newAccount();
    const pin = await api().post("/api/auth/pin").set(as(account.token)).send({ pin: "2580" });
    expect(pin.status).toBe(201);

    const code = await requestCode(account.email);
    expect((await reset({ email: account.email, code, password: "new-password-2" })).status).toBe(200);

    expect((await api().get("/api/auth/me").set(as(account.token))).status).toBe(401);
    const unlock = await api()
      .post("/api/auth/pin/unlock")
      .send({ deviceId: pin.body.deviceId, deviceSecret: pin.body.deviceSecret, pin: "2580" });
    expect(unlock.status).toBe(401);
    expect(unlock.body.code).toBe("pin_device_unknown");
  });

  it("answers the same for an unknown email and sends nothing", async () => {
    const before = devOutbox.length;
    const res = await api().post("/api/auth/password/forgot").send({ email: "nobody-here@example.com" });
    expect(res.status).toBe(200);
    expect(devOutbox.length).toBe(before);
    const known = await api().post("/api/auth/password/forgot").send({ email: (await newAccount()).email });
    expect(known.body).toEqual(res.body);
  });

  it("works only once, and only with the latest code", async () => {
    const account = await newAccount();
    const first = await requestCode(account.email);
    const second = await requestCode(account.email);
    if (first !== second) {
      expect((await reset({ email: account.email, code: first, password: "new-password-2" })).status).toBe(400);
    }
    expect((await reset({ email: account.email, code: second, password: "new-password-2" })).status).toBe(200);
    expect((await reset({ email: account.email, code: second, password: "new-password-3" })).status).toBe(400);
  });

  it("stops working after 5 wrong codes", async () => {
    const account = await newAccount();
    const code = await requestCode(account.email);
    const wrong = code === "000000" ? "111111" : "000000";
    const answers = [];
    for (let i = 0; i < 5; i++) answers.push(await reset({ email: account.email, code: wrong, password: "new-password-2" }));
    expect(answers.slice(0, 4).every((r) => r.body.code === "invalid_reset_code")).toBe(true);
    expect(answers[4].body.code).toBe("reset_locked");
    expect((await reset({ email: account.email, code, password: "new-password-2" })).status).toBe(400);
  });

  it("checks the code format and the new password", async () => {
    const account = await newAccount();
    const code = await requestCode(account.email);
    expect((await reset({ email: account.email, code: "12ab56", password: "new-password-2" })).status).toBe(400);
    expect((await reset({ email: account.email, code, password: "short" })).status).toBe(400);
  });
});

describe("account email", () => {
  it("can be added or changed, but not to one another account uses", async () => {
    const account = await newAccount();
    const taken = await api().patch("/api/me").set(as(account.token)).send({ email: "customer@addiscompass.et" });
    expect(taken.status).toBe(409);
    const fresh = `changed-${Date.now()}@example.com`;
    const ok = await api().patch("/api/me").set(as(account.token)).send({ email: fresh.toUpperCase() });
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe(fresh);
  });
});
