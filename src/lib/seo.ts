// Helpers for search engines and link previews: structured data (schema.org
// JSON-LD) and plain-text descriptions extracted from Markdown.
import { AUTHOR, CONTACT, SITE_DESCRIPTION, SITE_HOME_TITLE, SITE_TITLE, SITE_URL } from '@/consts';

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function personJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: AUTHOR.name,
    alternateName: AUTHOR.alternateName,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/favicon.png`,
    email: `mailto:${CONTACT.email}`,
    sameAs: AUTHOR.sameAs,
    knowsAbout: ['Offensive security', 'Penetration testing', 'Active Directory security', 'OSCP'],
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_TITLE,
    alternateName: SITE_HOME_TITLE,
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };
}

/** BreadcrumbList from [label, path] pairs; the last item is the current page. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: new URL(item.path, SITE_URL).href,
    })),
  };
}

export function articleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  image: string;
  section?: string;
  datePublished?: Date;
  dateModified?: Date;
}): Record<string, unknown> {
  const url = new URL(opts.path, SITE_URL).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: opts.title,
    description: opts.description,
    url,
    mainEntityOfPage: url,
    image: new URL(opts.image, SITE_URL).href,
    inLanguage: 'en',
    ...(opts.section && { articleSection: opts.section }),
    ...(opts.datePublished && { datePublished: opts.datePublished.toISOString() }),
    ...(opts.dateModified && { dateModified: opts.dateModified.toISOString() }),
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
  };
}

/** Markdown inline syntax → plain text (Obsidian links included). */
function stripInline(text: string): string {
  return text
    .replace(/!\[\[[^\]]*\]\]/g, '') // embeds
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[\[([^\]|#]*)(?:#[^\]|]*)?\|([^\]]+)\]\]/g, '$2') // [[target|label]]
    .replace(/\[\[([^\]|#]*)(?:#([^\]|]*))?\]\]/g, (_, target: string, anchor?: string) =>
      (target.split('/').at(-1) || anchor || '').trim(),
    )
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // [label](url)
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/(?<!\w)_(.+?)_(?!\w)/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/==(.*?)==/g, '$1')
    .replace(/<\/?(?:a|b|br|code|details|div|em|i|img|kbd|mark|span|strong|sub|summary|sup|u)(?:\s[^>]*)?\/?>/gi, '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.—–-]+$/, '')}…`;
}

/**
 * A meta description from a Markdown body: the first prose paragraphs
 * (headings, code, tables, callout markers and lists skipped), cut to ~155 chars.
 * Returns undefined when the note has no usable prose.
 */
export function descriptionFromMarkdown(body: string | undefined, max = 155): string | undefined {
  if (!body) return undefined;
  const lines = body.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const paragraphs: string[] = [];
  let current: string[] = [];
  let inFence = false;

  const flush = () => {
    if (current.length) paragraphs.push(stripInline(current.join(' ')));
    current = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      inFence = !inFence;
      flush();
      continue;
    }
    if (inFence) continue;
    if (
      !line ||
      /^#{1,6}\s/.test(line) || // heading
      /^\|/.test(line) || // table
      /^(-{3,}|\*{3,}|_{3,})$/.test(line) || // rule
      /^>\s*\[!/.test(line) || // callout title
      /^([-*+]|\d+[.)])\s/.test(line) // list item
    ) {
      flush();
      continue;
    }
    current.push(line.replace(/^>\s?/, ''));
  }
  flush();

  const text = paragraphs.filter((p) => p.length >= 30).join(' ');
  return text ? truncate(text, max) : undefined;
}
