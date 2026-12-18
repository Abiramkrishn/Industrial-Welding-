/** One product form from the company's product sheets, with its studio render in src/assets/types. */
export type ProductType = {
  /** Short name (used for chips). */
  name: string;
  /** Full name shown under the image. */
  label: string;
  image: string;
};
const ty = (name: string, image: string, label: string): ProductType => ({ name, label, image });

export type Product = {
  slug: string;
  number: string;
  title: string;
  /** Short name for buttons, when the title doesn't shorten cleanly. */
  short?: string;
  description: string;
  /** Grades, materials and finishes (shown as chips). */
  specs: string[];
  /** Product forms from the company's product sheets in PICTURES/ (shown with images). */
  types?: ProductType[];
  image: string;
  alt: string;
};

/** Full product range — Products & Services page (PDF page 3 plus the company's product sheets). */
export const products: Product[] = [
  {
    slug: 'hex-bolts',
    number: '01',
    title: 'Hex Bolts',
    description:
      'Available in SS 316, SS 316L, SS 304, ASTM A193 B8, B8M, Super Duplex, Monel and other specifications.',
    specs: ['SS 316', 'SS 316L', 'SS 304', 'ASTM A193 B8', 'B8M', 'Super Duplex', 'Monel'],
    types: [
      ty('Partially threaded', 'hexbolt-partial', 'Partially threaded hex bolt (DIN 931 / ISO 4014)'),
      ty('Fully threaded', 'hexbolt-full', 'Fully threaded hex bolt (DIN 933 / ISO 4017)'),
      ty('Heavy hex structural', 'hexbolt-heavy', 'Heavy hex structural bolt with nut and washer'),
      ty('Hex flange', 'hexbolt-flange', 'Hex flange bolt'),
    ],
    image: 'hex-bolts',
    alt: 'Industrial hex bolts',
  },
  {
    slug: 'stud-bolts',
    number: '02',
    title: 'Stud Bolts & Engineering Studs',
    description:
      'Fully threaded stud bolts supplied with two heavy hex nuts, and double-end engineering studs. Available in grades including 8.8, 10.9, 12.9, ASTM A193 B7, B7M, A320 L7, A307, A325, A490 and DIN 6914.',
    specs: ['8.8', '10.9', '12.9', 'ASTM A193 B7', 'B7M', 'A320 L7', 'A307', 'A325', 'A490', 'DIN 6914'],
    types: [
      ty('Stud bolt with heavy hex nuts', 'stud-bolt', 'Stud bolt with two heavy hex nuts'),
      ty('Double-end engineering stud', 'stud-double-end', 'Double-end engineering stud'),
    ],
    image: 'card-studs',
    alt: 'Black stud bolts with heavy hex nuts and a double-end stud',
  },
  {
    slug: 'foundation-anchor-bolts',
    number: '03',
    title: 'Foundation & Anchor Bolts',
    short: 'Anchor Bolts',
    description:
      'Foundation and anchor bolts manufactured or supplied according to customer requirements and drawings, in black, plain or zinc-plated finish. Available specifications include A36, 8.8 and B7.',
    specs: ['A36', '8.8', 'B7'],
    types: [
      ty('I-type (straight)', 'anchor-i-type', 'I-type (straight) anchor bolt'),
      ty('J-type', 'anchor-j-type', 'J-type anchor bolt'),
      ty('L-type', 'anchor-l-type', 'L-type anchor bolt'),
      ty('Hook type', 'anchor-hook-type', 'Hook-type anchor bolt'),
      ty('Plate type', 'anchor-plate-type', 'Plate-type anchor bolt with welded base plate'),
    ],
    image: 'anchor-bolts',
    alt: 'Foundation and anchor bolts',
  },
  {
    slug: 'shear-studs',
    number: '04',
    title: 'Shear Studs with Ceramic Ferrules',
    short: 'Shear Studs',
    description:
      'Headed shear studs supplied with matching ceramic ferrules for stud welding, with ASTM A108 listed in the company product profile.',
    specs: ['ASTM A108', 'Ceramic ferrules'],
    types: [
      ty('Headed shear stud', 'shear-stud', 'Headed shear stud with ceramic ferrule'),
      ty('Ceramic ferrule', 'shear-ferrule', 'Ceramic ferrules for stud welding'),
    ],
    image: 'shear-studs',
    alt: 'Rows of headed shear studs welded to a steel girder',
  },
  {
    slug: 'concrete-bolts',
    number: '05',
    title: 'Concrete Bolts',
    description: 'Anchors for fixing steel structures, machinery and fittings to concrete, in zinc-plated and yellow zinc finishes.',
    specs: ['Zinc plated', 'Yellow zinc'],
    types: [
      ty('Wedge anchors', 'concrete-wedge', 'Wedge anchor'),
      ty('Sleeve anchors', 'concrete-sleeve', 'Sleeve anchor'),
      ty('Concrete screws', 'concrete-screw', 'Concrete screw'),
      ty('Chemical anchor studs', 'concrete-chemical', 'Chemical anchor stud with resin capsule'),
    ],
    image: 'concrete-bolts',
    alt: 'Steel expansion anchor bolts with nuts and washers',
  },
  {
    slug: 'hex-nuts',
    number: '06',
    title: 'Hex Nuts & Special Nuts',
    description:
      'Hex nuts in SS 316, SS 304, ASTM A194 2H, Grade 4, A563 and DIN 6915 specifications, plus lock nuts and special nuts.',
    specs: ['SS 316', 'SS 304', 'ASTM A194 2H', 'Grade 4', 'A563', 'DIN 6915'],
    types: [
      ty('Hex finish', 'nut-hex-finish', 'Hex finish nut'),
      ty('Heavy hex', 'nut-heavy-hex', 'Heavy hex nut'),
      ty('Hex jam', 'nut-hex-jam', 'Hex jam nut'),
      ty('Hex machine', 'nut-hex-machine', 'Hex machine nut'),
      ty('Slotted hex', 'nut-slotted-hex', 'Slotted hex nut'),
      ty('Castle', 'nut-castle', 'Castle nut'),
      ty('Cap', 'nut-cap', 'Cap nut'),
      ty('Coupling', 'nut-coupling', 'Coupling nut'),
      ty('Flange serrated', 'nut-flange-serrated', 'Flange serrated nut'),
      ty('Square', 'nut-square', 'Square nut'),
      ty('Knurled thumb', 'nut-knurled-thumb', 'Knurled thumb nut'),
      ty('Nylon insert lock', 'nut-nylon-insert', 'Nylon insert lock nut'),
      ty('Nylon hex jam', 'nut-nylon-jam', 'Nylon hex jam nut'),
      ty('Keps-K lock', 'nut-keps-k', 'Keps-K lock nut'),
      ty('Prevailing torque lock', 'nut-prevailing-torque', 'Prevailing torque lock nut'),
    ],
    image: 'hex-nuts',
    alt: 'Pile of black steel hex nuts',
  },
  {
    slug: 'washers',
    number: '07',
    title: 'Washers',
    description:
      'Flat washers in SS 316, SS 304, DIN 6916, F436, A36 and other specifications, plus lock washers and special washers.',
    specs: ['SS 316', 'SS 304', 'DIN 6916', 'F436', 'A36'],
    types: [
      ty('Flat', 'washer-flat', 'Flat washer'),
      ty('Fender', 'washer-fender', 'Fender washer'),
      ty('Square', 'washer-square', 'Square washer'),
      ty('Countersunk', 'washer-countersunk', 'Countersunk washer'),
      ty('Split lock (spring)', 'washer-split-lock', 'Split lock (spring) washer'),
      ty('Tooth lock', 'washer-tooth-lock', 'Tooth lock washer'),
      ty('Serrated', 'washer-serrated', 'Serrated washer'),
      ty('Wave', 'washer-wave', 'Wave washer'),
      ty('Belleville', 'washer-belleville', 'Belleville washer'),
      ty('Rubber', 'washer-rubber', 'Rubber washer'),
      ty('Insulating', 'washer-insulating', 'Insulating washer'),
      ty('Sealing', 'washer-sealing', 'Sealing washer'),
    ],
    image: 'flat-washers',
    alt: 'Pile of zinc-plated steel flat washers',
  },
  {
    slug: 'hill-side-washers',
    number: '08',
    title: 'Hill Side Washers',
    description:
      'Cast hill-side washers with an angled hole, so the nut seats properly where a bolt or rod meets a sloping surface. Available in SG Iron 400/12.',
    specs: ['SG Iron 400/12'],
    types: [ty('SG iron hill-side washer', 'hill-side-washer', 'SG iron hill-side washer')],
    image: 'card-hill-side',
    alt: 'Two cast hill-side washers with oval slots',
  },
  {
    slug: 'screws',
    number: '09',
    title: 'Screws',
    description:
      'Wood screws, machine screws, self-tapping screws and self-drilling screws in stainless steel, brass, carbon steel and other materials.',
    specs: ['Stainless steel', 'Brass', 'Carbon steel'],
    types: [
      ty('Wood', 'screw-wood', 'Wood screw'),
      ty('Machine', 'screw-machine', 'Machine screw'),
      ty('Self-tapping', 'screw-self-tapping', 'Self-tapping screw'),
      ty('Self-drilling', 'screw-self-drilling', 'Self-drilling screw'),
    ],
    image: 'screws',
    alt: 'Assorted screws',
  },
  {
    slug: 'u-bolts-threaded-bars',
    number: '10',
    title: 'U-Bolts, Threaded Bars & Special Fasteners',
    description:
      'U-bolts in standard and special shapes, U-clamps for pipes, threaded bars and other specialized fastening products.',
    specs: [],
    types: [
      ty('Standard', 'ubolt-standard', 'Standard U-bolt'),
      ty('Round', 'ubolt-round', 'Round U-bolt'),
      ty('Square', 'ubolt-square', 'Square U-bolt'),
      ty('Oversized', 'ubolt-oversized', 'Oversized U-bolt'),
      ty('Light type', 'ubolt-light', 'Light type U-bolt'),
      ty('Heavy duty', 'ubolt-heavy-duty', 'Heavy duty U-bolt'),
      ty('Long leg', 'ubolt-long-leg', 'Long leg U-bolt'),
      ty('Short leg', 'ubolt-short-leg', 'Short leg U-bolt'),
      ty('V-bolt', 'ubolt-v-bolt', 'V-bolt'),
      ty('J-bolt', 'ubolt-j-bolt', 'J-bolt'),
      ty('Double U-bolt', 'ubolt-double', 'Double U-bolt with base plate'),
      ty('Pipe U-clamp', 'ubolt-pipe-clamp', 'Pipe U-clamp with base plate'),
      ty('Threaded bar', 'threaded-bar', 'Threaded bar (fully threaded rod)'),
    ],
    image: 'card-ubolts',
    alt: 'Standard and square U-bolts with hex nuts',
  },
];

