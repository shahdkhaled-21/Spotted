-- =====================================================================
-- Spotted: seed data for development and tests
--
-- !!! PLACEHOLDER DATA ONLY !!!
-- Every venue below is FICTIONAL. Names, addresses, phone numbers,
-- hours, prices and coordinates are invented and say nothing about any
-- real place. Coordinates are only spread over Alexandria so the map
-- looks useful.
--
-- Data-quality labels in this file exist to exercise the interface.
-- A label such as 'verified' here does NOT mean anyone verified anything;
-- each provenance row says so in source_note.
--
-- Run after schema.sql (npm run db:setup does both). Safe to re-run.
-- =====================================================================

BEGIN;

TRUNCATE saved_comparison_items, saved_comparisons, saved_places, crowd_reports,
         data_provenance, photos, opening_hours, venue_amenities, amenities,
         venues, categories, users
RESTART IDENTITY CASCADE;

-- ---------- development account -------------------------------------
-- email: dev@spotted.example   (password is documented in backend/README.md)
INSERT INTO users (id, name, email, password_hash) VALUES
(1, 'Dev User', 'dev@spotted.example',
 '$2b$10$GrdHIbkQkn5G.rwXMIMd/.eQHM1BGZCQhMIQYa0yEfvdS9ioMcWdK');

-- ---------- categories and amenities --------------------------------
-- The five project categories (the filter panel loads them from GET /api/categories).
-- Only Cafe, Restaurant and Study space have placeholder venues.
INSERT INTO categories (id, name) VALUES
(1, 'Cafe'), (2, 'Restaurant'), (3, 'Study space'), (4, 'Fast food'), (5, 'Dessert');

INSERT INTO amenities (id, name) VALUES
(1, 'Wi-Fi'), (2, 'Power outlets'), (3, 'Air conditioning'), (4, 'Quiet zone'),
(5, 'Outdoor seating'), (6, 'Parking'), (7, 'Pet friendly'), (8, 'Sea view'),
(9, 'Wheelchair accessible'), (10, 'Group seating');

-- ---------- venues ---------------------------------------------------
-- V6 has no known price (price_level NULL, prices = unavailable).
-- V4 has no contact details. V5 has no photos. V7 has no opening hours.
INSERT INTO venues
    (id, name, category_id, description, address, latitude, longitude,
     phone, website, price_level, price_min_egp, price_max_egp)
VALUES
(1, 'Example Cafe 1 (fictional)', 1, 'Placeholder description. Not a real venue.',
    'Example Street 1, Smouha, Alexandria (placeholder)', 31.2150, 29.9440,
    '+20 000 000 0001', 'https://example.com/venue-1', 2, 60, 150),
(2, 'Example Study Space 2 (fictional)', 3, 'Placeholder description. Not a real venue.',
    'Example Street 2, Sidi Gaber, Alexandria (placeholder)', 31.2205, 29.9420,
    '+20 000 000 0002', 'https://example.com/venue-2', 1, 20, 60),
(3, 'Example Restaurant 3 (fictional)', 2, 'Placeholder description. Not a real venue.',
    'Example Street 3, Mansheya, Alexandria (placeholder)', 31.1990, 29.8900,
    '+20 000 000 0003', 'https://example.com/venue-3', 3, 200, 450),
(4, 'Example Cafe 4 (fictional)', 1, 'Placeholder description. Not a real venue.',
    'Example Street 4, Miami, Alexandria (placeholder)', 31.2640, 29.9990,
    NULL, NULL, 2, 70, 160),
(5, 'Example Study Space 5 (fictional)', 3, 'Placeholder description. Not a real venue.',
    'Example Street 5, Montaza, Alexandria (placeholder)', 31.2870, 30.0150,
    '+20 000 000 0005', 'https://example.com/venue-5', 1, 15, 50),
(6, 'Example Restaurant 6 (fictional)', 2, 'Placeholder description. Not a real venue.',
    'Example Street 6, Gleem, Alexandria (placeholder)', 31.2400, 29.9650,
    '+20 000 000 0006', 'https://example.com/venue-6', NULL, NULL, NULL),
(7, 'Example Cafe 7 (fictional)', 1, 'Placeholder description. Not a real venue.',
    'Example Street 7, Stanley, Alexandria (placeholder)', 31.2350, 29.9490,
    '+20 000 000 0007', 'https://example.com/venue-7', 4, 150, 350),
(8, 'Example Late-night Cafe 8 (fictional)', 1, 'Placeholder description. Not a real venue.',
    'Example Street 8, Sidi Bishr, Alexandria (placeholder)', 31.2750, 29.9800,
    '+20 000 000 0008', 'https://example.com/venue-8', 2, 80, 180);

-- ---------- amenities per venue --------------------------------------
INSERT INTO venue_amenities (venue_id, amenity_id) VALUES
(1, 1), (1, 2), (1, 3),
(2, 1), (2, 2), (2, 3), (2, 4),
(3, 3), (3, 5), (3, 6),
(4, 1), (4, 5), (4, 7),
(5, 1), (5, 2), (5, 4),
(6, 5), (6, 6),
(7, 1), (7, 5), (7, 8),
(8, 1), (8, 2), (8, 3),
(3, 9), (3, 10), (5, 9), (6, 10);

-- ---------- opening hours (weekday 0 = Sunday ... 6 = Saturday) ------
-- V1  daily 08:00-23:00
INSERT INTO opening_hours SELECT 1, d, '08:00', '23:00', false FROM generate_series(0, 6) d;
-- V2  09:00-22:00, CLOSED on Friday (weekday 5)
INSERT INTO opening_hours
SELECT 2, d, CASE WHEN d = 5 THEN NULL ELSE '09:00'::time END,
             CASE WHEN d = 5 THEN NULL ELSE '22:00'::time END, d = 5
