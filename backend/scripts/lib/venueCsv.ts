/**
 * Reading and checking data/venues.csv (DATA-4). Pure functions, no database:
 * everything is validated BEFORE anything is written, and every problem is
 * reported with its row and column so a teammate can fix the spreadsheet.
 *
 * Honesty rules enforced here (docs: data honesty is part of "done"):
 *  - every information group has a label (verified | estimated | unavailable);
 *  - verified and estimated groups need a value AND a source note;
 *  - an unavailable group has no value (never guess);
 *  - collected data is never labelled simulated or user_reported.
 */

export const CATEGORIES = ['Cafe', 'Restaurant', 'Study space', 'Fast food', 'Dessert'] as const;
export const AMENITIES = [
  'Wi-Fi',
  'Power outlets',
  'Outdoor seating',
  'Air conditioning',
  'Parking',
  'Wheelchair accessible',
  'Group seating',
] as const;

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const; // weekday 0 = Sunday

/** The columns of data/venues.csv, in the recommended order. */
export const COLUMNS = [
  'name', 'category', 'description',
  'address', 'address_quality', 'address_source',
  'latitude', 'longitude',
  'phone', 'website', 'contact_quality', 'contact_source',
  'price_level', 'price_min_egp', 'price_max_egp', 'prices_quality', 'prices_source',
  'amenities', 'amenities_quality', 'amenities_source',
  ...DAYS.map((d) => `hours_${d}`), 'hours_quality', 'hours_source',
  'photo_url', 'photo_caption', 'photos_quality', 'photos_source',
  'collected_on', 'collected_by',
] as const;
type Column = (typeof COLUMNS)[number];

export type CollectedQuality = 'verified' | 'estimated';
export type Group<T> =
  | { quality: CollectedQuality; value: T; source: string }
  | { quality: 'unavailable'; source: string | null };

export interface DayHours { weekday: number; isClosed: boolean; opensAt: string | null; closesAt: string | null }
export interface ImportVenue {
  line: number; // line in the CSV file (header is line 1)
  name: string;
  category: string;
  description: string | null;
  latitude: number;
  longitude: number;
  collectedOn: string; // YYYY-MM-DD
  collectedBy: string;
  address: Group<string>;
  contact: Group<{ phone: string | null; website: string | null }>;
  prices: Group<{ level: number; minEgp: number | null; maxEgp: number | null }>;
  amenities: Group<string[]>;
  hours: Group<DayHours[]>;
  photos: Group<{ url: string; caption: string | null }>;
}
export interface Issue { line: number; column?: string; message: string }
/** A rectangle: the study area. Venues outside it are ERRORS (without it, outside Alexandria is only a warning). */
export interface Area { latMin: number; latMax: number; lngMin: number; lngMax: number }
export interface ValidateOptions { area?: Area }
export interface ValidationResult { venues: ImportVenue[]; errors: Issue[]; warnings: Issue[] }

// ---------------------------------------------------------------- CSV parsing

/** Small RFC 4180 reader: quoted fields, "" escapes, commas and line breaks inside quotes, BOM, CRLF. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (quoted) throw new Error('The CSV ends inside a quoted field (a " is not closed).');
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// ------------------------------------------------------------------ checking

/** Reads "latMin,latMax,lngMin,lngMax" (for example from --area or STUDY_AREA). */
export function parseArea(text: string): Area {
  const n = text.split(',').map((s) => Number(s.trim()));
  if (n.length !== 4 || n.some((x) => !Number.isFinite(x))) throw new Error('The area must be four numbers: latMin,latMax,lngMin,lngMax.');
  const [latMin, latMax, lngMin, lngMax] = n;
  if (latMin >= latMax || lngMin >= lngMax) throw new Error('The area needs latMin < latMax and lngMin < lngMax.');
  return { latMin, latMax, lngMin, lngMax };
}

/** Meaning of the price levels (docs/data-collection-template.md): 1 under 100 EGP, 2 100-250, 3 250-500, 4 over 500. */
const PRICE_BANDS: Record<number, [number, number]> = { 1: [0, 100], 2: [100, 250], 3: [250, 500], 4: [500, Infinity] };
const normalizeAddress = (a: string) => a.toLowerCase().replace(/[\s,.]+/g, ' ').trim();

const SUSPECT_SOURCE = /google\s*maps?|maps\.google|goo\.gl\/maps|tripadvisor/i;
const ALEXANDRIA = { latMin: 30.95, latMax: 31.5, lngMin: 29.6, lngMax: 30.2 };

function isRealDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
const pad = (t: string) => (t.length === 4 ? `0${t}` : t);

/** `today` is YYYY-MM-DD; a collection date after it is an error. */
export function validateRows(table: string[][], today: string, options: ValidateOptions = {}): ValidationResult {
  const errors: Issue[] = [];
  const warnings: Issue[] = [];
  const venues: ImportVenue[] = [];
  if (table.length === 0) return { venues, errors: [{ line: 1, message: 'The file is empty (not even a header row).' }], warnings };

  const header = table[0].map((h) => h.trim());
  const known = new Set<string>(COLUMNS);
  for (const h of header) if (!known.has(h)) errors.push({ line: 1, column: h, message: `Unknown column "${h}" (typo? see the column list in backend/README.md).` });
  for (const c of COLUMNS) if (!header.includes(c)) errors.push({ line: 1, column: c, message: `Missing column "${c}".` });
  if (errors.length > 0) return { venues, errors, warnings };
  const index = new Map(header.map((h, i) => [h, i]));

  const seenNames = new Map<string, number>();
  const seenAddresses = new Map<string, number>();
  table.slice(1).forEach((cells, k) => {
    const line = k + 2;
    const get = (c: Column) => (cells[index.get(c)!] ?? '').trim();
    const err = (column: Column | undefined, message: string) => errors.push({ line, column, message });
    const warn = (column: Column | undefined, message: string) => warnings.push({ line, column, message });
    if (cells.length > header.length) err(undefined, `The row has ${cells.length} cells but the header has ${header.length} (a comma inside a value needs quotes).`);
    const before = errors.length;

    // ---- identity
    const name = get('name');
    if (!name) err('name', 'Name is required.');
    else {
      const key = name.toLowerCase();
      if (seenNames.has(key)) err('name', `Duplicate venue name (also on line ${seenNames.get(key)}).`);
      else seenNames.set(key, line);
    }
    if (/\(fictional\)/i.test(name)) err('name', 'This name marks a fictional placeholder venue. Only real venues belong in the real data.');
    const category = CATEGORIES.find((c) => c.toLowerCase() === get('category').toLowerCase());
    if (!category) err('category', `Category must be one of: ${CATEGORIES.join(', ')}.`);

    const lat = Number(get('latitude'));
    const lng = Number(get('longitude'));
    if (get('latitude') === '' || Number.isNaN(lat) || lat < -90 || lat > 90) err('latitude', 'Latitude must be a number between -90 and 90.');
    if (get('longitude') === '' || Number.isNaN(lng) || lng < -180 || lng > 180) err('longitude', 'Longitude must be a number between -180 and 180.');
    else if (!Number.isNaN(lat) && options.area) {
      const a = options.area;
      if (lat < a.latMin || lat > a.latMax || lng < a.lngMin || lng > a.lngMax) {
        err('latitude', `These coordinates are outside the study area (lat ${a.latMin} to ${a.latMax}, lng ${a.lngMin} to ${a.lngMax}). Are latitude and longitude swapped?`);
      }
    } else if (!Number.isNaN(lat) && (lat < ALEXANDRIA.latMin || lat > ALEXANDRIA.latMax || lng < ALEXANDRIA.lngMin || lng > ALEXANDRIA.lngMax)) {
      warn('latitude', 'These coordinates are outside Alexandria. Are latitude and longitude swapped?');
    }

    const collectedOn = get('collected_on');
    if (!isRealDate(collectedOn)) err('collected_on', 'collected_on must be a real date written YYYY-MM-DD.');
    else if (collectedOn > today) err('collected_on', 'collected_on is in the future.');
    const collectedBy = get('collected_by');
    if (!collectedBy) err('collected_by', 'collected_by (who collected the row) is required.');

    // ---- one information group at a time
    /** Reads <prefix>_quality and <prefix>_source. Returns null when the label itself is invalid. */
    const label = (qualityCol: Column, sourceCol: Column, valueCols: Column[], label_: string) => {
      const raw = get(qualityCol).toLowerCase();
      if (raw === '') { err(qualityCol, `${label_} has no quality label. Use verified, estimated or unavailable (never leave it blank).`); return null; }
      if (raw === 'simulated' || raw === 'user_reported') { err(qualityCol, `"${raw}" is not allowed for collected data. Use verified, estimated or unavailable.`); return null; }
      if (raw !== 'verified' && raw !== 'estimated' && raw !== 'unavailable') { err(qualityCol, `"${get(qualityCol)}" is not a label. Use verified, estimated or unavailable.`); return null; }
      const source = get(sourceCol);
      if (source && SUSPECT_SOURCE.test(source)) warn(sourceCol, 'Do not copy details from Google Maps or similar services. Record a visit, the venue\'s own page or openly licensed data.');
      if (raw === 'unavailable') {
        for (const c of valueCols) if (get(c) !== '') err(c, `${label_} is labelled unavailable but "${c}" has a value. Remove the value or change the label.`);
        return { quality: 'unavailable' as const, source: source || null };
      }
      if (!source) { err(sourceCol, `${label_} is ${raw} but has no source note (say how you know: visit date, official page, ...).`); return null; }
      return { quality: raw as CollectedQuality, source };
    };
    const need = (c: Column, why: string) => { if (get(c) === '') { err(c, why); return false; } return true; };

    // address
    const addrL = label('address_quality', 'address_source', ['address'], 'Address');
    let address: Group<string> | null = null;
    if (addrL?.quality === 'unavailable') address = addrL;
    else if (addrL) address = need('address', 'Address is empty but its label is not unavailable.') ? { ...addrL, value: get('address') } : null;
    if (address && address.quality !== 'unavailable') {
      const key = normalizeAddress(address.value);
      const first = seenAddresses.get(key);
      if (first !== undefined) warn('address', `The same address is already on line ${first}. Two entries for one place? (Fine if they really share a building.)`);
      else seenAddresses.set(key, line);
    }

    // contact
    const contactL = label('contact_quality', 'contact_source', ['phone', 'website'], 'Contact');
    let contact: Group<{ phone: string | null; website: string | null }> | null = null;
    if (contactL?.quality === 'unavailable') contact = contactL;
    else if (contactL) {
      const phone = get('phone');
      const website = get('website');
      if (!phone && !website) err('phone', 'Contact needs a phone or a website, or label it unavailable.');
      else {
        if (phone && !/^[+\d][\d\s()+-]{4,}$/.test(phone)) err('phone', 'Phone number looks wrong (digits, spaces, + ( ) - only).');
        if (website && !/^https?:\/\/\S+$/i.test(website)) err('website', 'Website must start with http:// or https://.');
        contact = { ...contactL, value: { phone: phone || null, website: website || null } };
      }
    }

    // prices
    const priceL = label('prices_quality', 'prices_source', ['price_level', 'price_min_egp', 'price_max_egp'], 'Prices');
    let prices: Group<{ level: number; minEgp: number | null; maxEgp: number | null }> | null = null;
    if (priceL?.quality === 'unavailable') prices = priceL;
    else if (priceL) {
      const level = Number(get('price_level'));
      const int = (c: Column) => (get(c) === '' ? null : Number(get(c)));
      const min = int('price_min_egp');
      const max = int('price_max_egp');
      let ok = true;
      if (get('price_level') === '' || !Number.isInteger(level) || level < 1 || level > 4) { err('price_level', 'price_level must be a whole number from 1 to 4.'); ok = false; }
      for (const [c, v] of [['price_min_egp', min], ['price_max_egp', max]] as const) {
        if (v !== null && (!Number.isInteger(v) || v < 0)) { err(c, `${c} must be a whole number of EGP, 0 or more.`); ok = false; }
      }
      if (ok && min !== null && max !== null && min > max) { err('price_min_egp', 'price_min_egp is higher than price_max_egp.'); ok = false; }
      if (ok) {
        const [lo, hi] = PRICE_BANDS[level];
        if ((max !== null && max < lo) || (min !== null && min > hi)) {
          warn('price_level', `price_level ${level} means ${hi === Infinity ? `over ${lo}` : `${lo} to ${hi}`} EGP, but the range is ${min ?? '?'} to ${max ?? '?'} EGP. Check the level.`);
        }
        prices = { ...priceL, value: { level, minEgp: min, maxEgp: max } };
      }
    }

    // amenities
    const amenL = label('amenities_quality', 'amenities_source', ['amenities'], 'Amenities');
    let amenities: Group<string[]> | null = null;
    if (amenL?.quality === 'unavailable') amenities = amenL;
    else if (amenL) {
      const names = get('amenities').split(';').map((s) => s.trim()).filter(Boolean);
      const canon: string[] = [];
      // "none" = the venue was checked and has NONE of the listed amenities (different from unavailable = not known).
      if (names.length === 1 && names[0].toLowerCase() === 'none') {
        amenities = { ...amenL, value: [] };
        names.length = 0;
      }
      for (const n of names) {
        const match = AMENITIES.find((a) => a.toLowerCase() === n.toLowerCase());
        if (match) { if (!canon.includes(match)) canon.push(match); }
        else err('amenities', `Unknown amenity "${n}". Use these, separated by ";": ${AMENITIES.join(', ')}.`);
      }
      if (names.length === 0 && amenities) { /* "none": verified/estimated empty list */ }
      else if (names.length === 0) err('amenities', 'Amenities is empty. List them separated by ";", write none if the venue has none of them, or label the group unavailable.');
      else if (canon.length === names.length || canon.length > 0) amenities = { ...amenL, value: canon };
    }

    // opening hours
    const hourCols = DAYS.map((d) => `hours_${d}` as Column);
    const hoursL = label('hours_quality', 'hours_source', hourCols, 'Opening hours');
    let hours: Group<DayHours[]> | null = null;
    if (hoursL?.quality === 'unavailable') hours = hoursL;
    else if (hoursL) {
      const days: DayHours[] = [];
      let ok = true;
      hourCols.forEach((col, weekday) => {
        const raw = get(col).replace(/[–—]/g, '-');
        if (raw === '') { err(col, `${col} is empty. Write HH:MM-HH:MM or "closed" for every day, or label the hours unavailable.`); ok = false; return; }
        if (raw.toLowerCase() === 'closed') { days.push({ weekday, isClosed: true, opensAt: null, closesAt: null }); return; }
        const m = /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(raw);
        const valid = (t: string) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(t);
        if (!m || !valid(m[1]) || !valid(m[2])) { err(col, `${col}: "${get(col)}" is not HH:MM-HH:MM (24 hour) or "closed".`); ok = false; return; }
        const opensAt = pad(m[1]);
        const closesAt = pad(m[2]);
        if (opensAt === closesAt) { err(col, `${col}: opening and closing time are the same. For 24 hours write 00:00-23:59.`); ok = false; return; }
        days.push({ weekday, isClosed: false, opensAt, closesAt });
      });
      if (ok) hours = { ...hoursL, value: days };
    }

    // photos
    const photoL = label('photos_quality', 'photos_source', ['photo_url', 'photo_caption'], 'Photos');
    let photos: Group<{ url: string; caption: string | null }> | null = null;
    if (photoL?.quality === 'unavailable') photos = photoL;
    else if (photoL) {
      const url = get('photo_url');
      if (!url) err('photo_url', 'photo_url is empty but photos are not labelled unavailable.');
      else if (!/^(https?:\/\/\S+|\/\S+)$/i.test(url)) err('photo_url', 'photo_url must start with http://, https:// or /.');
      else photos = { ...photoL, value: { url, caption: get('photo_caption') || null } };
    }

    if (errors.length === before && category && address && contact && prices && amenities && hours && photos) {
      venues.push({
        line, name, category, description: get('description') || null,
        latitude: lat, longitude: lng, collectedOn, collectedBy,
        address, contact, prices, amenities, hours, photos,
      });
    }
  });

  if (table.length === 1) errors.push({ line: 2, message: 'The file has a header but no venue rows.' });
  return { venues, errors, warnings };
}

