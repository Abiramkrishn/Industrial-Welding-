export type Service = {
  number: string;
  title: string;
  short: string;
  description: string;
  icon: string;
  image: string;
  alt: string;
};

/** Workshop services (PDF pages 1 & 3). */
export const services: Service[] = [
  {
    number: '01',
    title: 'General Fabrication & Machining',
    short: 'General Steel Fabrication & Machining',
    description: 'Steel fabrication and machining works based on customer requirements.',
    icon: 'Flame',
    image: 'fabrication',
    alt: 'Steel fabrication and welding work',
  },
  {
    number: '02',
    title: 'Lathe Works',
    short: 'Lathe Works',
    description: 'Machining operations for shaping and finishing metal components.',
    icon: 'Cog',
    image: 'lathe-closeup',
    alt: 'Lathe turning a steel component',
  },
  {
    number: '03',
    title: 'Milling Works',
    short: 'Milling Works',
    description: 'Milling operations for producing required shapes, surfaces and component features.',
    icon: 'Drill',
    image: 'milling',
    alt: 'Milling cutter machining metal',
  },
  {
    number: '04',
    title: 'Surface Grinding',
    short: 'Surface Grinding',
    description: 'Surface grinding work for metal component finishing and surface preparation.',
    icon: 'Disc3',
    image: 'grinding',
    alt: 'Grinding a metal surface',
  },
  {
    number: '05',
    title: 'Threading & Cutting',
    short: 'Threading & Cutting',
    description: 'Threading and cutting services for bolts, rods and other metal components.',
    icon: 'Scissors',
    image: 'threading',
    alt: 'Threaded steel rod',
  },
  {
    number: '06',
    title: 'Round Punch & Die (Slot) Works',
    short: 'Round Punch & Die (Slot) Works',
    description: 'Specialized round punching, die and slot-related workshop operations.',
    icon: 'CircleDot',
    image: 'punch-die',
    alt: 'Punching and drilling metal',
  },
  {
    number: '07',
    title: 'Flange Works',
    short: 'Flange Works',
    description: 'Flange-related fabrication and machining works in MS and SS.',
    icon: 'Hexagon',
    image: 'flange',
    alt: 'Steel pipe flanges',
  },
  {
    number: '08',
    title: 'Anti-Loss Fixing',
    short: 'Anti-Loss Fixing',
    description: 'Anti-loss fixing solutions according to customer requirements.',
    icon: 'ShieldCheck',
    image: 'maintenance',
    alt: 'Securing bolts with a wrench',
  },
];
