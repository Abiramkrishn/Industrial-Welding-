export const company = {
  name: 'Al Quwah Al Alyah Steel & Welding W.Shop LLC',
  shortName: 'Al Quwah Al Alyah',
  tagline: 'Steel Fasteners | Machining | Fabrication',
  address: {
    line: 'Sharjah Industrial Area 13',
    city: 'Sharjah',
    country: 'United Arab Emirates',
    full: 'Sharjah Industrial Area 13, Sharjah, United Arab Emirates.',
  },
  phone: {
    display: '+971 56 822 9717',
    tel: '+971568229717',
  },
  /** Office landline (from the business card). */
  landline: {
    display: '+971 6 525 3995',
    tel: '+97165253995',
  },
  whatsapp: {
    url: 'https://wa.me/971568229717',
    withText: (text: string) => `https://wa.me/971568229717?text=${encodeURIComponent(text)}`,
  },
  email: 'aqaasharjah@gmail.com',
  mapQuery: 'Industrial Area 13, Sharjah, United Arab Emirates',
};

export type NavItem = { label: string; href: string };

export const nav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about/' },
  { label: 'Products & Services', href: '/products-services/' },
  { label: 'Machinery', href: '/machinery/' },
  { label: 'Contact', href: '/contact/' },
];

export const quoteHref = '/contact/#enquiry';
