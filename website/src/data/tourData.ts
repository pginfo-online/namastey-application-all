export type RegionFilter = 'all' | 'north-america' | 'europe';

export type SeatTierId = 'front-pit' | 'orchestra' | 'grand-tier' | 'backstage-vip';

export interface SeatTier {
  id: SeatTierId;
  name: string;
  sectionCode: string;
  price: number;
  remaining: number;
  description: string;
  perks: string[];
}

export interface TourShow {
  id: string;
  dateISO: string;
  dateDisplay: string;
  dayOfWeek: string;
  city: string;
  country: string;
  region: Exclude<RegionFilter, 'all'>;
  venue: string;
  doorsTime: string;
  showTime: string;
  supportAct: string;
  availabilityLabel: 'Available' | 'Limited Seating' | 'Final Release';
  tiers: SeatTier[];
}

export interface PreviewTrack {
  id: string;
  number: string;
  title: string;
  duration: string;
  durationSec: number;
  instrumentation: string;
  note: string;
  frequencies: number[];
}

export interface PressQuote {
  id: string;
  quote: string;
  author: string;
  role: string;
  publication: string;
}

export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  sceneLabel: string;
  locationLabel: string;
  featuredShowId: string;
  fromScale: number;
  toScale: number;
  fromX: string;
  toX: string;
}

export const SERVICE_FEE_PER_TICKET = 4.5;
export const VINYL_ADDON_PRICE = 38;

export const TOUR_IMAGES = {
  heroStage: '/src/assets/images/hero_concert_stage_1796622501219.jpg',
  concertCrowd: '/src/assets/images/concert_crowd_atmosphere_1796625533011.jpg',
  concertCloseup: '/src/assets/images/concert_artist_closeup_1796625533279.jpg',
  concertBeams: '/src/assets/images/concert_stage_beams_1796625534402.jpg',
  artistPortrait: '/src/assets/images/artist_portrait_editorial_1796622501477.jpg',
  venueHall: '/src/assets/images/venue_acoustic_hall_1796622501192.jpg',
  vinylKeepsake: '/src/assets/images/vinyl_edition_keepsake_1796622502394.jpg',
} as const;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-piano-stage',
    src: TOUR_IMAGES.heroStage,
    alt: 'Sora Vale seated at a concert grand piano surrounded by chamber strings under a coral beam',
    sceneLabel: 'Center Stage · Grand Piano & Strings',
    locationLabel: 'Royal Albert Hall · London',
    featuredShowId: 'london-rah',
    fromScale: 1.0,
    toScale: 1.08,
    fromX: '0%',
    toX: '-1.5%',
  },
  {
    id: 'slide-crowd-lights',
    src: TOUR_IMAGES.concertCrowd,
    alt: 'Massive concert hall audience with raised hands and warm lights during live performance',
    sceneLabel: 'Full Hall · Sold-Out Arena Atmosphere',
    locationLabel: 'Brooklyn Paramount · New York',
    featuredShowId: 'nyc-paramount',
    fromScale: 1.07,
    toScale: 1.0,
    fromX: '-1.5%',
    toX: '1%',
  },
  {
    id: 'slide-stage-beams',
    src: TOUR_IMAGES.concertBeams,
    alt: 'Wide-angle chamber ensemble illuminated by vertical tungsten towers and atmospheric stage haze',
    sceneLabel: 'Stage Production · Tungsten & Haze Array',
    locationLabel: 'Tempodrom · Berlin',
    featuredShowId: 'berlin-tempodrom',
    fromScale: 1.0,
    toScale: 1.09,
    fromX: '1%',
    toX: '-1%',
  },
  {
    id: 'slide-artist-closeup',
    src: TOUR_IMAGES.concertCloseup,
    alt: 'Close-up live performance of Sora Vale playing grand piano and analog modular synth',
    sceneLabel: 'Live Performance · Prepared Piano & Synth',
    locationLabel: 'Salle Pleyel · Paris',
    featuredShowId: 'paris-pleyel',
    fromScale: 1.08,
    toScale: 1.01,
    fromX: '0%',
    toX: '1.5%',
  },
  {
    id: 'slide-architectural-hall',
    src: TOUR_IMAGES.venueHall,
    alt: 'Tiered European concert hall bathed in warm architectural light before evening curtain',
    sceneLabel: 'Historic Acoustics · Evening Prelude',
    locationLabel: 'Walt Disney Concert Hall · Los Angeles',
    featuredShowId: 'la-disney',
    fromScale: 1.0,
    toScale: 1.07,
    fromX: '-1%',
    toX: '1%',
  },
];

