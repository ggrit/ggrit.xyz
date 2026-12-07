export const SITE_TITLE = 'GGRIT';

export const SITE_DESCRIPTION =
  'Independent security research, projects, tools, and technical knowledge by Giovanni Gritti.';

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
  { label: 'Links', labelZh: '友链', href: '/links/' },
];

// Order of the OSCP sections on /oscp/. Names as the vault folders, without emoji.
// Sections not listed here go last, alphabetically.
export const OSCP_SECTION_ORDER: string[] = [
  'Network Services',
  'Web Methodology',
  'Pre-exploitation',
  'Post-exploitation',
  'Lateral Movement',
  'Active Directory',
  'Proving Grounds',
];

// Publish the "Proving Grounds" folder of the OSCP vault. Off until OffSec confirms
// that publishing these writeups is allowed. Course Challenge Labs are never published.
export const OSCP_PUBLISH_PROVING_GROUNDS = false;
