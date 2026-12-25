import { describe, expect, it } from "vitest";
import { isGuessablePin } from "../src/lib/pin";
import { normalizeEthiopianPhone } from "../src/lib/phone";
import { api, as } from "./helpers";

let counter = 0;
/** A fresh, valid number per test so tests don't collide. */
const newPhone = () => `09${String(10_000_000 + ++counter * 7919).slice(-8)}`;
const newEmail = () => `phone-user-${Date.now()}-${++counter}@example.com`;

async function registerByPhone(phone = newPhone(), password = "secret-pass") {
  const res = await api().post("/api/auth/phone/register").send({ name: "Abebe Kebede", phone, email: newEmail(), password });
  expect(res.status).toBe(201);
  return { phone, password, token: res.body.token as string, user: res.body.user };
}

async function setPin(token: string, pin = "2580") {
  const res = await api().post("/api/auth/pin").set(as(token)).send({ pin, label: "Test phone" });
  expect(res.status).toBe(201);
  return res.body as { deviceId: string; deviceSecret: string; name: string; hint: string };
}

const unlock = (device: { deviceId: string; deviceSecret: string }, pin: string) =>
  api().post("/api/auth/pin/unlock").send({ ...device, pin });

describe("phone numbers", () => {
  it("accepts the ways Ethiopians write mobile numbers", () => {
    for (const v of ["0911234567", "0911 234 567", "911234567", "+251911234567", "251-911-234-567"]) {
      expect(normalizeEthiopianPhone(v)).toBe("+251911234567");
    }
    expect(normalizeEthiopianPhone("0712345678")).toBe("+251712345678");
  });

  it("rejects landlines, short numbers and other countries", () => {
    for (const v of ["0111234567", "09112345", "+254711234567", "hello"]) {
      expect(normalizeEthiopianPhone(v)).toBeNull();
    }
  });
});

describe("phone sign-up and sign-in", () => {
  it("registers with a phone number and signs in with any spelling of it", async () => {
    const { user, password } = await registerByPhone("0922 111 333");
    expect(user).toMatchObject({ name: "Abebe Kebede", role: "customer", loginPhone: "+251922111333" });
    expect(user.passwordHash).toBeUndefined();

    const res = await api().post("/api/auth/phone/login").send({ phone: "+251 922 111 333", password });
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it("refuses a number that's already registered, however it's written", async () => {
    await registerByPhone("0933444555");
    const again = await api()
      .post("/api/auth/phone/register")
      .send({ name: "Someone Else", phone: "933444555", email: newEmail(), password: "another-pass" });
    expect(again.status).toBe(409);
  });

  it("gives the same answer for a wrong password and an unknown number", async () => {
    const { phone } = await registerByPhone();
    const wrong = await api().post("/api/auth/phone/login").send({ phone, password: "not-it-at-all" });
    const unknown = await api().post("/api/auth/phone/login").send({ phone: "0999000111", password: "whatever1" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it("rejects bad numbers and short passwords", async () => {
    const post = (body: object) => api().post("/api/auth/phone/register").send(body);
    expect((await post({ name: "Abebe", phone: "12345", email: newEmail(), password: "secret-pass" })).status).toBe(400);
    expect((await post({ name: "Abebe", phone: newPhone(), email: newEmail(), password: "short" })).status).toBe(400);
  });

  it("needs an email (for password resets) that no other account uses", async () => {
    const post = (body: object) => api().post("/api/auth/phone/register").send(body);
    expect((await post({ name: "Abebe", phone: newPhone(), password: "secret-pass" })).status).toBe(400);
    const taken = await post({
      name: "Abebe",
      phone: newPhone(),
      email: "customer@addiscompass.et",
      password: "secret-pass",
    });
    expect(taken.status).toBe(409);
    expect(taken.body.message).toMatch(/email/i);
  });
});

describe("device PIN", () => {
  it("refuses PINs that are easy to guess", async () => {
    expect(["0000", "7777", "1234", "9876", "3456"].every(isGuessablePin)).toBe(true);
    expect(["2580", "1397", "4071"].some(isGuessablePin)).toBe(false);

    const { token } = await registerByPhone();
    expect((await api().post("/api/auth/pin").set(as(token)).send({ pin: "1234" })).status).toBe(400);
    expect((await api().post("/api/auth/pin").set(as(token)).send({ pin: "12a4" })).status).toBe(400);
    expect((await api().post("/api/auth/pin").set(as(token)).send({ pin: "25801" })).status).toBe(400);
  });

  it("needs a signed-in user to set a PIN", async () => {
    expect((await api().post("/api/auth/pin").send({ pin: "2580" })).status).toBe(401);
  });

  it("signs in on the device with the PIN", async () => {
    const { token, user, phone } = await registerByPhone();
    const device = await setPin(token);
    expect(device.name).toBe("Abebe Kebede");
    expect(device.hint).toContain(phone.slice(-2));
    expect(device.hint).not.toContain(phone.slice(1, 9));

    const res = await unlock(device, "2580");
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
    expect((await api().get("/api/auth/me").set(as(res.body.token))).status).toBe(200);
  });

  it("doesn't work without this device's secret", async () => {
    const { token } = await registerByPhone();
    const device = await setPin(token);
    const res = await unlock({ deviceId: device.deviceId, deviceSecret: "x".repeat(43) }, "2580");
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("pin_device_unknown");
  });

  it("counts down wrong PINs, resets on success, and forgets the device at the limit", async () => {
    const { token } = await registerByPhone();
    const device = await setPin(token);

    const first = await unlock(device, "1111");
    expect(first.status).toBe(401);
    expect(first.body).toMatchObject({ code: "invalid_pin", attemptsLeft: 4 });

    expect((await unlock(device, "2580")).status).toBe(200); // resets the count

    for (const left of [4, 3, 2, 1]) {
      expect((await unlock(device, "1111")).body.attemptsLeft).toBe(left);
    }
    expect((await unlock(device, "1111")).body.code).toBe("pin_locked");
    // Even the right PIN no longer works.
    expect((await unlock(device, "2580")).body.code).toBe("pin_device_unknown");
  });

  it("stops working after logging out everywhere", async () => {
    const { token } = await registerByPhone();
    const device = await setPin(token);
    expect((await api().post("/api/auth/logout-all").set(as(token))).status).toBe(204);
    expect((await unlock(device, "2580")).body.code).toBe("pin_device_unknown");
  });

  it("replaces the device's old PIN and can be turned off", async () => {
    const { token } = await registerByPhone();
    const old = await setPin(token, "2580");
    const res = await api()
      .post("/api/auth/pin")
      .set(as(token))
      .send({ pin: "1397", replaceDeviceId: old.deviceId });
    const current = res.body;
    expect((await unlock(old, "2580")).body.code).toBe("pin_device_unknown");
    expect((await unlock(current, "1397")).status).toBe(200);

    expect((await api().post("/api/auth/pin/forget").send(current)).status).toBe(204);
    expect((await unlock(current, "1397")).body.code).toBe("pin_device_unknown");
  });

  it("works for email accounts too", async () => {
    const reg = await api()
      .post("/api/auth/register")
      .send({ name: "Email User", email: `pin-${Date.now()}@example.com`, password: "secret-pass" });
    const device = await setPin(reg.body.token);
    expect(device.hint).toMatch(/@example\.com$/);
    expect((await unlock(device, "2580")).status).toBe(200);
  });
});
