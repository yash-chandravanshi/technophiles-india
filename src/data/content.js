import { PARTNER_LOGOS, NEW_EPISODES, asset } from './media'
import { REMOTE_PARTNERS, REMOTE_EPISODES, REMOTE_POSTS, REMOTE_BLOG_SETTINGS } from './remote'
/*
 * Site content collections (CMS-ready). Sources noted per block.
 * Anything marked `draft` is copy written for the redesign — review before launch.
 */

// Services — source: services listed on technophilesindia.com; descriptions are draft copy.
export const SERVICES = [
  {
    slug: 'conferences-awards',
    title: 'Conferences & Awards',
    short: 'Flagship conferences and award nights that put India’s technology leaders on one stage.',
    photo: 'Keynote on stage at a flagship conference',
    image: asset('/media/gallery/dine-with-devops-vii-delhi-2026/5.webp'),
    intro:
      'From The CIO Collective to Dine with DevOps and India GCC Connect, our flagship conferences combine sharp programming with a senior, verified audience — and recognise the teams and leaders moving Indian technology forward.',
    included: [
      'A programme of keynotes and panels built with the community',
      'Awards that recognise engineering teams and technology leaders',
      'A curated audience of CIOs, CTOs, CISOs and engineering heads',
      'Partner visibility through keynotes, panels, awards and exhibit spaces',
      'End-to-end production: venue, stage, AV, content and hospitality',
    ],
    examples: ['the-cio-collective-iii-2027', 'sundowner-with-devops-ii-2026', 'dine-with-devops-ix-bengaluru-2027'],
    faq: [
      ['What kinds of conferences does Technophiles India run?', 'Flagship technology conferences and award nights for CIOs, CISOs, DevOps and platform leaders, AI and data leaders and GCC heads — including The CIO Collective, Dine with DevOps, Sundowner with DevOps, AppSec Live, India AI Day and India GCC Connect.'],
      ['Can my company present or sponsor an award?', 'Yes. Partners can host keynotes, join panels, present awards or exhibit. Send a partnership enquiry and the team will share the options for the event you are interested in.'],
    ],
  },
  {
    slug: 'cxo-roundtables',
    title: 'CXO Roundtables',
    short: 'Closed-door conversations for small groups of senior leaders, hosted with a technology partner.',
    photo: 'CXO roundtable in session, candid',
    image: asset('/media/gallery/sundowner-with-devops-ii-2026/8.webp'),
    intro:
      'Our roundtables bring a small, invited group of CIOs, CTOs and CISOs into one room with a host partner for an honest, moderated conversation — followed by dinner. Partners get time with decision-makers; leaders get a conversation worth leaving the office for.',
    included: [
      'Guest list built around your target accounts and roles',
      'Invitations, qualification and confirmations by our delegate team',
      'A discussion theme and moderator matched to the audience',
      'Premium venues in Mumbai, Bengaluru, Delhi, Hyderabad, Pune and Chennai',
      'Attendee reporting after the event',
    ],
    examples: ['code-defines-the-cloud-pune-2026', 'scaling-agentic-engineering-bengaluru-2027'],
    showRoundtables: true,
    faq: [
      ['How many leaders attend a CXO roundtable?', 'Roundtables are deliberately small so everyone can contribute. The exact size is agreed with the host partner for each edition.'],
      ['Who hosts Technophiles roundtables?', 'Technology partners host each roundtable. Recent hosts include Rubrik, Orca Security, Snyk, GitLab, Yubico, LaunchDarkly, Sysdig, Dynatrace and NVIDIA with Digital Track.'],
    ],
  },
  {
    slug: 'bespoke-experiences',
    title: 'Bespoke Experiences',
    short: 'Private experiences designed around your audience — from executive retreats to golf days.',
    photo: 'Executive retreat or golf day, golden hour',
    image: asset('/media/gallery/sundowner-with-devops-ii-2026/1.webp'),
    intro:
      'Some conversations need a different setting. We design private experiences for brands that want time with a specific group of leaders: executive retreats, golf days, dinners and launch evenings, planned and produced end to end.',
    included: [
      'A concept and format designed around your objective',
      'Guest curation and personal invitations',
      'Venue, travel and hospitality management',
      'Content, moderation and on-ground production',
      'Follow-up and reporting',
    ],
    examples: [],
    caseNotes: [
      { title: 'The Exclusive Golf Retreat', detail: 'Proofpoint with St. Fox · 25–26 Sep 2026 · JW Marriott Bengaluru Prestige' },
      { title: 'The Release Layer — A Bespoke Executive Experience', detail: 'LaunchDarkly · 8 Oct 2026 · The Ritz-Carlton, Bengaluru' },
    ],
    faq: [
      ['What is a bespoke corporate experience?', 'A private event designed for one brand and one audience — for example an executive retreat, golf day or launch dinner — with the guest list, format and venue built around the brand’s goals.'],
    ],
  },
  {
    slug: 'delegate-acquisition',
    title: 'Delegate Acquisition',
    short: 'We find, qualify and confirm the senior decision-makers your event needs.',
    photo: 'Registration desk welcoming senior delegates',
    image: asset('/media/gallery/india-gcc-connect-ii-2026/1.webp'),
    intro:
      'A room is only as good as who is in it. Our delegate acquisition team draws on a community of 5,000+ technology leaders to fill your event with the right roles, from the right companies — and make sure they turn up.',
    included: [
      'Audience definition by role, seniority, industry and city',
      'Personal outreach to our community of technology leaders',
      'Qualification against your criteria',
      'Confirmations, reminders and day-of coordination',
      'Attendance reporting',
    ],
    examples: [],
    faq: [
      ['What is delegate acquisition?', 'It is the work of identifying, inviting, qualifying and confirming the right senior attendees for an event, so the audience matches what the host or sponsor needs.'],
    ],
  },
  {
    slug: 'audience-engagement',
    title: 'Audience & Engagement Solutions',
    short: 'Email marketing, database services and engagement programmes that keep you in front of technology buyers.',
    photo: 'Leaders in conversation during a networking break',
    image: asset('/media/gallery/dine-with-devops-ii-mumbai-2024/7.webp'),
    intro:
      'Between events, we help brands stay visible to India’s technology decision-makers through targeted email campaigns, database services and engagement programmes built on our community.',
    included: [
      'Targeted email marketing to technology leaders',
      'Database services for segmentation and outreach',
      'Content and video amplification, including Silicon Voices',
      'Programmes that connect events and always-on engagement',
    ],
    examples: [],
    faq: [
      ['Do you offer email marketing to technology leaders?', 'Yes. Technophiles India offers email marketing and database services for brands that want to reach technology decision-makers in India.'],
    ],
  },
]

