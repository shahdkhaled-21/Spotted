import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import type { Config } from '../config';
import { badRequest, fromZod, notFound } from '../errors';
import { cairoClock } from '../time';

// ---------------------------------------------------------------------------
// Types shared with the frontend (keep names identical in frontend/src/types)
// ---------------------------------------------------------------------------
export type QualityLabel = 'verified' | 'estimated' | 'user_reported' | 'simulated' | 'unavailable';
type Group = 'address' | 'opening_hours' | 'prices' | 'amenities' | 'contact' | 'photos';
const GROUPS: Group[] = ['address', 'opening_hours', 'prices', 'amenities', 'contact', 'photos'];

/** Names used in API responses (the database uses snake_case, the API uses camelCase). */
const GROUP_KEY: Record<Group, string> = {
  address: 'address',
  opening_hours: 'openingHours',
  prices: 'prices',
  amenities: 'amenities',
  contact: 'contact',
  photos: 'photos',
};

/** Builds { group: label } for the six stored groups; a missing row means unavailable. */
function qualityMap(rows: { field_group: Group; quality_label: QualityLabel }[] | null) {
  const map = Object.fromEntries(GROUPS.map((g) => [GROUP_KEY[g], 'unavailable'])) as Record<string, QualityLabel>;
  for (const r of rows ?? []) map[GROUP_KEY[r.field_group]] = r.quality_label;
  return map;
}

// ---------------------------------------------------------------------------
// Query parameter validation (GET /venues)
// ---------------------------------------------------------------------------
const csv = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

