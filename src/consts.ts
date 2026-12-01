export const SITE_TITLE = 'GGRIT';
export const SITE_DESCRIPTION =
  'Independent security research, projects, tools, and technical knowledge by Giovanni Gritti.';
export const SITE_DESCRIPTION_ZH =
  '一个关于网络安全研究、项目、工具和技术知识的个人网站。';
export const SITE_URL = 'https://ggrit.xyz';
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://duoism.vercel.app');
export const SITE_AVATAR = `${SITE_URL.replace(/\/$/, '')}/favicon.png`;

export const PORTRAIT: { light: string; dark?: string } | undefined = {
  light: '/portrait-light.webp',
  dark: '/portrait-dark.webp',
};

export const LINKS: { label: string; labelZh?: string; href: string }[] = [
  { label: 'GitHub', href: 'https://github.com/Trevoewu/duoism' },
  { label: 'Links', labelZh: '友链', href: '/links/' },
];
