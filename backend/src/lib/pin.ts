import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const PIN_PATTERN = /^\d{4}$/;
/** Wrong PINs in a row before the device must sign in with phone and password again. */
export const MAX_PIN_ATTEMPTS = 5;

/** PINs anyone would try first: one digit repeated, or a run like 1234 or 9876. */
export function isGuessablePin(pin: string): boolean {
  if (/^(\d)\1{3}$/.test(pin)) return true;
  const steps = [1, 2, 3].map((i) => Number(pin[i]) - Number(pin[i - 1]));
  return steps.every((d) => d === 1) || steps.every((d) => d === -1);
}

export function newDeviceSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function hashDeviceSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function deviceSecretMatches(secret: string, storedHash: string): boolean {
  const a = Buffer.from(hashDeviceSecret(secret), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