const listQuery = z
  .object({
    q: z.string().trim().min(1).max(100).optional(),
    category: z.string().trim().min(1).max(200).optional(),
    priceMin: z.coerce.number().int().min(1).max(4).optional(),
    priceMax: z.coerce.number().int().min(1).max(4).optional(),
    amenities: z.string().trim().min(1).max(500).optional(),
    openNow: z.enum(['true', 'false']).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    maxDistanceKm: z.coerce.number().positive().max(1000).optional(),
    sort: z.enum(['distance', 'name', 'price']).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .superRefine((v, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
    if ((v.lat === undefined) !== (v.lng === undefined)) {
      issue('lat', 'lat and lng must be given together');
    }
    if (v.maxDistanceKm !== undefined && v.lat === undefined) {
      issue('maxDistanceKm', 'maxDistanceKm needs lat and lng');
    }
    if (v.sort === 'distance' && v.lat === undefined) {
      issue('sort', 'sort=distance needs lat and lng');
    }
    if (v.priceMin !== undefined && v.priceMax !== undefined && v.priceMin > v.priceMax) {
      issue('priceMin', 'priceMin must not be greater than priceMax');
    }
  });

type ListQuery = z.infer<typeof listQuery>;

// ---------------------------------------------------------------------------
// Small helper that numbers SQL placeholders ($1, $2, ...) safely.
// All user input goes through here, never into the SQL text.
// ---------------------------------------------------------------------------
class Params {
  values: unknown[] = [];
  private named = new Map<string, string>();
  add(value: unknown): string {
    this.values.push(value);
    return `$${this.values.length}`;
  }
  /** Reuses the same placeholder when the same named value is needed twice. */
  memo(key: string, value: unknown): string {
    let ref = this.named.get(key);
    if (!ref) {
      ref = this.add(value);
      this.named.set(key, ref);
    }
    return ref;
  }
}

// ---------------------------------------------------------------------------
// Reusable SQL fragments
// ---------------------------------------------------------------------------

/** True when we have usable opening hours (rows exist AND label is not 'unavailable'). */
const HOURS_KNOWN = `(
  EXISTS (SELECT 1 FROM opening_hours h0 WHERE h0.venue_id = v.id)
  AND COALESCE((SELECT dp.quality_label <> 'unavailable' FROM data_provenance dp
                WHERE dp.venue_id = v.id AND dp.field_group = 'opening_hours'), false)
)`;

/**
 * Open-now test. `w` = weekday placeholder (0 = Sunday), `t` = time placeholder.
 * A row opens on its own weekday. If closes_at <= opens_at the row runs past
 * midnight, so it also covers the early hours of the NEXT weekday.
 * Result: true / false, or NULL when the hours are unavailable.
 */
function openNowSql(w: string, t: string) {
  return `CASE WHEN ${HOURS_KNOWN} THEN EXISTS (
    SELECT 1 FROM opening_hours oh
    WHERE oh.venue_id = v.id AND NOT oh.is_closed AND (
      (oh.weekday = ${w}::int AND (
          (oh.opens_at < oh.closes_at AND ${t}::time >= oh.opens_at AND ${t}::time < oh.closes_at)
       OR (oh.opens_at > oh.closes_at AND ${t}::time >= oh.opens_at)))
      OR
      (oh.weekday = ((${w}::int + 6) % 7) AND oh.opens_at > oh.closes_at AND ${t}::time < oh.closes_at)
    )
  ) ELSE NULL END`;
}

/** Haversine great-circle distance in km between (lat, lng) and the venue. */
function distanceSql(lat: string, lng: string) {
  return `(6371 * 2 * asin(sqrt(
    power(sin(radians(v.latitude - ${lat}::float8) / 2), 2) +
    cos(radians(${lat}::float8)) * cos(radians(v.latitude)) *
    power(sin(radians(v.longitude - ${lng}::float8) / 2), 2)
  )))`;
}

/** Escapes % and _ so the user's text is matched literally by ILIKE. */
const likePattern = (s: string) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** Builds the WHERE conditions for GET /venues. */
function buildWhere(p: Params, q: ListQuery, cairo: { weekday: number; time: string }, skipOpenNow = false) {
  const where: string[] = [];

  if (q.q) {
    const ref = p.add(likePattern(q.q));
    where.push(`(v.name ILIKE ${ref} OR c.name ILIKE ${ref} OR v.description ILIKE ${ref})`);
  }
  if (q.category) {
    where.push(`lower(c.name) = ANY(${p.add(csv(q.category).map((s) => s.toLowerCase()))}::text[])`);
  }
  if (q.priceMin !== undefined) where.push(`v.price_level >= ${p.add(q.priceMin)}::int`);
  if (q.priceMax !== undefined) where.push(`v.price_level <= ${p.add(q.priceMax)}::int`);
  if (q.amenities) {
    // The venue must have ALL requested amenities.
    const wanted = [...new Set(csv(q.amenities).map((s) => s.toLowerCase()))];
    where.push(`(
      SELECT count(DISTINCT lower(a.name)) FROM venue_amenities va
      JOIN amenities a ON a.id = va.amenity_id
      WHERE va.venue_id = v.id AND lower(a.name) = ANY(${p.add(wanted)}::text[])
    ) = ${p.add(wanted.length)}::int`);
  }
  if (q.openNow === 'true' && !skipOpenNow) {
    const w = p.memo('weekday', cairo.weekday);
    const t = p.memo('time', cairo.time);
    where.push(`(${openNowSql(w, t)}) IS TRUE`);
  }
  if (q.maxDistanceKm !== undefined && q.lat !== undefined && q.lng !== undefined) {
    const d = distanceSql(p.memo('lat', q.lat), p.memo('lng', q.lng));
    where.push(`${d} <= ${p.add(q.maxDistanceKm)}::float8`);
  }
  return where;
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
export function venuesRouter(pool: Pool, config: Config, now: () => Date) {
  const router = Router();

  // GET /venues  ->  { data: [...], meta: {...} }
  router.get('/', async (req, res) => {
    const parsed = listQuery.safeParse(req.query);
    if (!parsed.success) throw fromZod(parsed.error);
    const q = parsed.data;
    const cairo = cairoClock(now());

    // 1) the page of results
    const p = new Params();
    const where = buildWhere(p, q, cairo);
    const w = p.memo('weekday', cairo.weekday);
    const t = p.memo('time', cairo.time);
    const hasPoint = q.lat !== undefined && q.lng !== undefined;
    const dist = hasPoint ? distanceSql(p.memo('lat', q.lat), p.memo('lng', q.lng)) : null;

    const orderBy =
      q.sort === 'distance'
        ? 'distance_km ASC, v.id'
        : q.sort === 'price'
          ? 'v.price_level ASC NULLS LAST, v.name, v.id'
          : 'v.name, v.id';

    const sql = `
      SELECT v.id, v.name, c.name AS category, v.latitude, v.longitude, v.price_level,
        COALESCE((SELECT array_agg(a.name ORDER BY a.name)
                  FROM venue_amenities va JOIN amenities a ON a.id = va.amenity_id
                  WHERE va.venue_id = v.id), '{}') AS amenities,
        (SELECT json_agg(json_build_object('field_group', dp.field_group, 'quality_label', dp.quality_label))
           FROM data_provenance dp WHERE dp.venue_id = v.id) AS provenance,
        ${openNowSql(w, t)} AS open_now
        ${dist ? `, ${dist} AS distance_km` : ''}
      FROM venues v JOIN categories c ON c.id = v.category_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY ${orderBy}
      LIMIT ${p.add(q.limit)}::int OFFSET ${p.add(q.offset)}::int`;
    const { rows } = await pool.query(sql, p.values);

    // 2) the total number of matches (ignores limit/offset)
    const pc = new Params();
    const countWhere = buildWhere(pc, q, cairo);
    const { rows: countRows } = await pool.query(
      `SELECT count(*)::int AS total FROM venues v JOIN categories c ON c.id = v.category_id
       ${countWhere.length ? `WHERE ${countWhere.join(' AND ')}` : ''}`,
      pc.values,
    );

    const notes: string[] = [];
    const meta: Record<string, unknown> = { total: countRows[0].total, limit: q.limit, offset: q.offset, notes };

    // 3) openNow=true silently dropping venues would be misleading, so say so.
    if (q.openNow === 'true') {
      const pe = new Params();
      const exWhere = buildWhere(pe, q, cairo, true);
      exWhere.push(`NOT ${HOURS_KNOWN}`);
      const { rows: ex } = await pool.query(
        `SELECT count(*)::int AS n FROM venues v JOIN categories c ON c.id = v.category_id
         WHERE ${exWhere.join(' AND ')}`,
        pe.values,
      );
      meta.openNowExcludedUnavailable = ex[0].n;
      notes.push('Venues whose opening hours are not available are excluded from openNow results.');
    }

    const data = rows.map((r) => {
      const quality = qualityMap(r.provenance);
      const item: Record<string, unknown> = {
        id: r.id,
        name: r.name,
        category: r.category,
        location: { latitude: r.latitude, longitude: r.longitude },
        // Values of a group labelled 'unavailable' are never shown.
        priceLevel: quality.prices === 'unavailable' ? null : r.price_level,
        amenities: quality.amenities === 'unavailable' ? [] : r.amenities,
        openNow: r.open_now, // true | false | null (null = hours not available)
        quality,
      };
      if (hasPoint) item.distanceKm = Math.round(r.distance_km * 100) / 100;
      return item;
    });

    res.json({ data, meta });
  });

  // GET /venues/:id  ->  full profile, every group as { value, quality, updatedAt }
  router.get('/:id', async (req, res) => {
    const idParsed = z.coerce.number().int().positive().max(2147483647).safeParse(req.params.id);
    if (!idParsed.success) throw badRequest('Venue id must be a positive integer', [{ field: 'id' }]);
    const id = idParsed.data;
    const cairo = cairoClock(now());

    const { rows: venueRows } = await pool.query(
      `SELECT v.*, c.name AS category FROM venues v
       JOIN categories c ON c.id = v.category_id WHERE v.id = $1`,
      [id],
    );
    const v = venueRows[0];
    if (!v) throw notFound(`Venue ${id} not found`);

    const [prov, hours, amen, photos, crowd, open] = await Promise.all([
      pool.query('SELECT field_group, quality_label, updated_at FROM data_provenance WHERE venue_id = $1', [id]),
      pool.query('SELECT weekday, opens_at, closes_at, is_closed FROM opening_hours WHERE venue_id = $1 ORDER BY weekday', [id]),
      pool.query(
        `SELECT a.name FROM venue_amenities va JOIN amenities a ON a.id = va.amenity_id
         WHERE va.venue_id = $1 ORDER BY a.name`,
        [id],
      ),
      pool.query('SELECT url, caption, sort_order FROM photos WHERE venue_id = $1 ORDER BY sort_order, id', [id]),
      pool.query(
        `SELECT level, reported_at, quality_label FROM crowd_reports
         WHERE venue_id = $1 ORDER BY reported_at DESC, id DESC LIMIT 1`,
        [id],
      ),
      pool.query(`SELECT ${openNowSql('$2', '$3')} AS open_now FROM venues v WHERE v.id = $1`, [id, cairo.weekday, cairo.time]),
    ]);

    // Quality + update time for a group. A missing row counts as unavailable.
    const meta = (group: Group) => {
      const row = prov.rows.find((r) => r.field_group === group);
      const quality: QualityLabel = row ? row.quality_label : 'unavailable';
      return { quality, updatedAt: quality === 'unavailable' ? null : row.updated_at };
    };
    const hhmm = (t: string | null) => (t ? t.slice(0, 5) : null);

    const address = meta('address');
    const hoursMeta = meta('opening_hours');
    const prices = meta('prices');
    const amenities = meta('amenities');
    const contact = meta('contact');
    const photosMeta = meta('photos');

    // Crowd: label and time come from the newest report, flagged stale when old.
    const latest = crowd.rows[0];
    const crowdOut = latest
      ? {
          level: latest.level,
          reportedAt: latest.reported_at,
          quality: latest.quality_label as QualityLabel,
          isStale: now().getTime() - new Date(latest.reported_at).getTime() > config.crowdStaleMinutes * 60_000,
        }
      : { level: null, reportedAt: null, quality: 'unavailable' as QualityLabel, isStale: null };

    // Rule: a group labelled 'unavailable' never exposes a value.
    res.json({
      id: v.id,
      name: v.name,
      category: v.category,
      description: v.description,
      location: { latitude: v.latitude, longitude: v.longitude },
      address: { value: address.quality === 'unavailable' ? null : v.address, ...address },
      openingHours: {
        value:
          hoursMeta.quality === 'unavailable'
            ? null
            : hours.rows.map((h) => ({
                weekday: h.weekday,
                opensAt: hhmm(h.opens_at),
                closesAt: hhmm(h.closes_at),
                isClosed: h.is_closed,
              })),
        ...hoursMeta,
      },
      openNow: open.rows[0].open_now, // true | false | null
      prices:
        prices.quality === 'unavailable'
          ? { level: null, minEgp: null, maxEgp: null, ...prices }
          : { level: v.price_level, minEgp: v.price_min_egp, maxEgp: v.price_max_egp, ...prices },
      amenities: {
        value: amenities.quality === 'unavailable' ? [] : amen.rows.map((a) => a.name),
        ...amenities,
      },
      contact: {
        value: contact.quality === 'unavailable' ? null : { phone: v.phone, website: v.website },
        ...contact,
      },
      photos: {
        value:
          photosMeta.quality === 'unavailable'
            ? []
            : photos.rows.map((ph) => ({ url: ph.url, caption: ph.caption, sortOrder: ph.sort_order })),
        ...photosMeta,
      },
      crowd: crowdOut,
    });
  });

  return router;
}
