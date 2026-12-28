// Organisation facts. Source: technophilesindia.com (home, about, contact pages), Dec 2026.
export const SITE = {
  name: 'Technophiles India',
  legalName: 'Technophiles India',
  url: (import.meta.env.VITE_SITE_URL || 'https://technophilesindia.com').replace(/\/$/, ''),
  tagline: 'Technology moves business forward. People move technology.',
  description:
    "We bring India's technology leaders together through exceptional events, meaningful conversations and strategic partnerships.",
  vision: "To become India's most trusted platform for connecting technology leaders.",
  email: 'info1@technophilesindia.com',
  phone: '+91 84336 43369',
  phoneHref: 'tel:+918433643369',
  address: {
    street: 'Om Heera Panna Mall, Oshiwara Police Station Road, Mhada Colony, Andheri West',
    city: 'Mumbai',
    region: 'Maharashtra',
    postalCode: '400102',
    country: 'IN',
  },
  mapQuery: 'Om Heera Panna Mall, Andheri West, Mumbai 400102',
  founder: { name: 'Noman Shaikh', title: 'Founder & Director' },
  // Add Instagram / X / YouTube channel URLs here when ready; only real profiles are shown.
  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/technophilesindia' },
    { name: 'Instagram', url: 'https://www.instagram.com/technophilesindia/' },
    { name: 'X', url: 'https://x.com/technophilesind' },
    { name: 'YouTube', url: 'https://www.youtube.com/@TechnophilesIndia' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597755598438' },
    { name: 'Pinterest', url: 'https://in.pinterest.com/heettechnophilesindia/' },
  ],
  // Raster logo for structured data (search engines). The site itself inlines the SVG (components/brand.jsx).
  logo: '/brand/technophiles-india-logo.png',
  ogImage: '/og-image.jpg',
  heroVideo: {
    // Copy these from the current site (/vid/banner-vid.mp4 and /vid/banner-vid-mob.mp4) into public/media/
    desktop: '/media/hero.mp4',
    mobile: '/media/hero-mobile.mp4',
    poster: '/media/hero-poster.jpg',
  },
}

export const STATS = [
  { value: '100', suffix: '+', label: 'Events', detail: 'Conferences, awards and roundtables', icon: 'CalendarDays' },
  { value: '5,000', suffix: '+', label: 'Technology leaders', detail: 'CIOs, CTOs and CISOs engaged', icon: 'Users' },
  { value: '2,000', suffix: '+', label: 'Brands', detail: 'Indian technology brands', icon: 'Building2' },
  { value: '15', suffix: '+', label: 'Sectors', detail: 'From BFSI to gaming', icon: 'Layers' },
  { value: '12', suffix: '+', label: 'Cities', detail: 'Across India', icon: 'MapPin' },
]

export const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  {
    label: 'What We Do',
    to: '/what-we-do',
    children: [
      { label: 'Conferences & Awards', to: '/what-we-do/conferences-awards' },
      { label: 'CXO Roundtables', to: '/what-we-do/cxo-roundtables' },
      { label: 'Bespoke Experiences', to: '/what-we-do/bespoke-experiences' },
      { label: 'Delegate Acquisition', to: '/what-we-do/delegate-acquisition' },
      { label: 'Audience & Engagement Solutions', to: '/what-we-do/audience-engagement' },
    ],
  },
  {
    label: 'Events',
    to: '/events',
    children: [
      { label: 'Upcoming Events', to: '/events' },
      { label: 'Past Events', to: '/events/past' },
      { label: 'Event Calendar 2027', to: '/event-calendar-2027' },
      { label: 'DevOps Events', to: '/devops-events' },
      { label: 'CIO Events', to: '/cio-events' },
      { label: 'CISO & Security Events', to: '/ciso-events' },
    ],
  },
  { label: 'Silicon Voices', to: '/silicon-voices' },
  { label: 'Our Partners', to: '/partners' },
  { label: 'Insights & Media', to: '/insights' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact Us', to: '/contact' },
]
