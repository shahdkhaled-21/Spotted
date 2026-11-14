// Small helpers shared by the route files: reading and validating request data.
import type { Request } from "express";
import { ApiError } from "./apiError";

const MAX_INT = 2_147_483_647; // largest value of a PostgreSQL INTEGER column

/** A whole number >= 1. Accepts a number (JSON body) or digits in a string (URL parameter). */
export function positiveInt(value: unknown, field: string): number {
  const n =
    typeof value === "number" ? value
    : typeof value === "string" && /^\d+$/.test(value) ? Number(value)
    : NaN;
  if (!Number.isInteger(n) || n < 1 || n > MAX_INT) {
    throw new ApiError(400, "VALIDATION_ERROR", `${field} must be a whole number of 1 or more.`, [{ field }]);
  }
  return n;
}

/** The JSON body as an object. Anything else (missing, list, text) is a 400. */
export function bodyObject(req: Request): Record<string, unknown> {
  const body: unknown = req.body ?? {};
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(400, "VALIDATION_ERROR", "The request body must be a JSON object.");
  }
  return body as Record<string, unknown>;
}

/** The user that requireAuth put on the request. */
export function currentUser(req: Request): { id: number } {
  const user = (req as Request & { user?: { id: number } }).user;
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Please log in to continue.");
  return user;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/** ?limit (1 to 100, default 20) and ?offset (0 or more, default 0). */
export function paging(req: Request): { limit: number; offset: number } {
  const read = (name: string, fallback: number, min: number, max: number): number => {
    const raw = req.query[name];
    if (raw === undefined) return fallback;
    const n = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isInteger(n) || n < min || n > max) {
      throw new ApiError(400, "VALIDATION_ERROR", `${name} must be a whole number from ${min} to ${max}.`, [{ field: name }]);
    }
    return n;
  };
  return { limit: read("limit", DEFAULT_LIMIT, 1, MAX_LIMIT), offset: read("offset", 0, 0, MAX_INT) };
}

/** A Date as "2026-11-13T17:40:00Z" (UTC, no milliseconds). */
export function toIsoUtc(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}