export const PROCESS = [
  { title: 'Brief', text: 'We start with your objective, audience and timeline.' },
  { title: 'Audience design', text: 'We define who needs to be in the room — by role, sector and city.' },
  { title: 'Programme', text: 'Themes, speakers and formats shaped with the community.' },
  { title: 'Production', text: 'Venue, stage, content and hospitality, run by our team on the day.' },
  { title: 'Follow-up', text: 'Attendance and engagement reporting, and the next conversation.' },
]

export const PRINCIPLES = [
  { title: 'People first', text: 'Technology’s purpose comes from people. Every format is designed around the conversations leaders want to have.' },
  { title: 'Curated, not crowded', text: 'We would rather fill a room with the right 50 leaders than the wrong 500.' },
  { title: 'Partners as hosts', text: 'Brands join the conversation as hosts and contributors, not just logos on a backdrop.' },
]

// Homepage "Our event experiences"
export const FORMATS = [
  { name: 'Sundowner with DevOps', line: 'Open-air, silent-conference keynotes and awards at sunset.', to: '/events/sundowner-with-devops-iii-2027', photo: 'Sundowner terrace at golden hour', tone: 'deep', image: asset('/media/gallery/sundowner-with-devops-ii-2026/5.webp') },
  { name: 'Dine with DevOps', line: 'Keynotes, panels and awards for DevOps leaders, over dinner.', to: '/devops-events', photo: 'Dinner tables mid-conversation', tone: 'warm', image: asset('/media/gallery/dine-with-devops-ii-mumbai-2024/3.webp') },
  { name: 'CXO Roundtables', line: 'Closed-door conversations hosted with technology partners.', to: '/what-we-do/cxo-roundtables', photo: 'Roundtable discussion, close crop', tone: 'ink', image: asset('/media/gallery/sundowner-with-devops-ii-2026/8.webp') },
  { name: 'Technology Conferences', line: 'The CIO Collective, AppSec Live, India AI Day and more.', to: '/events', photo: 'Full ballroom, keynote on stage', tone: 'deep', image: asset('/media/gallery/dine-with-devops-vii-delhi-2026/4.webp') },
  { name: 'GCC Leadership Events', line: 'India GCC Connect, for Global Capability Centre leaders.', to: '/gcc-events', photo: 'GCC leaders on a panel', tone: 'warm', image: asset('/media/gallery/india-gcc-connect-ii-2026/2.webp') },
  { name: 'Awards & Recognition', line: 'Honouring the teams and leaders moving technology forward.', to: '/what-we-do/conferences-awards', photo: 'Award winners on stage', tone: 'ink', image: asset('/media/gallery/dine-with-devops-ii-mumbai-2024/1.webp') },
]

