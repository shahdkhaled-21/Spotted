import type { VenueDetail } from '../types/venue'
import { crowd, daysAgo, labelled, unavailable, weekHours } from './helpers'

// A mock venue is a VenueDetail without openNow. The mock API works that out
// from the opening hours, the way the real server does.
export type MockVenue = Omit<VenueDetail, 'openNow'>

// All names end in "(fictional)". These are development fixtures: the labels exist
// to exercise every UI state and do NOT mean anything was really verified.
export const MOCK_VENUES: MockVenue[] = [
  {
    // 1. Everything present, fresh crowd report
    id: 1,
    name: 'Example Cafe One (fictional)',
    category: 'Cafe',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.2055, longitude: 29.9248 },
    address: labelled('1 Example Street, Alexandria', 'simulated', daysAgo(10), 'Placeholder'),
    openingHours: labelled(weekHours('08:00', '23:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 2, minEgp: 100, maxEgp: 250 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Air conditioning'], 'verified', daysAgo(12), 'Fictional visit'),
    contact: labelled({ phone: '+20 000 000 0001', website: null }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('moderate', 25),
  },
  {
    // 2. Hours past midnight (18:00 to 01:00)
    id: 2,
    name: 'Example Late Diner (fictional)',
    category: 'Restaurant',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.1962, longitude: 29.9101 },
    address: labelled('2 Example Street, Alexandria', 'simulated', daysAgo(10), 'Placeholder'),
    openingHours: labelled(weekHours('18:00', '01:00'), 'verified', daysAgo(8), 'Fictional visit'),
    prices: labelled({ level: 3, minEgp: 250, maxEgp: 500 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Outdoor seating', 'Group seating'], 'estimated', daysAgo(10)),
    contact: labelled({ phone: null, website: 'https://example.com' }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('busy', 40),
  },
  {
    // 3. Closed one day a week (Friday), has Wi-Fi and Power outlets
    id: 3,
    name: 'Example Study Hub (fictional)',
    category: 'Study space',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.2123, longitude: 29.9334 },
    address: labelled('3 Example Street, Alexandria', 'verified', daysAgo(5), 'Fictional visit'),
    openingHours: labelled(weekHours('09:00', '22:00', 5), 'verified', daysAgo(5), 'Fictional visit'),
    prices: labelled({ level: 1, minEgp: 0, maxEgp: 100 }, 'estimated', daysAgo(10)),
    amenities: labelled(
      ['Wi-Fi', 'Power outlets', 'Air conditioning'],
      'verified',
      daysAgo(5),
      'Fictional visit',
    ),
    contact: unavailable(),
    photos: unavailable(),
    crowd: crowd('quiet', 15),
  },
    {
    // 4. Contact and photos unavailable
    id: 4,
    name: 'Example Dessert Corner (fictional)',
    category: 'Dessert',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.2008, longitude: 29.9172 },
    address: labelled('4 Example Street, Alexandria', 'simulated', daysAgo(10), 'Placeholder'),
    openingHours: labelled(weekHours('12:00', '24:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 2, minEgp: 100, maxEgp: 250 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Outdoor seating'], 'estimated', daysAgo(10)),
    contact: unavailable(),
    photos: unavailable(),
    crowd: crowd('quiet', 60),
  },
  {
    // 5. Stale crowd report (older than 120 minutes)
    id: 5,
    name: 'Example Burger Spot (fictional)',
    category: 'Fast food',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.2189, longitude: 29.9421 },
    address: labelled('5 Example Street, Alexandria', 'simulated', daysAgo(10), 'Placeholder'),
    openingHours: labelled(weekHours('11:00', '02:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 1, minEgp: 40, maxEgp: 100 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Parking', 'Group seating'], 'estimated', daysAgo(10)),
    contact: labelled({ phone: '+20 000 000 0005', website: null }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('busy', 300), // 5 hours old, so isStale is true
  },
  {
    // 6. Opening hours unavailable, so openNow will be null
    id: 6,
    name: 'Example Garden Cafe (fictional)',
    category: 'Cafe',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.1994, longitude: 29.9285 },
    address: labelled('6 Example Street, Alexandria', 'simulated', daysAgo(10), 'Placeholder'),
    openingHours: unavailable(),
    prices: labelled({ level: 3, minEgp: 250, maxEgp: 500 }, 'estimated', daysAgo(10)),
    amenities: labelled(
      ['Wi-Fi', 'Outdoor seating', 'Wheelchair accessible'],
      'verified',
      daysAgo(6),
      'Fictional visit',
    ),
    contact: labelled({ phone: null, website: 'https://example.com' }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('moderate', 90),
  },
  {
    // 7. No crowd reports at all
    id: 7,
    name: 'Example Quiet Corner (fictional)',
    category: 'Study space',
    description: 'Fictional venue used for development.',
    location: { latitude: 31.2101, longitude: 29.9142 },
    address: labelled('7 Example Street, Alexandria', 'verified', daysAgo(4), 'Fictional visit'),
    openingHours: labelled(weekHours('08:00', '20:00'), 'verified', daysAgo(4), 'Fictional visit'),
    prices: labelled({ level: 2, minEgp: 100, maxEgp: 250 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Power outlets'], 'verified', daysAgo(4), 'Fictional visit'),
    contact: unavailable(),
    photos: unavailable(),
    crowd: unavailable(), // no reports: value null, label "unavailable" (contract rule 4.5.2)
  },
]