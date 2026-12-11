/**
 * Tests for the venue CSV importer's reading and checking (DATA-4). No database needed.
 */
import { describe, expect, it } from 'vitest';
import { COLUMNS, CATEGORIES, buildReport, parseArea, parseCsv, reportMarkdown, summarize, validateRows } from '../scripts/lib/venueCsv';

const TODAY = '2026-11-27';

/** A complete, valid row (fictional values: only the format matters here). */
const VALID: Record<string, string> = {
  name: 'Test Cafe One',
  category: 'cafe',
  description: 'A test row',
  address: '1 Test Street, Alexandria',
  address_quality: 'verified',
  address_source: 'Visited by the team on 20 Nov 2026',
  latitude: '31.2065',
  longitude: '29.9249',
  phone: '+20 100 000 0000',
  website: 'https://example.com/test-cafe',
  contact_quality: 'estimated',
  contact_source: 'Phone number from the venue sign',
  price_level: '2',
  price_min_egp: '60',
  price_max_egp: '150',
  prices_quality: 'estimated',
  prices_source: 'Menu seen on 20 Nov 2026',
  amenities: 'wi-fi; Power outlets',
  amenities_quality: 'verified',
  amenities_source: 'Visited 20 Nov 2026',
  hours_sun: '08:00-23:00', hours_mon: '8:00-23:00', hours_tue: '08:00-23:00', hours_wed: '08:00-23:00',
  hours_thu: '08:00-23:00', hours_fri: 'closed', hours_sat: '12:00-01:00',
  hours_quality: 'estimated',
  hours_source: 'Sign on the door',
  photo_url: 'https://example.com/photo.jpg',
  photo_caption: 'Taken by the team',
  photos_quality: 'verified',
  photos_source: 'Photo taken by the team',
  collected_on: '2026-11-20',
  collected_by: 'Nada',
};

const toCsv = (rows: Record<string, string>[], columns: readonly string[] = COLUMNS) => {
  const q = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [columns.join(','), ...rows.map((r) => columns.map((c) => q(r[c] ?? '')).join(','))].join('\r\n') + '\r\n';
};
const check = (...rows: Record<string, string>[]) => validateRows(parseCsv(toCsv(rows)), TODAY);
const row = (over: Record<string, string>) => ({ ...VALID, ...over });
const messages = (r: ReturnType<typeof check>) => r.errors.map((e) => `${e.column ?? ''}: ${e.message}`).join('\n');

describe('parseCsv', () => {
  it('reads quoted fields, escaped quotes, commas, line breaks and a BOM', () => {
    const text = '\uFEFFa,b,c\r\n1,"x, y","say ""hi"""\r\n"two\nlines",,z\r\n';
    expect(parseCsv(text)).toEqual([['a', 'b', 'c'], ['1', 'x, y', 'say "hi"'], ['two\nlines', '', 'z']]);
  });
  it('skips empty lines and accepts a file without a final line break', () => {
    expect(parseCsv('a,b\n\n1,2')).toEqual([['a', 'b'], ['1', '2']]);
  });
  it('rejects a quote that is never closed', () => {
    expect(() => parseCsv('a,b\n"oops,2')).toThrow(/quoted field/);
  });
});

describe('validateRows: a valid row', () => {
  it('is accepted and cleaned up (category case, amenity names, padded times)', () => {
    const r = check(VALID);
    expect(r.errors).toEqual([]);
    const v = r.venues[0];
    expect(v).toMatchObject({ name: 'Test Cafe One', category: 'Cafe', latitude: 31.2065, longitude: 29.9249, collectedOn: '2026-11-20' });
    expect(v.amenities).toEqual({ quality: 'verified', value: ['Wi-Fi', 'Power outlets'], source: 'Visited 20 Nov 2026' });
    expect(v.prices).toMatchObject({ quality: 'estimated', value: { level: 2, minEgp: 60, maxEgp: 150 } });
    if (v.hours.quality === 'unavailable') throw new Error('hours should be labelled');
    expect(v.hours.value).toHaveLength(7);
    expect(v.hours.value[1]).toMatchObject({ weekday: 1, opensAt: '08:00', closesAt: '23:00' }); // "8:00" padded
    expect(v.hours.value[5]).toMatchObject({ weekday: 5, isClosed: true, opensAt: null });
    expect(v.hours.value[6]).toMatchObject({ opensAt: '12:00', closesAt: '01:00' }); // past midnight is kept
  });

  it('accepts unavailable groups with empty values and no source', () => {
    const r = check(row({
      address_quality: 'unavailable', address: '', address_source: '',
      contact_quality: 'unavailable', phone: '', website: '', contact_source: '',
      prices_quality: 'unavailable', price_level: '', price_min_egp: '', price_max_egp: '', prices_source: '',
      photos_quality: 'unavailable', photo_url: '', photo_caption: '', photos_source: '',
    }));
    expect(r.errors).toEqual([]);
    expect(r.venues[0].prices).toEqual({ quality: 'unavailable', source: null });
    expect(summarize(r.venues).join('\n')).toContain('unavailable 1');
  });
});