/** Short human summary: how many venues per category and per label. */
export function summarize(venues: ImportVenue[]): string[] {
  const out: string[] = [];
  const byCat = new Map<string, number>();
  for (const v of venues) byCat.set(v.category, (byCat.get(v.category) ?? 0) + 1);
  out.push(`${venues.length} venue(s): ${[...byCat].map(([c, n]) => `${c} ${n}`).join(', ') || 'none'}`);
  for (const g of ['address', 'contact', 'prices', 'amenities', 'hours', 'photos'] as const) {
    const counts: Record<string, number> = {};
    for (const v of venues) counts[v[g].quality] = (counts[v[g].quality] ?? 0) + 1;
    out.push(`  ${g.padEnd(10)} ${Object.entries(counts).map(([q, n]) => `${q} ${n}`).join(', ')}`);
  }
  return out;
}

// ------------------------------------------------------------ quality gate

export interface Gate { minVenues: number; minPerCategory: number; minLabelledShare: number }
/** The Milestone 3 targets: at least 20 venues, 3 per category, 70% of the information groups verified or estimated. */
export const DEFAULT_GATE: Gate = { minVenues: 20, minPerCategory: 3, minLabelledShare: 0.7 };
const GROUPS = ['address', 'contact', 'prices', 'amenities', 'hours', 'photos'] as const;

