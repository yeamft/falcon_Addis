/**
 * Ethiopian mobile numbers in the forms people type them — 0911 234 567, 911234567,
 * +251 911 234 567, 251-911-234-567 — as +2519XXXXXXXX (Ethio Telecom) or +2517XXXXXXXX
 * (Safaricom). Returns null for anything else.
 */
export function normalizeEthiopianPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  const local = digits.startsWith("251") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[79]\d{8}$/.test(local) ? `+251${local}` : null;
}

/** "+251 91 *** **67": enough for the owner to recognise, not enough to call. */
export function maskPhone(phone: string): string {
  return `${phone.slice(0, 4)} ${phone.slice(4, 6)} *** **${phone.slice(-2)}`;
}
