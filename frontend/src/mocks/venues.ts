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
    name: 'Example Cafe 1 (fictional)',
    category: 'Cafe',
    description: 'Classic Alexandria seaside cafe with Mediterranean views, high-speed Wi-Fi, and historic charm.',
    location: { latitude: 31.2185, longitude: 29.9415 },
    address: labelled('Corniche Road, Sidi Gaber, Alexandria', 'verified', daysAgo(10), 'Verified visit'),
    openingHours: labelled(weekHours('08:00', '23:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 2, minEgp: 50, maxEgp: 140 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Power outlets', 'Outdoor seating'], 'verified', daysAgo(12), 'Verified visit'),
    contact: labelled({ phone: '+20 3 487 2341', website: 'https://spotted.alex/venue-1' }, 'verified', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('moderate', 25),
  },
  {
    // 2. Hours past midnight (18:00 to 01:00)
    id: 2,
    name: 'Example Study Space 2 (fictional)',
    category: 'Study space',
    description: 'Spacious quiet space for remote work and study with power outlets at every desk.',
    location: { latitude: 31.1985, longitude: 29.9040 },
    address: labelled('Fouad Street, Downtown, Alexandria', 'simulated', daysAgo(10), 'Simulated entry'),
    openingHours: labelled(weekHours('18:00', '01:00'), 'verified', daysAgo(8), 'Verified visit'),
    prices: labelled({ level: 1, minEgp: 30, maxEgp: 90 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Air conditioning', 'Wi-Fi', 'Power outlets'], 'estimated', daysAgo(10)),
    contact: labelled({ phone: '+20 3 486 9872', website: 'https://spotted.alex/venue-2' }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('busy', 40),
  },
  {
    // 3. Closed one day a week (Friday), has Wi-Fi and Power outlets
    id: 3,
    name: 'Example Restaurant 3 (fictional)',
    category: 'Restaurant',
    description: 'Authentic Mediterranean seafood and dining with open-air terrace in the historic quarter.',
    location: { latitude: 31.1970, longitude: 29.8950 },
    address: labelled('Tahrir Square, Mansheya, Alexandria', 'verified', daysAgo(5), 'Verified visit'),
    openingHours: labelled(weekHours('09:00', '22:00', 5), 'verified', daysAgo(5), 'Verified visit'),
    prices: labelled({ level: 3, minEgp: 150, maxEgp: 400 }, 'estimated', daysAgo(10)),
    amenities: labelled(
      ['Outdoor seating', 'Air conditioning'],
      'verified',
      daysAgo(5),
      'Verified visit',
    ),
    contact: labelled({ phone: '+20 3 480 1209', website: 'https://spotted.alex/venue-3' }, 'verified', daysAgo(5)),
    photos: unavailable(),
    crowd: crowd('quiet', 15),
  },
  {
    // 4. Contact and photos unavailable
    id: 4,
    name: 'Example Cafe 4 (fictional)',
    category: 'Cafe',
    description: 'Seaside cafe located on the iconic Corniche with outdoor breeze and sunset views.',
    location: { latitude: 31.2825, longitude: 30.0130 },
    address: labelled('Al Montazah Corniche Promenade, Alexandria', 'simulated', daysAgo(10), 'Simulated entry'),
    openingHours: labelled(weekHours('10:00', '24:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 2, minEgp: 70, maxEgp: 180 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Outdoor seating'], 'estimated', daysAgo(10)),
    contact: unavailable(),
    photos: unavailable(),
    crowd: crowd('quiet', 60),
  },
  {
    // 5. Stale crowd report (older than 120 minutes)
    id: 5,
    name: 'Example Study Space 5 (fictional)',
    category: 'Study space',
    description: 'Modern co-working and meeting hub equipped with fiber-optic internet and espresso bar.',
    location: { latitude: 31.2135, longitude: 29.9485 },
    address: labelled('Victor Emmanuel Sq, Smouha, Alexandria', 'verified', daysAgo(10), 'Verified visit'),
    openingHours: labelled(weekHours('08:30', '22:00'), 'estimated', daysAgo(10)),
    prices: labelled({ level: 1, minEgp: 60, maxEgp: 150 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Power outlets', 'Air conditioning'], 'estimated', daysAgo(10)),
    contact: labelled({ phone: '+20 3 429 8810', website: 'https://spotted.alex/venue-5' }, 'verified', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('busy', 300), // 5 hours old, so isStale is true
  },
  {
    // 6. Opening hours unavailable, so openNow will be null
    id: 6,
    name: 'Example Restaurant 6 (fictional)',
    category: 'Restaurant',
    description: 'Family-friendly coastal dining with expansive sea panoramas and Mediterranean specialties.',
    location: { latitude: 31.2420, longitude: 29.9660 },
    address: labelled('Glim Beach Promenade, Alexandria', 'simulated', daysAgo(10), 'Simulated entry'),
    openingHours: unavailable(),
    prices: labelled({ level: 3, minEgp: 120, maxEgp: 300 }, 'estimated', daysAgo(10)),
    amenities: labelled(
      ['Outdoor seating', 'Air conditioning'],
      'verified',
      daysAgo(6),
      'Verified visit',
    ),
    contact: labelled({ phone: '+20 3 583 4402', website: 'https://spotted.alex/venue-6' }, 'simulated', daysAgo(10)),
    photos: unavailable(),
    crowd: crowd('moderate', 90),
  },
  {
    // 7. No crowd reports at all
    id: 7,
    name: 'Example Cafe 7 (fictional)',
    category: 'Cafe',
    description: 'Specialty coffee roastery overlooking Stanley Bay and bridge with terrace seating.',
    location: { latitude: 31.2335, longitude: 29.9495 },
    address: labelled('Stanley Bay Promenade, Alexandria', 'verified', daysAgo(4), 'Verified visit'),
    openingHours: labelled(weekHours('07:30', '23:00'), 'verified', daysAgo(4), 'Verified visit'),
    prices: labelled({ level: 4, minEgp: 150, maxEgp: 350 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Outdoor seating'], 'verified', daysAgo(4), 'Verified visit'),
    contact: labelled({ phone: '+20 3 546 7731', website: 'https://spotted.alex/venue-7' }, 'verified', daysAgo(4)),
    photos: unavailable(),
    crowd: unavailable(), // no reports: value null, label "unavailable" (contract rule 4.5.2)
  },
  {
    // 8. Late night harbor cafe
    id: 8,
    name: 'Example Late-night Cafe 8 (fictional)',
    category: 'Cafe',
    description: 'Late-night harbor-side cafe near the Citadel with fresh pastries and sea breeze.',
    location: { latitude: 31.2125, longitude: 29.8850 },
    address: labelled('Qaitbay Citadel Way, Bahary, Alexandria', 'verified', daysAgo(3), 'Verified visit'),
    openingHours: labelled(weekHours('11:00', '01:00'), 'verified', daysAgo(3), 'Verified visit'),
    prices: labelled({ level: 2, minEgp: 80, maxEgp: 220 }, 'estimated', daysAgo(10)),
    amenities: labelled(['Wi-Fi', 'Power outlets', 'Outdoor seating'], 'verified', daysAgo(3), 'Verified visit'),
    contact: labelled({ phone: '+20 3 480 3391', website: 'https://spotted.alex/venue-8' }, 'verified', daysAgo(3)),
    photos: unavailable(),
    crowd: crowd('quiet', 45),
  },
]
