import pino from "pino";

const level =
  process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "test" ? "silent" : "info");

/** JSON logs in production (for log shipping); readable lines in development. */
export const logger = pino({
  level,
  redact: ["req.headers.authorization", "req.headers.cookie", "*.password", "*.passwordHash"],
  ...(process.env.NODE_ENV === "production" || process.env.NODE_ENV === "test"
    ? {}
    : { transport: { target: "pino-pretty", options: { translateTime: "HH:MM:ss", ignore: "pid,hostname" } } }),
});