// Industries — source: sectors on technophilesindia.com, extended per brief.
export const INDUSTRIES = [
  { name: 'Information Technology', icon: 'Monitor' },
  { name: 'Banking & Financial Services', icon: 'Landmark' },
  { name: 'Healthcare & Pharma', icon: 'HeartPulse' },
  { name: 'Manufacturing', icon: 'Factory' },
  { name: 'Retail & E-commerce', icon: 'ShoppingBag' },
  { name: 'Cybersecurity', icon: 'ShieldCheck' },
  { name: 'Cloud Computing', icon: 'Cloud' },
  { name: 'Artificial Intelligence', icon: 'BrainCircuit' },
  { name: 'Global Capability Centres', icon: 'Globe2' },
]

// Leadership — source: technophilesindia.com/about-us.php. Portraits to be supplied.
export const TEAM = [
  { name: 'Noman Shaikh', role: 'Founder & Director' },
  { name: 'Hamza Shaikh', role: 'Director of Partnerships' },
  { name: 'Maaz Shaikh', role: 'Director of Sales' },
  { name: 'Reem D’abreo', role: 'Director of Partnerships' },
  { name: 'Taimur Khan', role: 'Director of Sales — India' },
  { name: 'Muskaan Shaikh', role: 'Production Head' },
  { name: 'Shikhar Singh', role: 'Head of Awards & Delegates' },
  { name: 'Nikita Jaiswar', role: 'Head of Awards Division' },
  { name: 'Babita Rastogi', role: 'Delegate Acquisition Executive' },
]

// Milestones — built only from dated events on the current site and the 2027 calendar.
export const MILESTONES = [
  { year: '2024', title: 'Dine with DevOps begins', text: 'The first Dine with DevOps in Bengaluru (August), Dine with AlphaSec for security leaders (October) and Dine with DevOps II in Mumbai, reported by ANI, PTI and Business Standard.' },
  { year: '2025', title: 'New flagships', text: 'The CIO Collective launches in Delhi, India GCC Connect in Bengaluru, and the DevOps series goes open-air with its first Sundowner edition in Mumbai.' },
  { year: '2026', title: 'A national calendar', text: 'AppSec Live and India AI Day join the line-up, Dine with DevOps reaches its seventh edition, and Sundowner with DevOps II is covered by The Economic Times.' },
  { year: '2027', title: 'Twelve flagships, five cities', text: 'A full calendar across Mumbai, Bengaluru, Delhi, Goa and Hyderabad — from The CIO Collective III in February to India AI Day in December.' },
]