FROM generate_series(0, 6) d;
-- V3  daily 12:00-01:00  (closes AFTER MIDNIGHT: closes_at < opens_at)
INSERT INTO opening_hours SELECT 3, d, '12:00', '01:00', false FROM generate_series(0, 6) d;
-- V4  daily 08:00-23:30
INSERT INTO opening_hours SELECT 4, d, '08:00', '23:30', false FROM generate_series(0, 6) d;
-- V5  daily 08:00-20:00
INSERT INTO opening_hours SELECT 5, d, '08:00', '20:00', false FROM generate_series(0, 6) d;
-- V6  daily 11:00-23:00
INSERT INTO opening_hours SELECT 6, d, '11:00', '23:00', false FROM generate_series(0, 6) d;
-- V7  no rows on purpose: opening hours are unavailable
-- V8  daily 18:00-02:00  (closes AFTER MIDNIGHT)
INSERT INTO opening_hours SELECT 8, d, '18:00', '02:00', false FROM generate_series(0, 6) d;

-- ---------- photos (placeholder image served by the backend) ----------
-- V5 has none (photos = unavailable).
INSERT INTO photos (venue_id, url, caption, sort_order) VALUES
(1, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(1, '/placeholders/placeholder.svg', 'Second placeholder photo', 1),
(2, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(3, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(4, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(6, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(7, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0),
(8, '/placeholders/placeholder.svg', 'Placeholder photo (not a real image)', 0);

-- ---------- data provenance (the data-trust labels) -------------------
-- Mix of all five labels. 'unavailable' rows: V4 contact, V5 photos,
-- V6 prices, V7 opening hours. The crowd group is derived from crowd_reports.
INSERT INTO data_provenance (venue_id, field_group, quality_label, source_note, updated_at)
SELECT t.venue_id, t.grp::field_group, t.label::data_quality_label,
       CASE t.label
            WHEN 'unavailable' THEN 'No value recorded'
            WHEN 'simulated'   THEN 'PLACEHOLDER: invented for development'
            ELSE 'PLACEHOLDER: label chosen only to test the UI, not a real check'
       END,
       CASE WHEN t.label = 'unavailable' THEN NULL
            ELSE timestamptz '2026-11-01 10:00:00+02' + t.venue_id * interval '1 hour' END
FROM (VALUES
 (1,'address','simulated'),(1,'opening_hours','estimated'),(1,'prices','estimated'),
 (1,'amenities','verified'),(1,'contact','simulated'),(1,'photos','simulated'),

 (2,'address','simulated'),(2,'opening_hours','verified'),(2,'prices','estimated'),
 (2,'amenities','verified'),(2,'contact','simulated'),(2,'photos','simulated'),

 (3,'address','simulated'),(3,'opening_hours','user_reported'),(3,'prices','estimated'),
 (3,'amenities','estimated'),(3,'contact','simulated'),(3,'photos','simulated'),

 (4,'address','simulated'),(4,'opening_hours','estimated'),(4,'prices','estimated'),
 (4,'amenities','user_reported'),(4,'contact','unavailable'),(4,'photos','simulated'),

 (5,'address','simulated'),(5,'opening_hours','estimated'),(5,'prices','estimated'),
 (5,'amenities','estimated'),(5,'contact','simulated'),(5,'photos','unavailable'),

 (6,'address','simulated'),(6,'opening_hours','estimated'),(6,'prices','unavailable'),
 (6,'amenities','estimated'),(6,'contact','simulated'),(6,'photos','simulated'),

 (7,'address','simulated'),(7,'opening_hours','unavailable'),(7,'prices','estimated'),
 (7,'amenities','estimated'),(7,'contact','simulated'),(7,'photos','simulated'),

 (8,'address','simulated'),(8,'opening_hours','estimated'),(8,'prices','estimated'),
 (8,'amenities','user_reported'),(8,'contact','simulated'),(8,'photos','simulated')
) AS t(venue_id, grp, label);

-- ---------- crowd reports (times are relative to when you seed) -------
-- Different ages on purpose. V2's only report is 5 hours old, which is older
-- than the staleness threshold (CROWD_STALE_MINUTES, default 120).
-- V5, V6, V7 have no reports: their crowd is unavailable.
INSERT INTO crowd_reports (venue_id, user_id, level, reported_at, quality_label) VALUES
(1, 1,    'busy',     now() - interval '3 hours',    'user_reported'),
(1, 1,    'moderate', now() - interval '10 minutes', 'user_reported'),
(2, 1,    'quiet',    now() - interval '5 hours',    'user_reported'),
(3, NULL, 'busy',     now() - interval '25 minutes', 'simulated'),
(4, 1,    'quiet',    now() - interval '40 minutes', 'user_reported'),
(8, NULL, 'moderate', now() - interval '2 minutes',  'simulated');

-- ---------- keep identity counters in step with the explicit ids ------
SELECT setval(pg_get_serial_sequence('users', 'id'),        (SELECT max(id) FROM users));
SELECT setval(pg_get_serial_sequence('categories', 'id'),   (SELECT max(id) FROM categories));
SELECT setval(pg_get_serial_sequence('amenities', 'id'),    (SELECT max(id) FROM amenities));
SELECT setval(pg_get_serial_sequence('venues', 'id'),       (SELECT max(id) FROM venues));
SELECT setval(pg_get_serial_sequence('photos', 'id'),       (SELECT max(id) FROM photos));
SELECT setval(pg_get_serial_sequence('crowd_reports', 'id'),(SELECT max(id) FROM crowd_reports));

COMMIT;