describe('validateRows: the data-honesty rules', () => {
  it('rejects a group with no quality label (never guess)', () => {
    expect(messages(check(row({ prices_quality: '' })))).toMatch(/prices_quality: Prices has no quality label/);
  });
  it('rejects simulated and user_reported for collected data', () => {
    expect(messages(check(row({ address_quality: 'simulated' })))).toMatch(/not allowed for collected data/);
    expect(messages(check(row({ address_quality: 'user_reported' })))).toMatch(/not allowed for collected data/);
  });
  it('rejects an unknown label', () => {
    expect(messages(check(row({ address_quality: 'checked' })))).toMatch(/is not a label/);
  });
  it('requires a source note for verified and estimated groups', () => {
    expect(messages(check(row({ address_source: '' })))).toMatch(/address_source: Address is verified but has no source note/);
    expect(messages(check(row({ hours_source: '' })))).toMatch(/hours_source/);
  });
  it('rejects a value on an unavailable group', () => {
    const r = check(row({ contact_quality: 'unavailable' })); // phone and website are still filled
    expect(r.errors.map((e) => e.column)).toEqual(['phone', 'website']);
  });
  it('rejects a labelled group whose value is empty', () => {
    expect(messages(check(row({ address: '' })))).toMatch(/Address is empty/);
    expect(messages(check(row({ photo_url: '' })))).toMatch(/photo_url is empty/);
    expect(messages(check(row({ phone: '', website: '' })))).toMatch(/needs a phone or a website/);
  });
  it('warns (does not fail) when a source points at Google Maps', () => {
    const r = check(row({ address_source: 'Copied from Google Maps' }));
    expect(r.errors).toEqual([]);
    expect(r.warnings[0].message).toMatch(/Google Maps/);
  });
});

describe('validateRows: value checks', () => {
  it('checks category, coordinates and the collection date', () => {
    expect(messages(check(row({ category: 'Bakery' })))).toMatch(/Category must be one of/);
    expect(messages(check(row({ latitude: 'abc' })))).toMatch(/Latitude must be a number/);
    expect(messages(check(row({ collected_on: '2026-13-40' })))).toMatch(/real date/);
    expect(messages(check(row({ collected_on: '2026-12-01' })))).toMatch(/in the future/);
    expect(messages(check(row({ collected_by: '' })))).toMatch(/collected_by/);
  });
  it('warns when the coordinates are outside Alexandria (swapped?)', () => {
    const r = check(row({ latitude: '29.9249', longitude: '31.2065' }));
    expect(r.errors).toEqual([]);
    expect(r.warnings[0].message).toMatch(/outside Alexandria/);
  });
  it('checks prices', () => {
    expect(messages(check(row({ price_level: '5' })))).toMatch(/1 to 4/);
    expect(messages(check(row({ price_min_egp: '200', price_max_egp: '100' })))).toMatch(/higher than/);
    expect(messages(check(row({ price_min_egp: '-5' })))).toMatch(/whole number/);
  });
  it('checks amenities against the agreed list', () => {
    expect(messages(check(row({ amenities: 'Wi-Fi; Sea view' })))).toMatch(/Unknown amenity "Sea view"/);
    expect(messages(check(row({ amenities: '' })))).toMatch(/Amenities is empty/);
  });
  it('checks every opening-hours cell', () => {
    expect(messages(check(row({ hours_mon: '' })))).toMatch(/hours_mon is empty/);
    expect(messages(check(row({ hours_tue: '25:00-26:00' })))).toMatch(/not HH:MM-HH:MM/);
    expect(messages(check(row({ hours_wed: '9am-5pm' })))).toMatch(/not HH:MM-HH:MM/);
    expect(messages(check(row({ hours_thu: '10:00-10:00' })))).toMatch(/same/);
    expect(check(row({ hours_thu: '09:00–17:00' })).errors).toEqual([]); // en dash is accepted
  });
  it('checks phone and website formats', () => {
    expect(messages(check(row({ phone: 'call me' })))).toMatch(/Phone number looks wrong/);
    expect(messages(check(row({ website: 'example.com' })))).toMatch(/http/);
  });
});

describe('validateRows: the file as a whole', () => {
  it('rejects duplicate venue names (any letter case)', () => {
    const r = check(VALID, row({ name: 'TEST CAFE ONE' }));
    expect(messages(r)).toMatch(/Duplicate venue name \(also on line 2\)/);
    expect(r.errors[0].line).toBe(3);
  });
  it('reports every problem with its line number and imports nothing from a bad row', () => {
    const r = check(VALID, row({ name: 'Bad One', prices_quality: '' }), row({ name: 'Good Two' }));
    expect(r.errors.map((e) => e.line)).toEqual([3]);
    expect(r.venues.map((v) => v.name)).toEqual(['Test Cafe One', 'Good Two']);
  });
  it('rejects unknown and missing columns (typos must not lose data silently)', () => {
    const typo = COLUMNS.map((c) => (c === 'address_quality' ? 'adress_quality' : c));
    const r = validateRows(parseCsv(toCsv([VALID], typo)), TODAY);
    expect(r.errors.map((e) => e.message).join('\n')).toMatch(/Unknown column "adress_quality"/);
    expect(r.errors.map((e) => e.message).join('\n')).toMatch(/Missing column "address_quality"/);
  });
  it('rejects an empty file and a header without rows', () => {
    expect(validateRows([], TODAY).errors[0].message).toMatch(/empty/);
    expect(validateRows(parseCsv(toCsv([])), TODAY).errors[0].message).toMatch(/no venue rows/);
  });
  it('flags a row with more cells than the header (a comma inside a value without quotes)', () => {
    const text = toCsv([VALID]).trimEnd() + ',extra\r\n';
    expect(validateRows(parseCsv(text), TODAY).errors[0].message).toMatch(/cells but the header has/);
  });
});

