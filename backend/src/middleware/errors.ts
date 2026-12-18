import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError, pgErrorCode } from "../lib/errors";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: "API route not found", code: "not_found" });
};

/**
 * Turns any error into a JSON response. Known errors keep their message; unexpected
 * ones are logged with the request id and the client only sees a generic message.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, code: err.code });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ message: "Validation failed", code: "validation", issues: err.flatten() });
  }
  // Body-parser errors (bad JSON, too large) carry their own status.
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) {
    return res.status(status).json({ message: (err as Error).message, code: "bad_request" });
  }
  switch (pgErrorCode(err)) {
    case "23505":
      return res.status(409).json({ message: "That already exists", code: "conflict" });
    case "23503":
      return res.status(400).json({ message: "Refers to something that does not exist", code: "bad_reference" });
    case "23514":
      return res.status(400).json({ message: "Value breaks a data rule", code: "constraint" });
  }
  req.log?.error({ err }, "Unhandled error");
  return res.status(500).json({
    message: env.isProduction ? "Something went wrong" : err instanceof Error ? err.message : String(err),
    code: "internal",
    requestId: req.id,
  });
};
