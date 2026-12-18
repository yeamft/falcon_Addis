/** An error with an HTTP status and a message that is safe to show the client. */
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new AppError(404, `${what} not found`, "not_found");
export const forbidden = (message = "Forbidden") => new AppError(403, message, "forbidden");
export const conflict = (message: string) => new AppError(409, message, "conflict");
export const badRequest = (message: string) => new AppError(400, message, "bad_request");

/** Postgres error code, whichever driver raised it (postgres-js or PGlite). */
export function pgErrorCode(err: unknown): string | undefined {
  const e = err as { code?: unknown; cause?: { code?: unknown } } | null;
  const code = e?.code ?? e?.cause?.code;
  return typeof code === "string" ? code : undefined;
}

export const isUniqueViolation = (err: unknown) => pgErrorCode(err) === "23505";
