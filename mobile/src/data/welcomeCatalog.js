/**
 * Curated catalog for Namastey's "Book a Welcome" + Live101-inspired
 * live artist & entertainment experiences.
 */

export const TOP_HOSTS = [
  {
    id: 'host-1',
    name: 'Aarav Mehta',
    role: 'Sufi & Acoustic Vocalist',
    category: 'Singers',
    city: 'Mumbai, IN',
    rating: 4.9,
    welcomesHosted: 140,
    priceLabel: 'From ₹12,000',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Verified Live101-style soulful Sufi & unplugged welcome performer for VIP arrivals, sangeets, and intimate soirées.',
    specialties: ['Airport VIP Welcome', 'Sufi Reception', 'Acoustic Sunset'],
  },
  {
    id: 'host-2',
    name: 'Meera Kapoor',
    role: 'Celebrity Emcee & Host',
    category: 'Emcees',
    city: 'Delhi NCR, IN',
    rating: 4.9,
    welcomesHosted: 210,
    priceLabel: 'From ₹15,000',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'High-energy bilingual emcee & traditional tilak welcome host for corporate summits, weddings, and red-carpet arrivals.',
    specialties: ['Corporate Welcome', 'Red Carpet Host', 'Grand Wedding'],
  },
  {
    id: 'host-3',
    name: 'Rohan & The Vibe',
    role: 'Unplugged Live Band',
    category: 'Live Bands',
    city: 'Bengaluru, IN',
    rating: 4.8,
    welcomesHosted: 95,
    priceLabel: 'From ₹24,000',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: '4-piece acoustic & indie-fusion band creating unforgettable live musical welcomes at hotels, villas, and private parties.',
    specialties: ['Villa Party Welcome', 'Hotel Lobby Gig', 'Cocktail Welcome'],
  },
  {
    id: 'host-4',
    name: 'Ananya Sharma',
    role: 'Classical & Folk Dancer',
    category: 'Cultural',
    city: 'Jaipur, IN',
    rating: 5.0,
    welcomesHosted: 180,
    priceLabel: 'From ₹18,000',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    bio: 'Royal Rajasthani & classical welcome troupe curator offering aarti, flower shower, and folk dance receptions.',
    specialties: ['Royal Heritage Welcome', 'Airport Aarti', 'Palace Entry'],
  },
  {
    id: 'host-5',
    name: 'DJ Kabir',
    role: 'Afro-House & Bollywood DJ',
    category: 'DJs',
    city: 'Goa, IN',
    rating: 4.8,
    welcomesHosted: 165,
    priceLabel: 'From ₹16,000',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
    bio: 'Sunset rooftop and villa welcome DJ blending melodic house, percussion, and upbeat celebratory sets.',
    specialties: ['Sunset Rooftop Welcome', 'After-Party', 'Yacht Welcome'],
  },
];

export const UPCOMING_WELCOMES = [
  {
    id: 'welcome-1',
    title: 'Sunset Rooftop Welcome',
    location: 'Mumbai, IN',
    timeLabel: 'Tonight  10:30 PM',
    category: 'Celebration Welcome',
    price: '₹14,999',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80',
    description:
      'A signature Namastey welcome experience combining a warm floral reception, acoustic live singer, curated welcome drinks, and red-carpet hospitality.',
    highlights: [
      'Traditional Aarti & Fresh Garland Welcome',
      'Live Unplugged Vocalist / Guitarist (60 mins)',
      'Dedicated Welcome Host & Photography',
    ],
  },
  {
    id: 'welcome-2',
    title: 'Royal Heritage Airport Welcome',
    location: 'Jaipur, IN',
    timeLabel: 'Tomorrow  6:00 PM',
    category: 'VIP Arrival',
    price: '₹19,999',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80',
    description:
      'Greet your VIP guests right at the terminal or hotel porte-cochère with dhol, folk artists, rose-petal shower, and chauffeur coordination.',
    highlights: [
      'Airport / Station Meet & Greet Concierge',
      'Live Dhol & Folk Welcome Troupe',
      'Chilled Refreshments & Custom Placard',
    ],
  },
  {
    id: 'welcome-3',
    title: 'Corporate Summit Grand Welcome',
    location: 'Bengaluru, IN',
    timeLabel: 'Fri  7:30 PM',
    category: 'Corporate',
    price: '₹24,999',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
    description:
      'Elevate executive arrivals and gala openings with a verified emcee, ambient instrumentalist, and seamless guest check-in.',
    highlights: [
      'Verified Bilingual Emcee & Concierge Desk',
      'Live Saxophone / Violin Ambient Set',
      'VIP Lounge Escort & Welcome Hampers',
    ],
  },
];

export const ARTIST_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'Singers', label: 'Singers' },
  { id: 'Live Bands', label: 'Live Bands' },
  { id: 'DJs', label: 'DJs' },
  { id: 'Emcees', label: 'Emcees' },
  { id: 'Cultural', label: 'Cultural' },
];

export const AI_PROMPTS = [
  {
    id: 'ai-1',
    prompt: 'Airport VIP welcome with live Sufi singer',
    recommendation: {
      title: 'Royal Sufi Arrival Welcome',
      packageHint: 'Grand Indian',
      themeHint: 'Traditional',
      hostName: 'Aarav Mehta',
      estimatedPrice: '₹16,500',
      summary: 'Includes terminal meet & greet, rose-petal tilak, and 60-min live Sufi acoustic welcome at the venue.',
    },
  },
  {
    id: 'ai-2',
    prompt: 'Sunset rooftop welcome party with DJ & host',
    recommendation: {
      title: 'Sunset Rooftop Welcome',
      packageHint: 'Celebration',
      themeHint: 'Modern',
      hostName: 'DJ Kabir',
      estimatedPrice: '₹14,999',
      summary: 'Includes floral welcome setup, sunset DJ set, and dedicated welcome concierge.',
    },
  },
  {
    id: 'ai-3',
    prompt: 'Corporate guest welcome with emcee & live band',
    recommendation: {
      title: 'Executive Gala Welcome',
      packageHint: 'Classic',
      themeHint: 'Corporate',
      hostName: 'Meera Kapoor',
      estimatedPrice: '₹24,999',
      summary: 'Includes red-carpet guest reception, verified emcee, and unplugged 4-piece band.',
    },
  },
];

