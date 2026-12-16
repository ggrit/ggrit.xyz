// Plain-Markdown versions of the site for LLMs and AI assistants:
// /llms.txt, /llms-full.txt and a `.md` twin of every page (see llmstxt.org).
// The OSCP vault is Obsidian-flavoured, so wikilinks, relative links and
// callouts are rewritten into standard Markdown with absolute URLs.
import { posix } from 'node:path';
import { AUTHOR, CONTACT, SITE_DESCRIPTION, SITE_URL } from '@/consts';
import { oscpBreadcrumbs, type OscpNote } from './oscp-collection';
import { resolveOscpLink, stripEmoji } from './oscp';
import { descriptionFromMarkdown } from './seo';
import type { NoteEntry } from './notes';

export const OSCP_INTRO =
  'A practical knowledge base of penetration testing techniques, methodologies and procedures, focused on OSCP+ preparation.';

const WIKILINK = /(!?)\[\[([^\]\n]+?)\]\]/g;
const IMAGE_FILE = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}

/**
 * Path of the Markdown twin of an HTML page, or undefined when the page has none.
 * "/" → "/index.md", "/oscp/" → "/oscp.md", "/oscp/active-directory/" → "/oscp/active-directory.md"
 */
export function markdownPathFor(pathname: string): string | undefined {
  if (pathname === '/' || pathname === '/index.html') return '/index.md';
  const clean = pathname.replace(/\/(index\.html)?$/, '');
  if (clean === '/contact' || clean === '/oscp' || /^\/(oscp|notes)\/.+/.test(clean)) return `${clean}.md`;
  return undefined;
}

/** Rewrites one line of prose (code spans are left untouched). */
function rewriteInline(line: string, fileRel: string, fromId: string): string {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part
        .replace(WIKILINK, (_, bang: string, inner: string) => {
          const pipe = inner.search(/\\?\|/);
          const target = pipe === -1 ? inner : inner.slice(0, pipe);
          const alias = pipe === -1 ? null : inner.slice(pipe).replace(/^\\?\|/, '');
          const [path, anchor] = target.replace(/\\$/, '').split('#');
          if (bang && IMAGE_FILE.test(path.trim())) return '';
          const label = (alias ?? (path ? posix.basename(path.trim()) : anchor) ?? target).trim();
          const url = bang ? null : resolveOscpLink(target, fromId);
          return url ? `[${label}](${absoluteUrl(url)})` : label;
        })
        .replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (full, bang: string, label: string, href: string) => {
          if (bang) return /^https?:/i.test(href) ? full : '';
          if (href.startsWith('/')) return `[${label}](${absoluteUrl(href)})`;
          if (/^[a-z]+:|^#/i.test(href)) return full;
          const [rawPath, anchor] = href.split('#');
          if (!/\.md$/i.test(rawPath)) return label;
          const target = posix.join(posix.dirname(fileRel), decodeURIComponent(rawPath));
          const url = resolveOscpLink(anchor ? `${target}#${decodeURIComponent(anchor)}` : target, fromId);
          return url ? `[${label}](${absoluteUrl(url)})` : label;
        });
    })
    .join('');
}

/**
 * Obsidian Markdown → standard Markdown: absolute links, callouts as bold
 * labels, leading "# Title" and image embeds removed. Code blocks are kept as is.
 */