// Brands that have hosted, sponsored, partnered or spoken at Technophiles events.
// Logos: technophilesindia.com/partners.php and the event sites (public/media/partners/).
// Names below without a logo file yet show as text until one is added.
const NAMED_ONLY = ['Rubrik', 'Orca Security', 'Wiz', 'Sysdig', 'NVIDIA', 'LaunchDarkly', 'Proofpoint', 'Saviynt', 'Redis', 'DevZero', 'eMudhra', 'Mastercard RiskRecon', 'HCLTech', 'Checkmarx', 'Digital Track']
const norm = (n) => String(n).toLowerCase().replace(/[^a-z0-9]/g, '')
const BUILT_IN_PARTNERS = [
  ...PARTNER_LOGOS.map((p) => ({ name: p.name, logo: asset(p.logo) })),
  ...NAMED_ONLY.map((name) => ({ name, logo: null })),
]
/* A partner logo uploaded with a roundtable in /admin joins the same list, so
   the event page finds it the way it finds every other logo. */
const known = new Set(BUILT_IN_PARTNERS.map((p) => norm(p.name)))
export const PARTNERS = [...BUILT_IN_PARTNERS, ...REMOTE_PARTNERS.filter((p) => !known.has(norm(p.name)) && known.add(norm(p.name)))]

export const PARTNER_GROUPS = [
  { title: 'Roundtable hosts', names: ['Rubrik', 'Orca Security', 'Snyk', 'GitLab', 'Wiz', 'Sysdig', 'Dynatrace', 'Yubico', 'LaunchDarkly', 'Acronis', 'Redis', 'Cisco', 'Ping Identity', 'Digital.ai', 'Last9', 'DevZero', 'Saviynt', 'Proofpoint'] },
  { title: 'Conference partners and speakers', names: ['HCLTech', 'YugabyteDB', 'Upwind', 'Orca Security', 'Checkmarx', 'Canarys Automations', 'Last9'] },
  { title: 'Co-hosts and channel partners', names: ['St. Fox', 'Digital Track', 'iValue', 'Inspirit Vision'] },
  { title: 'Media partners', names: ['The Economic Times'] },
]

export const SPONSORSHIP = [
  { title: 'Title partner', text: 'Lead an event with naming, keynote and the most visible presence on the day.' },
  { title: 'Keynote & panel partner', text: 'Share your point of view from the stage, alongside the community’s leaders.' },
  { title: 'Awards partner', text: 'Present an award category and recognise the teams moving technology forward.' },
  { title: 'Roundtable host', text: 'Host a closed-door conversation with a curated group of CXOs.' },
  { title: 'Exhibit partner', text: 'Meet leaders one-to-one at your space through the evening.' },
  { title: 'Podcast partner', text: 'Bring your experts and customers to Silicon Voices.' },
]

