import bcrypt from "bcryptjs";

const ROUNDS = 11;
/** Compared against when the user doesn't exist, so timing doesn't reveal which emails are registered. */
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", ROUNDS);

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, ROUNDS);
}

export async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  const target = hash && /^\$2[aby]\$\d{2}\$/.test(hash) ? hash : DUMMY_HASH;
  try {
    const match = await bcrypt.compare(password, target);
    return match && target !== DUMMY_HASH;
  } catch {
    return false;
  }
}