export interface DataReport {
  total: number;
  perCategory: Record<string, number>;
  labelCounts: Record<(typeof GROUPS)[number], Record<string, number>>;
  /** verified + estimated groups divided by all groups. */
  labelledShare: number;
  /** Venues with 3 or more groups labelled unavailable (thin profiles). */
  thinVenues: { line: number; name: string; unavailable: number }[];
  noPhoto: string[];
  failures: string[];
}

/** Counts per category and label, and checks the target numbers. `failures` is empty when the data passes. */
export function buildReport(venues: ImportVenue[], gate: Gate = DEFAULT_GATE): DataReport {
  const perCategory: Record<string, number> = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const v of venues) perCategory[v.category] += 1;
  const labelCounts = Object.fromEntries(GROUPS.map((g) => [g, {} as Record<string, number>])) as DataReport['labelCounts'];
  let labelled = 0;
  const thinVenues: DataReport['thinVenues'] = [];
  for (const v of venues) {
    let unavailable = 0;
    for (const g of GROUPS) {
      const q = v[g].quality;
      labelCounts[g][q] = (labelCounts[g][q] ?? 0) + 1;
      if (q === 'unavailable') unavailable += 1;
      else labelled += 1;
    }
    if (unavailable >= 3) thinVenues.push({ line: v.line, name: v.name, unavailable });
  }
  const groupTotal = venues.length * GROUPS.length;
  const labelledShare = groupTotal === 0 ? 0 : labelled / groupTotal;

  const failures: string[] = [];
  if (venues.length < gate.minVenues) failures.push(`Only ${venues.length} valid venue(s); at least ${gate.minVenues} are needed.`);
  for (const c of CATEGORIES) {
    if (perCategory[c] < gate.minPerCategory) failures.push(`Category ${c} has ${perCategory[c]} venue(s); at least ${gate.minPerCategory} are needed.`);
  }
  if (labelledShare < gate.minLabelledShare) {
    failures.push(`Only ${Math.round(labelledShare * 100)}% of the information groups are verified or estimated; at least ${Math.round(gate.minLabelledShare * 100)}% are needed.`);
  }
  return { total: venues.length, perCategory, labelCounts, labelledShare, thinVenues, noPhoto: venues.filter((v) => v.photos.quality === 'unavailable').map((v) => v.name), failures };
}