// Media coverage — sources: press links on technophilesindia.com and economictimes.indiatimes.com.
export const MEDIA = [
  {
    id: 'et-sundowner-2026',
    publication: 'The Economic Times',
    headline: 'An evening of innovation, insights and networking: Technophiles India hosts 8th edition of Sundowner with DevOps',
    date: 'December 2026',
    iso: '2026-12-07',
    url: 'https://economictimes.indiatimes.com/tech/technology/an-evening-of-innovation-insights-networking-technophiles-india-hosts-8th-edition-of-sundowner-with-devops/articleshow/136528377.cms',
    event: 'sundowner-with-devops-ii-2026',
    summary: 'ET on the open-air, silent-conference evening in Mumbai: keynotes from Upwind, Orca Security and Checkmarx, panels on cloud-native security and intelligent operations, and YugabyteDB’s Leadership Awards.',
    featured: true,
  },
  {
    id: 'et-alphasec-2025',
    publication: 'The Economic Times',
    headline: 'Dine with AlphaSec 2025: A Landmark Gathering for Cybersecurity Leaders',
    date: '18 Sep 2025',
    iso: '2025-09-18',
    url: 'https://economictimes.indiatimes.com/tech/dine-with-alphasec-2025-a-landmark-gathering-for-cybersecurity-leaders/articleshow/123968019.cms',
    event: 'dine-with-alphasec-ii-2025',
  },
  {
    id: 'infotech-dwd2-2024',
    publication: 'Infotech Report',
    headline: 'Dine with DevOps II 2024: Shaping the Future of DevOps',
    date: '13 Dec 2024',
    iso: '2024-12-13',
    url: 'https://infotech.report/top-stories/canarys-automations-hosts-largest-devops-event:-dine-with-devops-ii-2024',
    event: 'dine-with-devops-ii-mumbai-2024',
  },
  {
    id: 'ani-dwd2-2024',
    publication: 'ANI',
    headline: 'Canarys and Technophiles India successfully host ‘Dine with DevOps II 2024’ — paving the way for the future of DevOps',
    date: '11 Dec 2024',
    iso: '2024-12-11',
    url: 'https://www.aninews.in/news/business/canarys-and-technophiles-india-successfully-host-dine-with-devops-ii-2024-paving-the-way-for-the-future-of-devops20241211101755/',
    event: 'dine-with-devops-ii-mumbai-2024',
    alsoIn: [
      { name: 'Business Standard', url: 'https://www.business-standard.com/content/press-releases-ani/canarys-and-technophiles-india-successfully-host-dine-with-devops-ii-2024-paving-the-way-for-the-future-of-devops-124121100353_1.html' },
      { name: 'PTI', url: 'https://www.ptinews.com/press-release/canarys-and-technophiles-india-successfully-host-dine-with-devops-ii-2024-paving-the-way-for-the-future-of-devops/2070457' },
      { name: 'The Print', url: 'https://theprint.in/ani-press-releases/canarys-and-technophiles-india-successfully-host-dine-with-devops-ii-2024-paving-the-way-for-the-future-of-devops/2397490/' },
      { name: 'PR Newswire', url: 'https://www.prnewswire.com/in/news-releases/canarys-and-technophiles-india-successfully-host-dine-with-devops-ii-2024--paving-the-way-for-the-future-of-devops-302327871.html' },
    ],
  },
  {
    id: 'republic-dwd-2024',
    publication: 'Republic World',
    headline: 'Technophiles India’s Dine with DevOps 2024: a benchmark for immersive tech events in Bengaluru',
    date: '10 Oct 2024',
    iso: '2024-10-10',
    url: 'https://www.republicworld.com/initiatives/technophiles-india-s-dine-with-devops-2024-a-benchmark-for-immersive-tech-events-in-bengaluru',
    event: 'dine-with-devops-i-bengaluru-2024',
  },
]
export const PUBLICATIONS = ['The Economic Times', 'ANI', 'Business Standard', 'PTI', 'The Print', 'Republic World', 'PR Newswire']

