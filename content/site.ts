export const nav = {
  services: [
    { name: 'AI agents', line: 'Agents that do the work, with a person approving.' },
    { name: 'Web and mobile apps', line: 'One team designs, builds and keeps them running.' },
    { name: 'Data, cloud and BI', line: 'Pipelines, warehouses and dashboards.' },
    { name: 'Forward deployed engineering', line: 'Engineers who work inside your team.' },
  ],
  menu: [
    { label: 'Home', href: '#top' },
    { label: 'What we do', href: '#what' },
    { label: 'Case studies', href: '#work' },
    { label: 'Our product', href: '#product' },
    { label: 'Industries', href: '#industries' },
    { label: 'Contact', href: '#contact' },
  ],
};

export const productUrl = 'https://www.datatoinsights.ai/';

export type CaseStudy = {
  client: string;
  title: string;
  body: string;
  /** Three-stop cover used when there is no picture: deep tone and accent around the brand blue. */
  cover: [deep: string, accent: string];
  stat: string;
  statLabel: string;
  tools: string[];
  href: string;
  image?: { src: string; alt: string };
};

// Point these at the real pages once they exist.
export const allCases = '#work';

export const cases: CaseStudy[] = [
  {
    client: 'E-commerce marketplace',
    title: 'Real-time recommendations that added $5M+ a year',
    body: 'An ML engine on AWS matches every shopper to the right product while they browse.',
    cover: ['#1b2766', '#f2a65a'],
    stat: '$5M+',
    statLabel: 'added revenue a year',
    tools: ['AWS', 'Machine learning', 'Real time'],
    href: '#work',
  },
  {
    client: 'U.S. security business',
    title: 'A modern security platform, 15% cheaper to run',
    body: 'Analytics and machine learning cut what it costs to run operations, month after month.',
    cover: ['#0e1838', '#36bfb1'],
    stat: '15%',
    statLabel: 'lower costs, every month',
    tools: ['Analytics', 'Machine learning', 'Cloud'],
    href: '#work',
    image: { src: '/media/case-security.webp', alt: 'The security platform we built, shown on screen' },
  },
  {
    client: 'Real estate group',
    title: 'Leases, rent and accounting, finally in one place',
    body: 'Every property record now sits on one governed platform, ready for reporting and AI.',
    cover: ['#24306f', '#ef7d5e'],
    stat: '1',
    statLabel: 'governed source of truth',
    tools: ['Data platform', 'Governance', 'BI'],
    href: '#work',
    image: { src: '/media/case-real-estate.webp', alt: 'Property records on one data platform' },
  },
];

export const quotes = [
  {
    text: 'Responsible, creative and always on time. The team delivered exactly what our data platform needed.',
    name: 'Dmitry Braverman',
    role: 'Cloud Data Architect',
    company: 'UC Office of the President',
  },
  {
    text: 'Quick to solve problems, easy to work with, and the code is efficient. A genuine engineering partner.',
    name: 'Tom Tait',
    role: 'Cloud Security Specialist',
    company: 'Bay Alarm Company',
  },
  {
    text: 'Their predictive analytics boosted our sales by 30% and measurably improved customer satisfaction.',
    name: 'Roshan Dhakal',
    role: 'IT / Ecommerce Manager',
    company: 'Fixez',
  },
  {
    text: 'They migrated our database from on-prem to AWS smoothly, with zero drama.',
    name: 'Jose Dahlson',
    role: 'Cloud DevOps Engineer',
    company: 'Autodesk',
  },
  {
    text: 'Solid data architecture and data management, delivered with care.',
    name: 'Cheryl Mitchell',
    role: 'Business Process Manager',
    company: 'Trinchero Family Estates',
  },
];

export const footer = {
  company: [
    { label: 'About us', href: '#' },
    { label: 'How we work', href: '#what' },
    { label: 'Contact us', href: '#contact' },
  ],
  resources: [
    { label: 'Case studies', href: '#work' },
    { label: 'Blogs', href: '#' },
    { label: 'Data2Insights', href: productUrl },
  ],
  services: ['AI agents', 'Web and mobile apps', 'Data platforms and BI', 'Cloud and modernization', 'Forward deployed engineering'],
  industries: ['E-Commerce', 'Retail', 'Fintech & Banking', 'Security', 'Manufacturing', 'Construction', 'Energy', 'Edtech'],
  offices: ['San Francisco, USA', 'Kathmandu, Nepal', 'Sydney, Australia', 'Medellín, Colombia'],
  partners: ['AWS', 'Microsoft', 'NVIDIA'],
};