export const TOUR_SHOWS: TourShow[] = [
  {
    id: 'london-rah',
    dateISO: '2026-10-14',
    dateDisplay: 'Oct 14, 2026',
    dayOfWeek: 'Wed',
    city: 'London',
    country: 'United Kingdom',
    region: 'europe',
    venue: 'Royal Albert Hall',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Nadia Okafor (Solo Cello)',
    availabilityLabel: 'Limited Seating',
    tiers: [
      {
        id: 'front-pit',
        name: 'Front Pit Standing',
        sectionCode: 'ARENA-A',
        price: 92,
        remaining: 18,
        description: 'Unobstructed floor standing directly in front of the concert grand piano.',
        perks: ['Early entry at 18:30', 'Direct stage sightline'],
      },
      {
        id: 'orchestra',
        name: 'Orchestra Stalls',
        sectionCode: 'STALLS-B',
        price: 128,
        remaining: 42,
        description: 'Reserved acoustic-center seating aligned with the quadraphonic hall array.',
        perks: ['Reserved upholstered seat', 'Balanced room acoustics'],
      },
      {
        id: 'grand-tier',
        name: 'Grand Tier Balcony',
        sectionCode: 'TIER-C',
        price: 74,
        remaining: 64,
        description: 'Elevated panoramic view over the 34-piece chamber ensemble and lighting rig.',
        perks: ['Reserved balcony seat', 'Full stage geometry view'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 215,
        remaining: 6,
        description: 'Front-three-row reserved seat plus private afternoon soundcheck access.',
        perks: ['Soundcheck access at 16:45', 'Numbered tour program', 'Dedicated hall entrance'],
      },
    ],
  },
  {
    id: 'paris-pleyel',
    dateISO: '2026-10-18',
    dateDisplay: 'Oct 18, 2026',
    dayOfWeek: 'Sun',
    city: 'Paris',
    country: 'France',
    region: 'europe',
    venue: 'Salle Pleyel',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Nadia Okafor (Solo Cello)',
    availabilityLabel: 'Available',
    tiers: [
      {
        id: 'front-pit',
        name: 'Parterre Debout',
        sectionCode: 'PARTERRE-A',
        price: 88,
        remaining: 54,
        description: 'Intimate standing floor right beneath the curved timber stage canopy.',
        perks: ['Early entry at 18:30', 'Close-range ensemble view'],
      },
      {
        id: 'orchestra',
        name: 'Orchestre Reserved',
        sectionCode: 'ORCH-B',
        price: 124,
        remaining: 78,
        description: 'Main floor reserved seats calibrated for Salle Pleyel clarity.',
        perks: ['Reserved seat', 'Direct acoustic projection'],
      },
      {
        id: 'grand-tier',
        name: 'Corbeille Balcony',
        sectionCode: 'CORB-C',
        price: 68,
        remaining: 95,
        description: 'First-balcony wraparound seating with sweeping sightlines.',
        perks: ['Reserved balcony seat', 'Elevated stage view'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 205,
        remaining: 11,
        description: 'Prime orchestra seat plus soundcheck listening session and signed score sheet.',
        perks: ['Soundcheck access at 16:45', 'Signed score lithograph', 'Dedicated entrance'],
      },
    ],
  },
  {
    id: 'berlin-tempodrom',
    dateISO: '2026-10-22',
    dateDisplay: 'Oct 22, 2026',
    dayOfWeek: 'Thu',
    city: 'Berlin',
    country: 'Germany',
    region: 'europe',
    venue: 'Tempodrom',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Kaito & Maris',
    availabilityLabel: 'Final Release',
    tiers: [
      {
        id: 'front-pit',
        name: 'Innenraum Front',
        sectionCode: 'INNEN-A',
        price: 86,
        remaining: 9,
        description: 'Center circular arena floor surrounded by the 360-degree lighting columns.',
        perks: ['Early entry at 18:30', 'Center-ring floor access'],
      },
      {
        id: 'orchestra',
        name: 'Lower Bowl Seated',
        sectionCode: 'RANK-B',
        price: 118,
        remaining: 14,
        description: 'Tiered lower seating with unobstructed view of the grand piano and tape racks.',
        perks: ['Reserved seat', 'Elevated floor angle'],
      },
      {
        id: 'grand-tier',
        name: 'Upper Ring',
        sectionCode: 'RING-C',
        price: 66,
        remaining: 27,
        description: 'Upper circular amphitheater seating capturing the full architectural light show.',
        perks: ['Reserved seat', 'Full canopy perspective'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 198,
        remaining: 4,
        description: 'Best lower bowl seating, afternoon soundcheck visit, and limited tour folio.',
        perks: ['Soundcheck access at 16:45', 'Numbered tour program', 'Dedicated check-in'],
      },
    ],
  },
  {
    id: 'nyc-paramount',
    dateISO: '2026-11-05',
    dateDisplay: 'Nov 05, 2026',
    dayOfWeek: 'Thu',
    city: 'New York',
    country: 'United States',
    region: 'north-america',
    venue: 'Brooklyn Paramount',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Hollis Crane Trio',
    availabilityLabel: 'Limited Seating',
    tiers: [
      {
        id: 'front-pit',
        name: 'Main Floor Pit',
        sectionCode: 'FLOOR-A',
        price: 96,
        remaining: 22,
        description: 'Front floor standing inside the restored 1928 Brooklyn theater.',
        perks: ['Early entry at 18:30', 'Stage-front standing'],
      },
      {
        id: 'orchestra',
        name: 'Orchestra Reserved',
        sectionCode: 'ORCH-B',
        price: 136,
        remaining: 31,
        description: 'Seated main orchestra under the illuminated acoustic ceiling dome.',
        perks: ['Reserved plush seat', 'Center acoustic sweet spot'],
      },
      {
        id: 'grand-tier',
        name: 'Loge & Balcony',
        sectionCode: 'LOGE-C',
        price: 78,
        remaining: 49,
        description: 'Elevated theater balcony with crisp sightlines over the entire ensemble.',
        perks: ['Reserved balcony seat', 'Mezzanine lounge access'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 225,
        remaining: 7,
        description: 'Front orchestra seating, private rehearsal preview, and archival linen program.',
        perks: ['Soundcheck access at 16:45', 'Signed archival program', 'Priority doors'],
      },
    ],
  },
  {
    id: 'chicago-saltshed',
    dateISO: '2026-11-10',
    dateDisplay: 'Nov 10, 2026',
    dayOfWeek: 'Tue',
    city: 'Chicago',
    country: 'United States',
    region: 'north-america',
    venue: 'The Salt Shed (Indoors)',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Hollis Crane Trio',
    availabilityLabel: 'Available',
    tiers: [
      {
        id: 'front-pit',
        name: 'GA Floor Front',
        sectionCode: 'GA-A',
        price: 84,
        remaining: 68,
        description: 'Open standing floor in the historic timber-truss warehouse hall.',
        perks: ['Early entry at 18:30', 'Direct stage proximity'],
      },
      {
        id: 'orchestra',
        name: 'Grandstand Seated',
        sectionCode: 'GRAND-B',
        price: 115,
        remaining: 55,
        description: 'Elevated raked seating facing straight down the center aisle.',
        perks: ['Reserved seat', 'Clear raised sightline'],
      },
      {
        id: 'grand-tier',
        name: 'Mezzanine Rail',
        sectionCode: 'MEZZ-C',
        price: 72,
        remaining: 40,
        description: 'Upper mezzanine seating with dedicated bar and full room perspective.',
        perks: ['Reserved mezzanine seat', 'Private mezzanine bar'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 195,
        remaining: 9,
        description: 'Front grandstand seat, pre-doors ensemble rehearsal, and tour edition print.',
        perks: ['Soundcheck access at 16:45', 'Signed screenprint', 'Early merch access'],
      },
    ],
  },
  {
    id: 'la-disney',
    dateISO: '2026-11-16',
    dateDisplay: 'Nov 16, 2026',
    dayOfWeek: 'Mon',
    city: 'Los Angeles',
    country: 'United States',
    region: 'north-america',
    venue: 'Walt Disney Concert Hall',
    doorsTime: '19:00',
    showTime: '20:30',
    supportAct: 'Hollis Crane Trio',
    availabilityLabel: 'Final Release',
    tiers: [
      {
        id: 'front-pit',
        name: 'Front Orchestra Pit',
        sectionCode: 'FRONT-A',
        price: 112,
        remaining: 8,
        description: 'Intimate front rows inside the vineyard-style Douglas fir acoustic hall.',
        perks: ['Reserved front rows', 'Unamplified piano detail'],
      },
      {
        id: 'orchestra',
        name: 'Orchestra Terrace',
        sectionCode: 'TERR-B',
        price: 145,
        remaining: 19,
        description: 'Prime central terrace rows engineered for pinpoint orchestral balance.',
        perks: ['Reserved terrace seat', 'Reference acoustic zone'],
      },
      {
        id: 'grand-tier',
        name: 'Balcony & Choir Loft',
        sectionCode: 'BALC-C',
        price: 82,
        remaining: 34,
        description: 'High-angle architectural seating wrapping behind and above the string section.',
        perks: ['Reserved hall seat', 'Dramatic overhead view'],
      },
      {
        id: 'backstage-vip',
        name: 'Rehearsal Salon Package',
        sectionCode: 'SALON-VIP',
        price: 240,
        remaining: 3,
        description: 'Tour finale center terrace seats with afternoon dress rehearsal entry.',
        perks: ['Soundcheck access at 16:45', 'Numbered closing-night score', 'VIP concierge'],
      },
    ],
  },
];

export const STAGE_FEATURES = [
  {
    index: '01.',
    title: 'Quadraphonic Hall Array',
    description:
      'Custom four-corner acoustic dispersion places subtle tape loops behind the balcony while keeping the concert grand piano dry and intimate at center stage.',
  },
  {
    index: '02.',
    title: '34-Piece Chamber Ensemble',
    description:
      'Eighteen strings, six low brass, harp, and modular tape machines perform newly scored arrangements written specifically for historic reverberant rooms.',
  },
  {
    index: '03.',
    title: 'Architectural Tungsten & Coral Rig',
    description:
      'Zero LED walls or strobe clutter. Twelve vertical tungsten pillars and a single coral-vermilion wash shift gradually across the two-hour arc.',
  },
];

export const PREVIEW_TRACKS: PreviewTrack[] = [
  {
    id: 'track-01',
    number: '01',
    title: 'Bridgework in Minor',
    duration: '04:18',
    durationSec: 258,
    instrumentation: 'Prepared Grand Piano · Alto Flute · Tape Loop',
    note: 'Opening overture written on a damp Steinway in Hamburg.',
    frequencies: [220, 261.63, 329.63, 392.0],
  },
  {
    id: 'track-02',
    number: '02',
    title: 'Harbor Lamps (Act I)',
    duration: '05:04',
    durationSec: 304,
    instrumentation: '18 Strings · Bass Clarinet · Prophet-5',
    note: 'Slow-building string chorale arranged for multi-tiered halls.',
    frequencies: [196.0, 246.94, 293.66, 369.99],
  },
  {
    id: 'track-03',
    number: '03',
    title: 'Sodium Rain',
    duration: '03:52',
    durationSec: 232,
    instrumentation: 'French Horn Choir · Modular Percussion · Rhodes',
    note: 'Rhythmic centerpiece performed live with unquantized brass.',
    frequencies: [174.61, 220.0, 261.63, 349.23],
  },
  {
    id: 'track-04',
    number: '04',
    title: 'Last Ferry to Greenwich',
    duration: '06:11',
    durationSec: 371,
    instrumentation: 'Full 34-Piece Ensemble · Solo Voice',
    note: 'Closing encore fading down to a single unamplified cello.',
    frequencies: [164.81, 207.65, 246.94, 329.63],
  },
];

export const PRESS_QUOTES: PressQuote[] = [
  {
    id: 'press-1',
    quote:
      'Vale treats a concert hall like a living resonator—every brass swell feels physically sculpted into the masonry.',
    author: 'Elena Lindqvist',
    role: 'Senior Classical & Electronic Critic',
    publication: 'The Wire',
  },
  {
    id: 'press-2',
    quote:
      'Rarely does a crossover chamber tour balance fragile solo piano stillness with such overwhelming harmonic weight.',
    author: 'Marcus Vance',
    role: 'Music Editor',
    publication: 'Pitchfork Live',
  },
];