// Silicon Voices — source: technophilesindia.com/silicon-voices.php. Titles summarise each conversation's topic.
const EARLIER_EPISODES = [
  { id: 'TexJdrnlSDQ', guest: 'Ayyanar Jeyakrishnan', role: 'Executive Director, Wells Fargo', title: 'Gen AI in DevOps and cloud-native engineering', topic: 'devops' },
  { id: 'Qv1CNGC6x_k', guest: 'Nalin Agrawal', role: 'Dynatrace', title: 'AIOps and causal AI for observability', topic: 'ai' },
  { id: '4ic9BazEyvY', guest: 'Abhishek Jain', role: 'Director of Technology, Adda247', title: 'Tech leadership, scaling DevOps, and build vs. buy', topic: 'leadership' },
  { id: '04J5kmP1EVM', guest: 'Pradeep Upadhyay', role: 'Head of Engineering, Easebuzz', title: 'DevOps challenges in the age of AI', topic: 'devops' },
  { id: '5SMbpuRkvrM', guest: 'Kuldeep Singh Tomar', role: 'Head of Infosec, Games24x7', title: 'Information security in gaming', topic: 'security' },
  { id: '2QmrvxB3bWM', guest: 'Anand Aggarwal', role: 'The CIO Collective', title: 'Cloud, cybersecurity and data privacy', topic: 'security' },
  { id: '_uQtLtQgkDI', guest: 'Pyush Maheshwari', role: 'The CIO Collective', title: 'AI hallucination and cybersecurity', topic: 'ai' },
  { id: 'WQcPlp-9ePw', guest: 'Zahid Ansari', role: 'The CIO Collective', title: 'AI, data and cybersecurity in retail', topic: 'ai' },
  { id: 'wF9O0kxa56Y', guest: 'Alok Shankar Pandey', role: 'The CIO Collective', title: 'Cybersecurity in critical infrastructure', topic: 'security' },
  { id: '-WgcEhQ9hc4', guest: 'Dr. Nikhil Kumar Nigam', role: 'Silicon Voices × The CIO Collective', title: 'Cybersecurity and automation in EdTech', topic: 'security' },
  { id: 'smDh0Q12CP0', guest: 'Dushyant', role: 'The CIO Collective', title: 'Cloud trends and AI in security', topic: 'security' },
  { id: 'Hk-Ii23quD0', guest: 'Himanshu Jessie Wadia', role: 'Technology leader', title: '6G, AI and the cloud', topic: 'ai' },
  { id: 'ukfuFAQ6le0', guest: 'Anand Kumar Keshri', role: 'Technology leader', title: 'Gen AI and cybersecurity', topic: 'ai' },
  { id: 'LtSMfzf2oBI', guest: 'Anuprita Daga', role: 'Cybersecurity leader', title: 'From the floor at Sundown with DevOps', topic: 'leadership' },
]
/** Silicon Voices on YouTube (youtube.com/@TechnophilesIndia), newest first. */
const BUILT_IN_EPISODES = [...NEW_EPISODES, ...EARLIER_EPISODES]
/*
 * With the YouTube playlist connected, it is the list of episodes: a video
 * added there shows up here at the next build. Episodes written in this file
 * that are not in the playlist are kept rather than silently dropped.
 */
const fromPlaylist = new Set(REMOTE_EPISODES.map((e) => e.id))
export const EPISODES = REMOTE_EPISODES.length
  ? [...REMOTE_EPISODES, ...BUILT_IN_EPISODES.filter((e) => !fromPlaylist.has(e.id))]
  : BUILT_IN_EPISODES
export const EPISODE_TOPICS = {
  all: 'All episodes',
  ai: 'AI & Data',
  security: 'Cybersecurity',
  devops: 'DevOps & Cloud',
  leadership: 'Leadership',
}

