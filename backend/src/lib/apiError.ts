// Error type and Express error middleware. Every error leaves the API in the contract's shape:
// { "error": { "code": "...", "message": "...", "details": [] } }
import type { NextFunction, Request, RequestHandler, Response } from "express";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details: unknown[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Lets route handlers be async: a rejected promise goes to the error middleware. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

/** Register LAST: app.use(errorHandler). */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    return;
  }
  // express.json() throws this for a body that is not valid JSON
  if (typeof err === "object" && err !== null && (err as { type?: string }).type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "The request body is not valid JSON.", details: [] } });
    return;
  }
  console.error(err); // never send internal details to the client
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again.", details: [] } });
}
