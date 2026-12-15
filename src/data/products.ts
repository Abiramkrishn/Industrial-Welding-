export type Product = {
  slug: string;
  number: string;
  title: string;
  description: string;
  specs: string[];
  image: string;
  alt: string;
};

/** Full product range — Products & Services page (PDF page 3). */
export const products: Product[] = [
  {
    slug: 'hex-bolts',
    number: '01',
    title: 'Hex Bolts',
    description:
      'Available in SS 316, SS 316L, SS 304, ASTM A193 B8, B8M, Super Duplex, Monel and other specifications.',
    specs: ['SS 316', 'SS 316L', 'SS 304', 'ASTM A193 B8', 'B8M', 'Super Duplex', 'Monel'],
    image: 'hex-bolts',
    alt: 'Industrial hex bolts',
  },
  {
    slug: 'stud-bolts',
    number: '02',
    title: 'Stud Bolts & Engineering Studs',
    description:
      'Available in grades including 8.8, 10.9, 12.9, ASTM A193 B7, B7M, A320 L7, A307, A325, A490 and DIN 6914.',
    specs: ['8.8', '10.9', '12.9', 'ASTM A193 B7', 'B7M', 'A320 L7', 'A307', 'A325', 'A490', 'DIN 6914'],
    image: 'stud-bolts',
    alt: 'Threaded stud bolts with nuts',
  },
  {
    slug: 'foundation-anchor-bolts',
    number: '03',
    title: 'Foundation & Anchor Bolts',
    description:
      'I-type, J-type and L-type foundation and anchor bolts manufactured or supplied according to customer requirements and drawings. Available specifications include A36, 8.8 and B7.',
    specs: ['I-type', 'J-type', 'L-type', 'A36', '8.8', 'B7'],
    image: 'anchor-bolts',
    alt: 'Foundation and anchor bolts',
  },
  {
    slug: 'shear-studs',
    number: '04',
    title: 'Shear Studs with Ceramic Ferrules',
    description:
      'Shear studs and associated ceramic ferrules, with ASTM A108 listed in the company product profile.',
    specs: ['ASTM A108', 'Ceramic ferrules'],
    image: 'shear-studs',
    alt: 'Structural steel for shear stud applications',
  },
  {
    slug: 'concrete-bolts',
    number: '05',
    title: 'Concrete Bolts',
    description: 'Concrete fastening components for relevant construction and industrial requirements.',
    specs: ['Construction', 'Industrial'],
    image: 'concrete-bolts',
    alt: 'Concrete fastening bolts',
  },
  {
    slug: 'hex-nuts',
    number: '06',
    title: 'Hex Nuts',
    description: 'Available in SS 316, SS 304, ASTM A194 2H, Grade 4, A563 and DIN 6915 specifications.',
    specs: ['SS 316', 'SS 304', 'ASTM A194 2H', 'Grade 4', 'A563', 'DIN 6915'],
    image: 'nuts-washers',
    alt: 'Hex nuts',
  },
  {
    slug: 'flat-washers',
    number: '07',
    title: 'Flat Washers',
    description: 'Available in SS 316, SS 304, DIN 6916, F436, A36 and other specifications.',
    specs: ['SS 316', 'SS 304', 'DIN 6916', 'F436', 'A36'],
    image: 'hands-parts',
    alt: 'Flat washers and fastening components',
  },
  {
    slug: 'hill-side-washers',
    number: '08',
    title: 'Hill Side Washers',
    description: 'Specialized hill-side washers, including SG Iron 400/12 specifications.',
    specs: ['SG Iron 400/12'],
    image: 'construction',
    alt: 'Steel structure where hill-side washers are used',
  },
  {
    slug: 'screws',
    number: '09',
    title: 'Screws',
    description:
      'Wood screws, machine screws, self-tapping screws and self-drilling screws in stainless steel, brass, carbon steel and other materials.',
    specs: ['Wood', 'Machine', 'Self-tapping', 'Self-drilling', 'Stainless', 'Brass', 'Carbon steel'],
    image: 'screws',
    alt: 'Assorted screws',
  },
  {
    slug: 'u-bolts-threaded-bars',
    number: '10',
    title: 'U-Bolts, Threaded Bars & Special Fasteners',
    description: 'U-bolts, U-clamps for pipes, threaded bars and other specialized fastening products.',
    specs: ['U-bolts', 'U-clamps', 'Threaded bars', 'Special fasteners'],
    image: 'u-bolts',
    alt: 'U-bolts and pipe clamps',
  },
];

