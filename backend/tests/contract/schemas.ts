/**
 * The API contract as zod schemas (BE-6).
 * These mirror the canonical types in docs/api-contract.md and frontend/src/types/venue.ts.
 * Every object is STRICT: an extra, missing or renamed field makes the schema fail,
 * so a mismatch between backend and frontend cannot come back unnoticed.
 */
import { z } from 'zod';

export const QUALITY_LABELS = ['verified', 'estimated', 'user_reported', 'simulated', 'unavailable'] as const;
export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'NOT_FOUND',
  'CONFLICT',
  'DATABASE_UNAVAILABLE',
  'INTERNAL_ERROR',
] as const;

const Quality = z.enum(QUALITY_LABELS);
const CrowdLevel = z.enum(['quiet', 'moderate', 'busy']);
const PriceLevel = z.number().int().min(1).max(4);
const IsoUtc = z.iso.datetime(); // e.g. 2026-11-13T17:40:00.000Z
const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** { value, quality, updatedAt, sourceNote } plus the rule that "unavailable" carries nothing. */
export const provenanced = <T extends z.ZodType>(inner: T) =>
  z
    .strictObject({
      value: inner.nullable(),
      quality: Quality,
      updatedAt: IsoUtc.nullable(),
      sourceNote: z.string().nullable(),
    })
    // With a generic `T`, TypeScript cannot resolve the inferred output type of `inner.nullable()`,
    // so the inferred `group` has no `value` property (ts2339). `group` is therefore typed explicitly,
    // with `value` optional so the inferred type is still assignable to it. At runtime `value`
    // is always present (a nullable, not optional, field), and we only compare it to null.
    .superRefine(
      (
        group: {
          value?: unknown;
          quality: z.infer<typeof Quality>;
          updatedAt: string | null;
          sourceNote: string | null;
        },
        ctx,
      ) => {
        if (group.quality === 'unavailable') {
          if (group.value !== null) ctx.addIssue({ code: 'custom', message: 'unavailable group must have value null' });
          if (group.updatedAt !== null) ctx.addIssue({ code: 'custom', message: 'unavailable group must have updatedAt null' });
          if (group.sourceNote !== null) ctx.addIssue({ code: 'custom', message: 'unavailable group must have sourceNote null' });
        } else {
          if (group.value === null) ctx.addIssue({ code: 'custom', message: 'a labelled group must have a value' });
          if (group.updatedAt === null) ctx.addIssue({ code: 'custom', message: 'a labelled group must have updatedAt' });
        }
      },
    );

const Coordinates = z.strictObject({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) });
const OpeningHoursEntry = z.strictObject({
  weekday: z.number().int().min(0).max(6),
  opensAt: HHMM.nullable(),
  closesAt: HHMM.nullable(),
  isClosed: z.boolean(),
});
const Prices = z.strictObject({
  level: PriceLevel,
  minEgp: z.number().int().nonnegative().nullable(),
  maxEgp: z.number().int().nonnegative().nullable(),
});
const Contact = z.strictObject({ phone: z.string().nullable(), website: z.string().nullable() });
const Photo = z.strictObject({ url: z.string().min(1), caption: z.string().nullable() });
const CrowdInfo = z.strictObject({ level: CrowdLevel, reportedAt: IsoUtc, isStale: z.boolean() });

export const VenueSummarySchema = z.strictObject({
  id: z.number().int().positive(),
  name: z.string().min(1),
  category: z.string().min(1),
  location: Coordinates,
  distanceKm: z.number().nonnegative().optional(),
  openNow: z.boolean().nullable(),
  openNowQuality: Quality,
  priceLevel: PriceLevel.nullable(),
  priceQuality: Quality,
  primaryPhotoUrl: z.string().nullable(),
  crowd: provenanced(CrowdInfo),
});

export const VenueDetailSchema = z.strictObject({
  id: z.number().int().positive(),
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().nullable(),
  location: Coordinates,
  address: provenanced(z.string()),
  openingHours: provenanced(z.array(OpeningHoursEntry)),
  openNow: z.boolean().nullable(),
  prices: provenanced(Prices),
  amenities: provenanced(z.array(z.string())),
  contact: provenanced(Contact),
  photos: provenanced(z.array(Photo)),
  crowd: provenanced(CrowdInfo),
});

export const ListResponseSchema = z.strictObject({
  data: z.array(VenueSummarySchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().min(1).max(100),
  offset: z.number().int().nonnegative(),
  meta: z.strictObject({ excludedForUnavailableHours: z.number().int().nonnegative().optional() }).optional(),
});

export const CatalogSchema = z.strictObject({
  data: z.array(z.strictObject({ id: z.number().int().positive(), name: z.string().min(1) })),
});

export const UserSchema = z.strictObject({ id: z.number().int().positive(), name: z.string().min(1), email: z.string() });
export const AuthResponseSchema = z.strictObject({ token: z.string().min(20), user: UserSchema });

export const ErrorBodySchema = z.strictObject({
  error: z.strictObject({
    code: z.enum(ERROR_CODES),
    message: z.string().min(1),
    details: z.array(z.unknown()),
  }),
});