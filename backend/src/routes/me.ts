// Saved places and saved comparisons (mounted at /api/me).
//   GET    /me/saved-places           POST /me/saved-places            DELETE /me/saved-places/:venueId
//   GET    /me/comparisons            POST /me/comparisons             DELETE /me/comparisons/:id
// All five are real queries (no stubs). Every route needs a valid token (requireAuth).
// Responses always carry CURRENT venue data (contract rule 4.5.5): only IDs are stored, never a snapshot.
import bcrypt from "bcryptjs";
import { Router } from "express";
import type { Pool } from "pg";
import type { RequestHandler } from "express";
import { AppError, asyncHandler } from "../errors";
import { bodyObject, currentUser, paging, positiveInt, toIsoUtc } from "../lib/http";
import type { ListResponse, SavedComparison, SavedPlace, VenueSummary } from "../types/me";

export interface MeDeps {
  pool: Pool;
  requireAuth: RequestHandler;
  /** current VenueSummary objects (with data-quality labels) for these IDs, in any order. */
  getVenueSummaries: (ids: number[]) => Promise<VenueSummary[]>;
  staleMinutes?: number;
  now?: () => Date;
}

const MAX_NAME_LENGTH = 100;
const BCRYPT_COST = 10;

export function createMeRouter({
  pool,
  requireAuth,
  getVenueSummaries,
  staleMinutes = 120,
  now = () => new Date(),
}: MeDeps): Router {
  const router = Router();
  router.use(requireAuth);

  /** Summaries in the order of `ids`. A venue that no longer exists is skipped (cannot happen with ON DELETE CASCADE). */
  async function summariesInOrder(ids: number[]): Promise<VenueSummary[]> {
    if (ids.length === 0) return [];
    const byId = new Map((await getVenueSummaries(ids)).map((v) => [v.id, v]));
    return ids.flatMap((id) => (byId.has(id) ? [byId.get(id) as VenueSummary] : []));
  }

  async function venueExists(id: number): Promise<boolean> {
    const { rowCount } = await pool.query("SELECT 1 FROM venues WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  }

  // ---------- current user profile (GET /me, PATCH /me) ----------
  router.get("/", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const { rows } = await pool.query("SELECT id, name, email FROM users WHERE id = $1", [userId]);
    if (rows.length === 0) {
      throw new AppError(404, "NOT_FOUND", "User not found.");
    }
    res.status(200).json(rows[0]);
  }));

  router.patch("/", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const body = bodyObject(req);

    const hasName = body.name !== undefined;
    const hasNewPassword = body.newPassword !== undefined;
    if (!hasName && !hasNewPassword) {
      throw new AppError(400, "VALIDATION_ERROR", "Provide a new name or password to update.");
    }

    let nextName: string | undefined;
    if (hasName) {
      if (typeof body.name !== "string" || body.name.trim().length === 0) {
        throw new AppError(400, "VALIDATION_ERROR", "Name is required.", [{ field: "name" }]);
      }
      nextName = body.name.trim();
      if (nextName.length > MAX_NAME_LENGTH) {
        throw new AppError(400, "VALIDATION_ERROR", `Name must be at most ${MAX_NAME_LENGTH} characters.`, [{ field: "name" }]);
      }
    }

    let nextHash: string | undefined;
    if (hasNewPassword) {
      if (typeof body.currentPassword !== "string" || body.currentPassword.length === 0) {
        throw new AppError(400, "VALIDATION_ERROR", "Current password is required.", [{ field: "currentPassword" }]);
      }
      if (typeof body.newPassword !== "string" || body.newPassword.length < 8) {
        throw new AppError(400, "VALIDATION_ERROR", "New password must be at least 8 characters.", [{ field: "newPassword" }]);
      }
      if (Buffer.byteLength(body.newPassword) > 72) {
        throw new AppError(400, "VALIDATION_ERROR", "New password must be at most 72 bytes.", [{ field: "newPassword" }]);
      }

      const existing = await pool.query("SELECT password_hash FROM users WHERE id = $1", [userId]);
      if (existing.rows.length === 0) {
        throw new AppError(404, "NOT_FOUND", "User not found.");
      }
      const matches = await bcrypt.compare(body.currentPassword, existing.rows[0].password_hash as string);
      if (!matches) {
        throw new AppError(400, "VALIDATION_ERROR", "Current password is incorrect.", [{ field: "currentPassword" }]);
      }
      nextHash = await bcrypt.hash(body.newPassword, BCRYPT_COST);
    }

    const { rows } = await pool.query(
      `UPDATE users
       SET name = COALESCE($2, name),
           password_hash = COALESCE($3, password_hash)
       WHERE id = $1
       RETURNING id, name, email`,
      [userId, nextName ?? null, nextHash ?? null],
    );
    if (rows.length === 0) {
      throw new AppError(404, "NOT_FOUND", "User not found.");
    }
    res.status(200).json(rows[0]);
  }));

  // ---------- user's submitted crowd reports (GET /me/crowd-reports) ----------
  router.get("/crowd-reports", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const { limit, offset } = paging(req);
    const total = Number(
      (await pool.query("SELECT COUNT(*) AS n FROM crowd_reports WHERE user_id = $1", [userId])).rows[0].n,
    );
    const rows = (
      await pool.query(
        `SELECT cr.id,
                cr.venue_id,
                v.name AS venue_name,
                c.name AS venue_category,
                cr.level,
                cr.reported_at,
                cr.quality_label
         FROM crowd_reports cr
         JOIN venues v ON v.id = cr.venue_id
         JOIN categories c ON c.id = v.category_id
         WHERE cr.user_id = $1
         ORDER BY cr.reported_at DESC, cr.id DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset],
      )
    ).rows as {
      id: number;
      venue_id: number;
      venue_name: string;
      venue_category: string;
      level: "quiet" | "moderate" | "busy";
      reported_at: Date;
      quality_label: "user_reported" | "simulated";
    }[];

    const cutoffMs = staleMinutes * 60_000;
    const nowMs = now().getTime();
    const data = rows.map((r) => ({
      id: r.id,
      venueId: r.venue_id,
      venueName: r.venue_name,
      venueCategory: r.venue_category,
      level: r.level,
      reportedAt: toIsoUtc(r.reported_at),
      quality: r.quality_label,
      isStale: nowMs - r.reported_at.getTime() > cutoffMs,
    }));

    res.status(200).json({ data, total, limit, offset, meta: {} });
  }));

  // ---------- saved places ----------

  router.get("/saved-places", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const { limit, offset } = paging(req);
    const total = Number((await pool.query("SELECT COUNT(*) AS n FROM saved_places WHERE user_id = $1", [userId])).rows[0].n);
    const rows = (await pool.query(
      "SELECT venue_id, saved_at FROM saved_places WHERE user_id = $1 ORDER BY saved_at DESC, venue_id DESC LIMIT $2 OFFSET $3",
      [userId, limit, offset],
    )).rows as { venue_id: number; saved_at: Date }[];
    const summaries = await summariesInOrder(rows.map((r) => r.venue_id));
    const data: SavedPlace[] = rows.flatMap((r) => {
      const v = summaries.find((s) => s.id === r.venue_id);
      return v ? [{ ...v, savedAt: toIsoUtc(r.saved_at) }] : [];
    });
    const body: ListResponse<SavedPlace> = { data, total, limit, offset, meta: {} };
    res.status(200).json(body);
  }));

  // Idempotent: 201 the first time, 200 when it was already saved. 404 if the venue does not exist.
  router.post("/saved-places", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const venueId = positiveInt(bodyObject(req).venueId, "venueId");
    if (!(await venueExists(venueId))) throw new AppError(404, "NOT_FOUND", "This place was not found.");
    // Look first, so 200 versus 201 does not depend on how the database reports a skipped insert.
    // ON CONFLICT DO NOTHING still protects against two requests arriving at the same moment.
    const findSavedAt = async (): Promise<Date | null> => {
      const r = await pool.query("SELECT saved_at FROM saved_places WHERE user_id = $1 AND venue_id = $2", [userId, venueId]);
      return r.rows.length ? (r.rows[0].saved_at as Date) : null;
    };
    let savedAt = await findSavedAt();
    let created = false;
    if (!savedAt) {
      await pool.query(
        "INSERT INTO saved_places (user_id, venue_id) VALUES ($1, $2) ON CONFLICT (user_id, venue_id) DO NOTHING",
        [userId, venueId],
      );
      savedAt = await findSavedAt();
      created = true;
    }
    if (!savedAt) throw new AppError(500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
    const [summary] = await summariesInOrder([venueId]);
    if (!summary) throw new AppError(404, "NOT_FOUND", "This place was not found.");
    const body: SavedPlace = { ...summary, savedAt: toIsoUtc(savedAt) };
    res.status(created ? 201 : 200).json(body);
  }));

  // 204 also when it was not saved (idempotent), as the contract says.
  router.delete("/saved-places/:venueId", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const venueId = positiveInt(req.params.venueId, "venueId");
    await pool.query("DELETE FROM saved_places WHERE user_id = $1 AND venue_id = $2", [userId, venueId]);
    res.status(204).end();
  }));

  // ---------- saved comparisons ----------

  router.get("/comparisons", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const { limit, offset } = paging(req);
    const total = Number((await pool.query("SELECT COUNT(*) AS n FROM saved_comparisons WHERE user_id = $1", [userId])).rows[0].n);
    const comps = (await pool.query(
      "SELECT id, name, created_at FROM saved_comparisons WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3",
      [userId, limit, offset],
    )).rows as { id: number; name: string | null; created_at: Date }[];
    const data = await Promise.all(comps.map((c) => loadComparison(c.id, c.name, c.created_at)));
    const body: ListResponse<SavedComparison> = { data, total, limit, offset, meta: {} };
    res.status(200).json(body);
  }));

  async function loadComparison(id: number, name: string | null, createdAt: Date): Promise<SavedComparison> {
    const items = (await pool.query(
      "SELECT venue_id FROM saved_comparison_items WHERE comparison_id = $1 ORDER BY position",
      [id],
    )).rows as { venue_id: number }[];
    return { id, name, createdAt: toIsoUtc(createdAt), venues: await summariesInOrder(items.map((i) => i.venue_id)) };
  }

  // 2 or 3 DISTINCT, EXISTING venue IDs, otherwise 422 (wrong types: 400).
  router.post("/comparisons", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const body = bodyObject(req);

    if (!Array.isArray(body.venueIds)) {
      throw new AppError(400, "VALIDATION_ERROR", "venueIds must be a list of place IDs.", [{ field: "venueIds" }]);
    }
    const ids = body.venueIds.map((v) => positiveInt(v, "venueIds"));
    if (new Set(ids).size !== ids.length) {
      throw new AppError(422, "VALIDATION_ERROR", "Choose different places: the same place cannot be compared with itself.", [{ field: "venueIds" }]);
    }
    if (ids.length < 2 || ids.length > 3) {
      throw new AppError(422, "VALIDATION_ERROR", "A comparison needs 2 or 3 places.", [{ field: "venueIds", got: ids.length }]);
    }

    let name: string | null = null;
    if (body.name !== undefined && body.name !== null) {
      if (typeof body.name !== "string") throw new AppError(400, "VALIDATION_ERROR", "name must be text.", [{ field: "name" }]);
      name = body.name.trim() || null;
      if (name && name.length > MAX_NAME_LENGTH) {
        throw new AppError(422, "VALIDATION_ERROR", `The name can have at most ${MAX_NAME_LENGTH} characters.`, [{ field: "name" }]);
      }
    }

    const placeholders = ids.map((_, i) => `$${i + 1}`).join(", ");
    const found = (await pool.query(`SELECT id FROM venues WHERE id IN (${placeholders})`, ids)).rows as { id: number }[];
    if (found.length !== ids.length) {
      const missing = ids.filter((id) => !found.some((f) => f.id === id));
      throw new AppError(422, "VALIDATION_ERROR", "One of the places was not found.", [{ field: "venueIds", missing }]);
    }

    // One transaction: a comparison is never saved without its items.
    const client = await pool.connect();
    let compId: number; let createdAt: Date;
    try {
      await client.query("BEGIN");
      const c = (await client.query(
        "INSERT INTO saved_comparisons (user_id, name) VALUES ($1, $2) RETURNING id, created_at", [userId, name],
      )).rows[0] as { id: number; created_at: Date };
      compId = c.id; createdAt = c.created_at;
      for (const [position, venueId] of ids.entries()) {
        await client.query(
          "INSERT INTO saved_comparison_items (comparison_id, venue_id, position) VALUES ($1, $2, $3)", [compId, venueId, position + 1], // the real schema allows position 1 to 3
        );
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
    res.status(201).json(await loadComparison(compId, name, createdAt));
  }));

  // New in the contract. 404 if it does not exist OR belongs to someone else (never reveal other users' data).
  router.delete("/comparisons/:id", asyncHandler(async (req, res) => {
    const { id: userId } = currentUser(req);
    const id = positiveInt(req.params.id, "id");
    const { rowCount } = await pool.query("DELETE FROM saved_comparisons WHERE id = $1 AND user_id = $2", [id, userId]);
    if (!rowCount) throw new AppError(404, "NOT_FOUND", "This comparison was not found.");
    res.status(204).end();
  }));

  return router;
}