export type ProductCategory = {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
  /** Slugs of the full-range products this category groups (for grade chips and enquiry preselect). */
  related: string[];
};

/** Home page product categories (PDF page 1). */
export const productCategories: ProductCategory[] = [
  {
    number: '01',
    title: 'Hex Bolts & Fasteners',
    description:
      'Industrial-grade hex bolts and fasteners available in stainless steel, carbon steel and other material specifications.',
    image: 'hex-bolts',
    alt: 'Industrial hex bolts and fasteners',
    href: '/products-services/#hex-bolts',
    related: ['hex-bolts'],
  },
  {
    number: '02',
    title: 'Stud Bolts & Engineering Studs',
    description: 'Stud bolts and engineering studs in various grades and specifications for industrial applications.',
    image: 'stud-bolts',
    alt: 'Stud bolts and engineering studs',
    href: '/products-services/#stud-bolts',
    related: ['stud-bolts'],
  },
  {
    number: '03',
    title: 'Foundation & Anchor Bolts',
    description:
      'Customized foundation and anchor bolts, including J, L and other configurations, based on customer drawings and requirements.',
    image: 'anchor-bolts',
    alt: 'Foundation and anchor bolts',
    href: '/products-services/#foundation-anchor-bolts',
    related: ['foundation-anchor-bolts'],
  },
  {
    number: '04',
    title: 'Nuts & Washers',
    description: 'Hex nuts, flat washers and specialized hill-side washers in different materials and specifications.',
    image: 'nuts-washers',
    alt: 'Hex nuts and flat washers',
    href: '/products-services/#hex-nuts',
    related: ['hex-nuts', 'flat-washers', 'hill-side-washers'],
  },
  {
    number: '05',
    title: 'U-Bolts & Special Fasteners',
    description: 'U-bolts, pipe clamps, threaded bars and other specialized fastening components.',
    image: 'u-bolts',
    alt: 'U-bolts and pipe clamps',
    href: '/products-services/#u-bolts-threaded-bars',
    related: ['u-bolts-threaded-bars'],
  },
  {
    number: '06',
    title: 'Shear Studs & Concrete Bolts',
    description:
      'Shear studs with ceramic ferrules and concrete bolts for relevant construction and engineering applications.',
    image: 'shear-studs',
    alt: 'Structural steel for shear studs and concrete bolts',
    href: '/products-services/#shear-studs',
    related: ['shear-studs', 'concrete-bolts'],
  },
];

export const materials = [
  { name: 'Stainless Steel – SS 304', short: 'SS 304', tone: 'steel' },
  { name: 'Stainless Steel – SS 316', short: 'SS 316', tone: 'steel' },
  { name: 'Stainless Steel – SS 316L', short: 'SS 316L', tone: 'steel' },
  { name: 'Carbon Steel', short: 'CS', tone: 'carbon' },
  { name: 'Alloy Steel', short: 'AS', tone: 'alloy' },
  { name: 'Brass', short: 'Br', tone: 'brass' },
  { name: 'Super Duplex', short: 'SD', tone: 'duplex' },
  { name: 'Monel', short: 'Mo', tone: 'monel' },
] as const;

export const finishes = [
  { name: 'Black Finish', tone: 'black' },
  { name: 'Electro Galvanizing', tone: 'electro' },
  { name: 'Hot Dip Galvanizing', tone: 'hdg' },
  { name: 'Stainless Steel Finish', tone: 'stainless' },
] as const;
