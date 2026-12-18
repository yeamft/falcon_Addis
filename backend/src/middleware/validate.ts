import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny, z } from "zod";

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed", code: "validation", issues: parsed.error.flatten() });
    }
    req.body = parsed.data;
    return next();
  };
}

/** Parses req.query with a schema; throws a 400-mapped ZodError when invalid. */
export function parseQuery<S extends ZodTypeAny>(schema: S, req: Request): z.infer<S> {
  return schema.parse(req.query);
}
