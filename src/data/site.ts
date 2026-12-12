export interface NavItem {
  href: string;
  label: string;
  index: string;
}

export const SITE_CONFIG = {
  brandName: 'BridgeWatch',
  tagline: 'Civil Engineering Research, Infrastructure Intelligence & Digital Innovation',
  description:
    'BridgeWatch is an independent engineering research and digital innovation initiative exploring how structural mechanics, geospatial datasets, and computational tools inform infrastructure understanding in Nepal and internationally.',
  livePlatformUrl: 'https://bridgewatch-src.vercel.app/',
  githubUrl: 'https://github.com/dripshakbachhar/BridgeWatch',
  copyrightYear: 2026,
  founder: {
    name: 'Dripshak Bachhar',
    role: 'Founder & Lead Engineering Developer',
    githubHandle: '@dripshakbachhar',
    githubProfileUrl: 'https://github.com/dripshakbachhar',
    note: 'Author and maintainer of the BridgeWatch Nepal Bridge Intelligence and Structural Health Monitoring repository.',
  },
  philosophy:
    'We believe infrastructure deserves more than isolated data and disconnected tools. It deserves careful engineering, transparent evidence, and systems that make complex information easier to understand.',
  navigation: [
    { href: '/', label: 'Home', index: '01' },
    { href: '/work', label: 'Our Work', index: '02' },
    { href: '/bridgewatch', label: 'Platform Case Study', index: '03' },
    { href: '/capabilities', label: 'Capabilities', index: '04' },
    { href: '/research', label: 'Research & Insights', index: '05' },
    { href: '/about', label: 'About', index: '06' },
    { href: '/contact', label: 'Contact', index: '07' },
  ] satisfies NavItem[],
} as const;

export const VERIFIED_PLATFORM_METRICS = [
  {
    value: '1,706',
    label: 'Accepted SRN bridge records',
    note: 'Ingested from Open Data Nepal / DoR SSRN 2015/16 (CC BY 4.0); historical & unverified',
  },
  {
    value: '1,693',
    label: 'Records with source coordinates',
    note: 'WGS-84 locations as reported in source CSV; 13 accepted records retain missing coordinates',
  },
  {
    value: '8',
    label: 'Virtual telemetry channels',
    note: 'Synthetic accelerometers, strain gauges, tilt, displacement & temperature (not field hardware)',
  },
  {
    value: 'EXP-01–07',
    label: 'Reproducible experiments',
    note: 'Seeded algorithmic benchmarks in TypeScript with Vitest verification',
  },
] as const;