export function cleanMarkdown(body: string, fileRel = '', fromId = ''): string {
  const lines = body.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const out: string[] = [];
  let fence: string | null = null;
  let seenContent = false;

  for (const line of lines) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (fence) {
      out.push(line);
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    if (marker) {
      fence = marker;
      seenContent = true;
      out.push(line);
      continue;
    }
    if (!seenContent && line.trim()) {
      seenContent = true;
      if (/^#\s/.test(line)) continue;
    }
    const callout = line.replace(/^(\s*>\s*)\[!(\w+)\][+-]?\s*/, (_, prefix: string, kind: string) => {
      return `${prefix}**${kind.charAt(0).toUpperCase()}${kind.slice(1).toLowerCase()}:** `;
    });
    out.push(rewriteInline(callout, fileRel, fromId));
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function oscpDescription(note: OscpNote): string {
  return descriptionFromMarkdown(note.entry.body) ?? `${note.title}: practical OSCP notes with commands and procedures.`;
}

export function oscpSection(note: OscpNote, notes: OscpNote[]): string[] {
  return oscpBreadcrumbs(note, notes).map((crumb) => crumb.label);
}

/** A full OSCP note as a standalone Markdown document. */
export function oscpNoteMarkdown(note: OscpNote, notes: OscpNote[]): string {
  const section = oscpSection(note, notes);
  const url = absoluteUrl(`/oscp/${note.id}/`);
  const meta = [
    `- URL: ${url}`,
    `- Section: ${['OSCP', ...section].join(' / ')}`,
    `- Author: ${AUTHOR.name} (${AUTHOR.alternateName})`,
  ];
  const body = cleanMarkdown(note.entry.body ?? '', note.path, note.id);
  return `# ${note.title}\n\n> ${oscpDescription(note)}\n\n${meta.join('\n')}\n\n${body}\n`;
}

/** The OSCP index (/oscp/) as Markdown: every note, grouped by section. */
export function oscpIndexMarkdown(notes: OscpNote[], linkTo: 'md' | 'html' = 'md'): string {
  const groups = new Map<string, OscpNote[]>();
  for (const note of notes) {
    const name = note.path.includes('/') ? stripEmoji(note.path.split('/')[0]) : 'General';
    groups.set(name, [...(groups.get(name) ?? []), note]);
  }
  const href = (note: OscpNote) => absoluteUrl(linkTo === 'md' ? `/oscp/${note.id}.md` : `/oscp/${note.id}/`);
  const sections = [...groups].map(([name, list]) => {
    const items = list.map((note) => {
      const trail = oscpSection(note, notes).slice(1);
      const label = trail.length ? `${trail.join(' / ')} / ${note.title}` : note.title;
      return `- [${label}](${href(note)}): ${oscpDescription(note)}`;
    });
    return `## ${name}\n\n${items.join('\n')}`;
  });
  return sections.join('\n\n');
}

export function homeMarkdown(intro: string): string {
  return [
    `# ${AUTHOR.name} (${AUTHOR.alternateName}) · Offensive Security`,
    `> ${SITE_DESCRIPTION}`,
    cleanMarkdown(intro),
    `## Links\n\n- [OSCP notes](${absoluteUrl('/oscp/')})\n- [Contact](${absoluteUrl('/contact/')})\n${AUTHOR.sameAs
      .map((link) => `- [${new URL(link).hostname}](${link})`)
      .join('\n')}`,
  ].join('\n\n') + '\n';
}

export function contactMarkdown(): string {
  const fingerprint = (CONTACT.pgpFingerprint ?? '').replace(/\s+/g, '').toUpperCase().match(/.{1,4}/g)?.join(' ');
  const lines = [`# Contact`, `The best way to reach ${AUTHOR.name} is by email: ${CONTACT.email}`];
  if (fingerprint) {
    lines.push(
      'For anything sensitive, such as a vulnerability report, encrypt the message with this PGP key.',
      `- Key: ${absoluteUrl('/pgp.asc')}\n- Fingerprint: \`${fingerprint}\``,
      '```sh\ncurl -s https://ggrit.xyz/pgp.asc | gpg --import\n```',
    );
  }
  return lines.join('\n\n') + '\n';
}

export function noteDescription(note: NoteEntry): string | undefined {
  return note.data.description_en ?? note.data.description ?? descriptionFromMarkdown(note.body);
}

export function noteMarkdown(note: NoteEntry): string {
  const title = note.data.title_en ?? note.data.title;
  const description = noteDescription(note);
  const meta = [
    `- URL: ${absoluteUrl(`/notes/${note.id}/`)}`,
    `- Published: ${note.data.pubDate.toISOString().slice(0, 10)}`,
    ...(note.data.updatedDate ? [`- Updated: ${note.data.updatedDate.toISOString().slice(0, 10)}`] : []),
    `- Author: ${AUTHOR.name} (${AUTHOR.alternateName})`,
  ];
  // MDX imports and components carry no content for a reader.
  const body = cleanMarkdown((note.body ?? '').replace(/^(import|export)\s.*$/gm, ''));
  return `# ${title}\n\n${description ? `> ${description}\n\n` : ''}${meta.join('\n')}\n\n${body}\n`;
}

export function markdownResponse(body: string): Response {
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}

export function textResponse(body: string): Response {
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
