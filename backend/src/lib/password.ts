import bcrypt from "bcryptjs";

const PLACEHOLDER_HASH = "replace-with-bcrypt-hash";

export function needsPasswordReset(hash: string | undefined): boolean {
  if (!hash || hash === PLACEHOLDER_HASH) return true;
  return !/^\$2[aby]\$\d{2}\$/.test(hash);
}

export async function safePasswordMatch(password: string, hash: string | undefined): Promise<boolean> {
  if (!hash || needsPasswordReset(hash)) return false;
  try {
    return bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}
