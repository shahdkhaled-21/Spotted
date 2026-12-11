// Crowd reports (mounted at /api/venues, so the paths are /venues/:id/crowd-reports).
//   GET  /venues/:id/crowd-reports   public, newest first, latest 20
//   POST /venues/:id/crowd-reports   needs login, body { level }
// Data-trust rule: the SERVER sets the time and the label. Anything the client sends for them is ignored.
// Real user submissions are always 'user_reported'. Nothing here can create a 'simulated' report
// (seed data does that, directly in SQL), so scripted data is never labelled as a user's report.
import { Router } from "express";
import type { RequestHandler } from "express";
import type { Pool } from "pg";
import { AppError, asyncHandler, tooManyRequests } from "../errors";
import { bodyObject, currentUser, positiveInt, toIsoUtc } from "../lib/http";
type CrowdLevel = "quiet" | "moderate" | "busy";

interface CrowdReport {
  id: number;
  level: CrowdLevel;
  reportedAt: string;
  quality: "user_reported" | "simulated";
  isStale: boolean;
}

interface ListResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  meta: Record<string, unknown>;
}

export interface CrowdDeps {
  pool: Pool;
  requireAuth: RequestHandler;
  /** CROWD_STALE_MINUTES from .env (default 120). A report older than this is stale. */
  staleMinutes: number;
  /** The same user cannot report the same venue again for this many minutes (default 10). */
  cooldownMinutes?: number;
  /** For tests only: replaces "now" when computing isStale. */
  now?: () => Date;
}

const LEVELS: readonly CrowdLevel[] = ["quiet", "moderate", "busy"];
const LATEST = 20;

interface Row { id: number; level: CrowdLevel; reported_at: Date; quality_label: "user_reported" | "simulated" }

export function createCrowdReportsRouter({ pool, requireAuth, staleMinutes, cooldownMinutes = 10, now = () => new Date() }: CrowdDeps): Router {
  const router = Router();
  // Reports being saved right now, as "userId:venueId". Two requests that arrive at the same moment cannot both pass the cooldown check.
  const inFlight = new Set<string>();

  const toReport = (r: Row): CrowdReport => ({
    id: r.id,
    level: r.level,
    reportedAt: toIsoUtc(r.reported_at),
    quality: r.quality_label,
    isStale: now().getTime() - r.reported_at.getTime() > staleMinutes * 60_000,
  });

  async function assertVenue(id: number): Promise<void> {
    const { rowCount } = await pool.query("SELECT 1 FROM venues WHERE id = $1", [id]);
    if (!rowCount) throw new AppError(404, "NOT_FOUND", "This place was not found.");
  }

  router.get("/:id/crowd-reports", asyncHandler(async (req, res) => {
    const venueId = positiveInt(req.params.id, "id");
    await assertVenue(venueId);
    const total = Number((await pool.query("SELECT COUNT(*) AS n FROM crowd_reports WHERE venue_id = $1", [venueId])).rows[0].n);
    const rows = (await pool.query(
      "SELECT id, level, reported_at, quality_label FROM crowd_reports WHERE venue_id = $1 ORDER BY reported_at DESC, id DESC LIMIT $2",
      [venueId, LATEST],
    )).rows as Row[];
    const body: ListResponse<CrowdReport> = { data: rows.map(toReport), total, limit: LATEST, offset: 0, meta: {} };
    res.status(200).json(body);
  }));

  router.post("/:id/crowd-reports", requireAuth, asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const venueId = positiveInt(req.params.id, "id");
    const level = bodyObject(req).level; // any 'reportedAt', 'quality' or 'sourceType' in the body is deliberately not read
    if (typeof level !== "string" || !(LEVELS as readonly string[]).includes(level)) {
      throw new AppError(400, "VALIDATION_ERROR", "Choose Quiet, Moderate or Busy.", [{ field: "level", allowed: LEVELS }]);
    }
    await assertVenue(venueId);

    // One report per user per venue per cooldown. Checked in the database (not in memory), so it survives a restart,
    // and with the database clock, because that clock also sets reported_at.
    const key = `${userId}:${venueId}`;
    if (inFlight.has(key)) throw tooManyRequests("You just reported this place. Please wait before reporting it again.", cooldownMinutes * 60);
    inFlight.add(key);
    let row: Row;
    try {
      const last = (await pool.query(
        "SELECT reported_at, now() AS db_now FROM crowd_reports WHERE venue_id = $1 AND user_id = $2 ORDER BY reported_at DESC LIMIT 1",
        [venueId, userId],
      )).rows[0] as { reported_at: Date; db_now: Date } | undefined;
      if (last) {
        const waitSeconds = Math.ceil((cooldownMinutes * 60_000 - (last.db_now.getTime() - last.reported_at.getTime())) / 1000);
        if (waitSeconds > 0) {
          const minutes = Math.ceil(waitSeconds / 60);
          res.set("Retry-After", String(waitSeconds));
          throw tooManyRequests(
            `You already reported this place a moment ago. You can report it again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
            waitSeconds,
          );
        }
      }
      row = (await pool.query(
        // reported_at comes from the database clock (DEFAULT now()), quality_label is fixed here.
        "INSERT INTO crowd_reports (venue_id, user_id, level, quality_label) VALUES ($1, $2, $3, 'user_reported') RETURNING id, level, reported_at, quality_label",
        [venueId, userId, level],
      )).rows[0] as Row;
    } finally {
      inFlight.delete(key);
    }
    res.status(201).json(toReport(row));
  }));

  return router;
}