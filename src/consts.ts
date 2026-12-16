export const SITE_TITLE = 'GGRIT';

export const SITE_DESCRIPTION =
  'Offensive security research, OSCP notes, penetration testing techniques and tools by Giovanni Gritti (ggrit).';

// <title> of the home page; every other page is "Page · GGRIT".
export const SITE_HOME_TITLE = 'Giovanni Gritti (ggrit) · Offensive Security';

// Author identity, used for structured data (schema.org Person).
export const AUTHOR = {
  name: 'Giovanni Gritti',
  alternateName: 'ggrit',
  sameAs: ['https://github.com/ggrit'],
};

// Legacy Chinese description.
// We will update the language configuration separately.
export const SITE_DESCRIPTION_ZH =
  '一个关于网络安全研究、项目、工具和技术知识的个人网站。';

export const SITE_URL = 'https://ggrit.xyz';

export const SITE_AVATAR = `${SITE_URL}/favicon.png`;

export const PORTRAIT: { light: string; dark?: string } | undefined = {
  light: '/portrait-light.webp',
  dark: '/portrait-dark.webp',
};

export const LINKS: { label: string; labelZh?: string; href: string }[] = [
  { label: 'OSCP', href: '/oscp/' },
  { label: 'GitHub', href: 'https://github.com/ggrit' },
  { label: 'Contact', href: '/contact/' },
];

// Contact details shown on /contact/. When pgpFingerprint is set, put the
// armored public key in public/pgp.asc and the PGP section appears.
export const CONTACT: { email: string; pgpFingerprint?: string } = {
  email: 'contact@ggrit.xyz',
  pgpFingerprint: 'D77E849E79B08F324EFC755465262683D9E10B51',
};

// Order of the OSCP sections on /oscp/. Names as the vault folders, without emoji.
// Sections not listed here go last, alphabetically.
export const OSCP_SECTION_ORDER: string[] = [
  'Network Services',
  'Web Methodology',
  'Pre-exploitation',
  'Post-exploitation',
  'Lateral Movement',
  'Active Directory',
];

// Visit statistics with GoatCounter (https://www.goatcounter.com): no cookies,
// no personal data stored. Set this to the site code chosen at sign-up
// (the "xxx" in xxx.goatcounter.com). Empty = no tracking script.
export const GOATCOUNTER_CODE = 'ggrit';