// Topic hubs (SEO landing pages). Intros are draft copy.
export const TOPIC_PAGES = {
  devops: {
    path: '/devops-events',
    h1: 'DevOps events in India',
    title: 'DevOps Events & Conferences in India 2027',
    description: 'Upcoming DevOps, platform engineering and SRE events in India: Dine with DevOps, Sundowner with DevOps, The DevOps Club and Testing Days, by Technophiles India.',
    intro: 'India’s DevOps, platform engineering and SRE leaders meet at Technophiles events in Mumbai, Bengaluru, Delhi and Goa — from the Dine with DevOps evenings to the open-air Sundowner with DevOps and three days at The DevOps Club.',
  },
  cio: {
    path: '/cio-events',
    h1: 'CIO events and conferences in India',
    title: 'CIO Events & Conferences in India 2027',
    description: 'CIO conferences and technology leadership events in India: The CIO Collective, India AI Day and India GCC Connect, plus closed-door CXO roundtables.',
    intro: 'Where India’s CIOs, CTOs and senior IT leaders compare notes on AI, cybersecurity, cloud and data — at The CIO Collective, India AI Day, India GCC Connect and invitation-only CXO roundtables.',
  },
  ciso: {
    path: '/ciso-events',
    h1: 'CISO and cybersecurity events in India',
    title: 'CISO & Cybersecurity Events in India 2027',
    description: 'Cybersecurity events for CISOs and security leaders in India: AppSec Live, Dine with AlphaSec, Sundowner with CISOs and security roundtables.',
    intro: 'Security leaders from across Indian enterprises meet at AppSec Live, Dine with AlphaSec and Sundowner with CISOs, and in closed-door roundtables hosted by security partners.',
  },
  ai: {
    path: '/ai-events',
    h1: 'AI and data events in India',
    title: 'AI & Data Events in India 2027 — India AI Day',
    description: 'AI and data events for enterprise technology leaders in India, including India AI Day in Mumbai.',
    intro: 'India AI Day brings CIOs, CDOs and AI leaders together on what it takes to put data and AI to work — strategy, platforms, governance and results.',
  },
  gcc: {
    path: '/gcc-events',
    h1: 'GCC leadership events in India',
    title: 'GCC Events in India 2027 — India GCC Connect',
    description: 'Events for Global Capability Centre (GCC) leaders in India: India GCC Connect in Bengaluru and Hyderabad.',
    intro: 'India GCC Connect brings together the leaders of Global Capability Centres to talk talent, technology and the next phase of India’s GCC growth.',
  },
}

// General FAQs (answer-engine friendly: direct, factual, self-contained).
export const FAQ_GENERAL = [
  ['What is Technophiles India?', 'Technophiles India is a Mumbai-based technology events and community company. It runs technology conferences, awards, closed-door CXO roundtables, bespoke experiences and the Silicon Voices video podcast, connecting CIOs, CTOs, CISOs and engineering leaders with each other and with technology brands across 12+ Indian cities.'],
  ['Which events does Technophiles India organise?', 'Its flagship events are The CIO Collective, Dine with DevOps, Sundowner with DevOps, Dine with AlphaSec, AppSec Live, India AI Day, India GCC Connect, Testing Days and The DevOps Club, alongside partner-hosted CXO roundtables.'],
  ['Where are Technophiles India events held?', 'Mostly in Mumbai, Bengaluru, Delhi and Hyderabad, with events in Pune, Chennai and Goa.'],
  ['Who attends Technophiles India events?', 'Senior technology decision-makers — CIOs, CTOs, CISOs, CDOs, heads of DevOps and platform engineering, and GCC leaders — together with the technology brands that partner with each event.'],
  ['How can my company sponsor or partner with Technophiles India?', 'Send a partnership enquiry from the Partners or Contact page. Options include title and keynote partnerships, awards, roundtable hosting, exhibit spaces and Silicon Voices.'],
  ['How do I register for an event?', 'Open the event’s page and register there. Roundtables are invitation-only: request an invitation and the team will get back to you.'],
]

/* Blog posts, written in /admin. Empty until the first one is published. */
export const POSTS = REMOTE_POSTS
export const getPost = (slug) => POSTS.find((p) => p.slug === slug)

/* The shared promotional banner, as it stood at build time. */
export const BLOG_SETTINGS = REMOTE_BLOG_SETTINGS

/*
 * Which banner a post shows: its own, the shared one, or none.
 * Kept here so the page and the prerenderer can never disagree about it.
 */
export const ctaFor = (post, settings = BLOG_SETTINGS) => {
  if (!post || post.ctaMode === 'off') return null
  if (post.ctaMode === 'custom') return post.cta || null
  return settings?.cta || null
}
