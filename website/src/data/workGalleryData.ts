export type WorkGalleryCategory =
  | 'All'
  | 'Award Ceremonies'
  | 'Conferences'
  | 'Happy Clients'
  | 'Product Launch'
  | 'Weddings';

export interface WorkGalleryItem {
  id: string;
  title: string;
  category: Exclude<WorkGalleryCategory, 'All'>;
  image: string;
  location: string;
  highlight: string;
}

export const WORK_GALLERY_FILTERS: WorkGalleryCategory[] = [
  'All',
  'Award Ceremonies',
  'Conferences',
  'Happy Clients',
  'Product Launch',
  'Weddings',
];

export const WORK_GALLERY_ITEMS: WorkGalleryItem[] = [
  {
    id: 'times-event',
    title: 'Times Event',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    location: 'Mumbai, IN',
    highlight: 'Grand corporate stage setup, LED entrance tunnel & VIP guest welcome.',
  },
  {
    id: 'hp-refiners-meet',
    title: 'HP Refiners meet',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
    location: 'New Delhi, IN',
    highlight: 'National leadership & partner hospitality desk with curated delegate welcome.',
  },
  {
    id: 'cscmp',
    title: 'CSCMP',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    location: 'Bengaluru, IN',
    highlight: 'Roundtable supply-chain summit with live emcee & gala dinner production.',
  },
  {
    id: 'apic',
    title: 'APIC',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80',
    location: 'Hyderabad, IN',
    highlight: 'International plenary conference stage with panoramic projection & audio.',
  },
  {
    id: 'advanz-pharma-meet',
    title: 'Advanz pharma meet',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
    location: 'Pune, IN',
    highlight: 'Annual healthcare convention with ballroom lighting & keynote hosting.',
  },
  {
    id: 'equirus-16th-anniversary',
    title: 'Equirus 16th anniversary',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1560439514-4e9645039924?auto=format&fit=crop&w=900&q=80',
    location: 'Ahmedabad, IN',
    highlight: 'Milestone celebration featuring custom stage branding & live performers.',
  },
  {
    id: 'kotak-event',
    title: 'Kotak Event',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=900&q=80',
    location: 'Mumbai, IN',
    highlight: 'Executive banking forum with branded media wall & digital check-in.',
  },
  {
    id: 'sugar-summit-conference',
    title: 'Sugar summit conference',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=900&q=80',
    location: 'Lucknow, IN',
    highlight: 'Industry keynote stage with custom podium, AV & simultaneous translation.',
  },
  {
    id: 'rotary-club-conference',
    title: 'Rotary club conference',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
    location: 'Jaipur, IN',
    highlight: 'Themed welcome arch, cultural showcase & community fellowship evening.',
  },
  {
    id: 'weddings',
    title: 'Weddings',
    category: 'Weddings',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
    location: 'Udaipur, IN',
    highlight: 'Destination waterfront mandap, floral lounge seating & royal baraat welcome.',
  },
  {
    id: 'our-happy-clients',
    title: 'Our Happy Clients',
    category: 'Happy Clients',
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80',
    location: 'Pan India',
    highlight: 'Ceremonial lamp lighting & executive partnerships across 150+ corporate events.',
  },
  {
    id: 'globoil-india-westin',
    title: 'Globoil India westin hotel',
    category: 'Conferences',
    image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
    location: 'Goa, IN',
    highlight: 'High-energy gala entertainment night with concert lighting & live singers.',
  },
  {
    id: 'v-guard-product-launch',
    title: 'V Guard product launch',
    category: 'Product Launch',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
    location: 'Kochi, IN',
    highlight: 'Grand ballroom dealer convention & illuminated product reveal showcase.',
  },
  {
    id: 'utkarsh-product-launch',
    title: 'Utkarsh Product Launch',
    category: 'Product Launch',
    image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=900&q=80',
    location: 'Varanasi, IN',
    highlight: 'Widescreen LED launch reveal with celebrity host & acoustic band.',
  },
  {
    id: 'seagate-product-launch',
    title: 'Seagate Product Launch',
    category: 'Product Launch',
    image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=900&q=80',
    location: 'Bengaluru, IN',
    highlight: 'Tech showcase experience zones, interactive demos & dark-room lighting.',
  },
  {
    id: 'hdfc-card-launch',
    title: 'HDFC Card Launch',
    category: 'Product Launch',
    image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80',
    location: 'Mumbai, IN',
    highlight: 'Fintech press unveil with VIP ribbon cutting & curated hospitality.',
  },
  {
    id: 'charmis-product-shoot',
    title: 'Charmis Product Shoot',
    category: 'Product Launch',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80',
    location: 'Mumbai, IN',
    highlight: 'Runway star-lit stage production with live dancers & brand reveal.',
  },
  {
    id: 'ridicon-india-award',
    title: 'Ridicon India Award',
    category: 'Award Ceremonies',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
    location: 'Gurugram, IN',
    highlight: 'Star-studded annual excellence awards with red-carpet welcome & live acts.',
  },
  {
    id: 'award-ceremony-architect',
    title: 'Award Ceremony Architect',
    category: 'Award Ceremonies',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80',
    location: 'Mumbai, IN',
    highlight: 'Architectural design honors night with golden-amber stage & orchestra.',
  },
  {
    id: 'aamby-velly-kta-meet',
    title: 'Aamby Velly KTA meet',
    category: 'Award Ceremonies',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f06b?auto=format&fit=crop&w=900&q=80',
    location: 'Lonavala, IN',
    highlight: 'Retreat & annual achievers gala with custom backdrop & live DJ night.',
  },
];