/** The report as Markdown, for the final report section "Data collection and data quality". */
export function reportMarkdown(venues: ImportVenue[], warnings: Issue[], report: DataReport, generatedOn: string): string {
  const out: string[] = [`# Real venue data report`, '', `Generated ${generatedOn} from data/venues.csv.`, '', `**${report.total} venues**, ${Math.round(report.labelledShare * 100)}% of information groups verified or estimated.`, ''];
  out.push('## Venues per category', '', '| Category | Venues |', '|---|---|');
  for (const [c, n] of Object.entries(report.perCategory)) out.push(`| ${c} | ${n} |`);
  out.push('', '## Quality labels per information group', '', '| Group | verified | estimated | unavailable |', '|---|---|---|---|');
  for (const g of GROUPS) {
    const c = report.labelCounts[g];
    out.push(`| ${g} | ${c.verified ?? 0} | ${c.estimated ?? 0} | ${c.unavailable ?? 0} |`);
  }
  out.push('', '## Venues by collector', '', '| Collector | Venues |', '|---|---|');
  const by = new Map<string, number>();
  for (const v of venues) by.set(v.collectedBy, (by.get(v.collectedBy) ?? 0) + 1);
  for (const [who, n] of [...by].sort()) out.push(`| ${who} | ${n} |`);
  out.push('', '## Checks', '');
  if (report.failures.length === 0) out.push('- All target numbers are met.');
  else out.push(...report.failures.map((f) => `- NOT MET: ${f}`));
  if (report.thinVenues.length) out.push(`- Thin profiles (3 or more groups unavailable): ${report.thinVenues.map((t) => `${t.name} (line ${t.line})`).join(', ')}.`);
  out.push(`- Warnings reported by the checker: ${warnings.length}.`);
  return out.join('\n') + '\n';
}