export type ProductCategory = {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
  /** Slugs of the full-range products this category groups (for grade/type chips and enquiry preselect). */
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
    description:
      'Fully threaded stud bolts with heavy hex nuts, and double-end engineering studs, in various grades and specifications.',
    image: 'card-studs',
    alt: 'Black stud bolts with heavy hex nuts and a double-end stud',
    href: '/products-services/#stud-bolts',
    related: ['stud-bolts'],
  },
  {
    number: '03',
    title: 'Foundation & Anchor Bolts',
    description:
      'Customized foundation and anchor bolts in I, J, L, hook and plate types, made to customer drawings and requirements.',
    image: 'anchor-bolts',
    alt: 'Foundation and anchor bolts',
    href: '/products-services/#foundation-anchor-bolts',
    related: ['foundation-anchor-bolts'],
  },
  {
    number: '04',
    title: 'Nuts & Washers',
    description:
      'Hex, heavy hex, lock and special nuts; flat, lock and special washers; and SG iron hill-side washers.',
    image: 'nuts-washers',
    alt: 'Hex nuts and flat washers',
    href: '/products-services/#hex-nuts',
    related: ['hex-nuts', 'washers', 'hill-side-washers'],
  },
  {
    number: '05',
    title: 'U-Bolts & Special Fasteners',
    description:
      'U-bolts in standard and special shapes, J-bolts, pipe U-clamps, threaded bars and special fasteners.',
    image: 'card-ubolts',
    alt: 'Standard and square U-bolts with hex nuts',
    href: '/products-services/#u-bolts-threaded-bars',
    related: ['u-bolts-threaded-bars'],
  },
  {
    number: '06',
    title: 'Shear Studs & Concrete Bolts',
    description:
      'Headed shear studs with ceramic ferrules, plus wedge anchors, sleeve anchors, concrete screws and chemical anchors.',
    image: 'shear-studs',
    alt: 'Headed shear studs welded to a steel girder',
    href: '/products-services/#shear-studs',
    related: ['shear-studs', 'concrete-bolts'],
  },
];

export type TypeGroup = { id: string; label: string; /** Lower-case name for running text. */ noun: string; products: string[] };

/** Tabs of the product-type gallery on the Products & Services page. */
export const typeGroups: TypeGroup[] = [
  { id: 'hex-bolts', label: 'Hex bolts', noun: 'hex bolts', products: ['hex-bolts'] },
  { id: 'studs', label: 'Studs', noun: 'studs', products: ['stud-bolts', 'shear-studs'] },
  { id: 'anchor-bolts', label: 'Anchor bolts', noun: 'anchor bolts', products: ['foundation-anchor-bolts'] },
  { id: 'concrete-anchors', label: 'Concrete anchors', noun: 'concrete anchors', products: ['concrete-bolts'] },
  { id: 'nuts', label: 'Nuts', noun: 'nuts', products: ['hex-nuts'] },
  { id: 'washers', label: 'Washers', noun: 'washers', products: ['washers', 'hill-side-washers'] },
  { id: 'screws', label: 'Screws', noun: 'screws', products: ['screws'] },
  { id: 'u-bolts', label: 'U-bolts & threaded bars', noun: 'U-bolts and threaded bars', products: ['u-bolts-threaded-bars'] },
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