describe('N-4: study area, duplicates, price check and the quality gate', () => {
  const area = parseArea('31.19,31.23,29.90,29.95');
  const inArea = (...rows: Record<string, string>[]) => validateRows(parseCsv(toCsv(rows)), TODAY, { area });

  it('parseArea reads four numbers and rejects nonsense', () => {
    expect(area).toEqual({ latMin: 31.19, latMax: 31.23, lngMin: 29.9, lngMax: 29.95 });
    expect(() => parseArea('1,2,3')).toThrow(/four numbers/);
    expect(() => parseArea('31.3,31.1,29.9,29.95')).toThrow(/latMin < latMax/);
  });
  it('with a study area, a venue outside it is an ERROR (without one it stays a warning)', () => {
    expect(inArea(VALID).errors).toEqual([]);
    expect(messages(inArea(row({ latitude: '31.30' })))).toMatch(/outside the study area/);
    expect(messages(inArea(row({ latitude: '29.9249', longitude: '31.2065' })))).toMatch(/outside the study area/);
    expect(check(row({ latitude: '31.30' })).errors).toEqual([]);
  });
  it('rejects a fictional placeholder name in the real data', () => {
    expect(messages(check(row({ name: 'Example Cafe 1 (fictional)' })))).toMatch(/fictional placeholder/);
  });
  it('warns about a repeated address (letter case and punctuation ignored) but does not fail', () => {
    const r = check(VALID, row({ name: 'Test Cafe Two', address: '1 TEST street,  Alexandria' }));
    expect(r.errors).toEqual([]);
    expect(r.warnings.find((w) => w.column === 'address')?.message).toMatch(/line 2/);
  });
  it('warns when the price range does not fit the price level', () => {
    expect(check(row({ price_level: '1', price_min_egp: '300', price_max_egp: '400' })).warnings[0].message).toMatch(/price_level 1 means 0 to 100/);
    expect(check(row({ price_level: '4', price_min_egp: '60', price_max_egp: '90' })).warnings[0].message).toMatch(/over 500/);
    expect(check(VALID).warnings).toEqual([]); // level 2 with 60 to 150 overlaps 100 to 250
  });

  const venuesOf = (rows: Record<string, string>[]) => {
    const r = validateRows(parseCsv(toCsv(rows)), TODAY);
    expect(r.errors).toEqual([]);
    return r;
  };
  const dataset = (n: number, over: Record<string, string> = {}) =>
    Array.from({ length: n }, (_, i) =>
      row({ name: `Venue ${i}`, address: `${i} Street`, category: CATEGORIES[i % CATEGORIES.length], ...over }),
    );

  it('the quality gate passes with 20 venues, 3+ per category and enough labelled groups', () => {
    const r = venuesOf(dataset(20));
    const report = buildReport(r.venues);
    expect(report.total).toBe(20);
    expect(report.perCategory).toEqual({ Cafe: 4, Restaurant: 4, 'Study space': 4, 'Fast food': 4, Dessert: 4 });
    expect(report.failures).toEqual([]);
    expect(report.labelledShare).toBe(1);
  });
  it('the quality gate names every shortfall', () => {
    const report = buildReport(venuesOf(dataset(7)).venues);
    expect(report.failures.join('\n')).toMatch(/Only 7 valid venue/);
    expect(report.failures.join('\n')).toMatch(/Category Cafe has 2/);
    const thin = dataset(20, { address_quality: 'unavailable', address: '', address_source: '', photos_quality: 'unavailable', photo_url: '', photo_caption: '', photos_source: '', prices_quality: 'unavailable', price_level: '', price_min_egp: '', price_max_egp: '', prices_source: '', contact_quality: 'unavailable', phone: '', website: '', contact_source: '' });
    const r = buildReport(venuesOf(thin).venues);
    expect(r.failures.join('\n')).toMatch(/information groups are verified or estimated/);
    expect(r.thinVenues).toHaveLength(20);
    expect(r.noPhoto).toHaveLength(20);
  });
  it('writes a Markdown report with counts per category, label and collector', () => {
    const r = venuesOf(dataset(20));
    const md = reportMarkdown(r.venues, r.warnings, buildReport(r.venues), '2026-12-14');
    expect(md).toMatch(/\*\*20 venues\*\*/);
    expect(md).toMatch(/\| Cafe \| 4 \|/);
    expect(md).toMatch(/\| Nada \| 20 \|/);
    expect(md).toMatch(/All target numbers are met/);
  });
});