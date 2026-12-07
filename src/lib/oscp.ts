// Helpers for the OSCP knowledge base (https://github.com/ggrit/OSCP).
// The vault is checked out into `vendor/oscp` at build time (see the
// GitHub workflow and `pnpm oscp:sync`); it is not committed to this repo.
import { existsSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { OSCP_PUBLISH_PROVING_GROUNDS } from '../consts';

export const OSCP_DIR = 'vendor/oscp';
export const OSCP_BASE_URL = '/oscp';

// Files of the vault that are not notes for the site.
export const OSCP_EXCLUDED = ['README.md'];

// Top-level folders (names without emoji) kept off the site. Course Challenge Labs are
// never published; Proving Grounds only when OSCP_PUBLISH_PROVING_GROUNDS is true.
const HIDDEN_SECTIONS = new Set(
  ['challange labs', 'challenge labs', ...(OSCP_PUBLISH_PROVING_GROUNDS ? [] : ['proving grounds'])],
);

// Obsidian links are written relative to the author's vault ("OSCP/TTP/...",
// "OSCP/Proving Grounds/..."); the repository root is the "OSCP" folder.
const VAULT_PREFIX = /^OSCP\/(TTP\/)?/;

/** "🗄️ Active Directory" → "Active Directory" */
export function stripEmoji(name: string): string {
  return name
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u{FE0F}\u{200D}]/gu, '')
    .trim();
}

/** "512,513,514 R-Services" → "512-513-514-r-services" */
export function slugifySegment(name: string): string {
  return stripEmoji(name)
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Same algorithm as github-slugger, which Astro uses for heading ids. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

/** Vault-relative path ("🗄️ Active Directory/Index.md") → entry id ("active-directory"). */
export function oscpIdFromPath(relPath: string): string {
  const segments = relPath.replace(/\.md$/i, '').split('/').map(slugifySegment);
  if (segments.length > 1 && segments.at(-1) === 'index') segments.pop();
  return segments.join('/');
}

export function oscpUrl(id: string, anchor?: string): string {
  return `${OSCP_BASE_URL}/${id}/${anchor ? `#${slugifyHeading(anchor)}` : ''}`;
}

/** Human title from the file path: "Index"/"Playbook"/"Checklist" get their folder name. */
export function oscpTitleFromPath(relPath: string): string {
  const parts = relPath.replace(/\.md$/i, '').split('/').map(stripEmoji);
  const name = parts.at(-1)!;
  const folder = parts.at(-2);
  if (!folder) return name;
  if (name === 'Index') return folder;
  if (name === 'Playbook' || name === 'Checklist') return `${folder}: ${name}`;
  return name;
}

export function isPublishedPath(relPath: string): boolean {
  if (OSCP_EXCLUDED.includes(relPath)) return false;
  const top = relPath.split('/')[0];
  return !HIDDEN_SECTIONS.has(stripEmoji(top).toLowerCase());
}

/** Glob patterns for the content loader: every published Markdown file of the vault. */
export function oscpGlobPatterns(root = OSCP_DIR): string[] {
  const hidden = existsSync(root)
    ? readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !isPublishedPath(entry.name))
        .map((entry) => `!${entry.name}/**`)
    : [];
  return ['**/*.md', ...OSCP_EXCLUDED.map((file) => `!${file}`), ...hidden];
}

/** Path key used to match links: emoji stripped, lower case. */
function linkKey(path: string): string {
  return path.split('/').map(stripEmoji).join('/').toLowerCase();
}

function listMarkdown(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listMarkdown(dir, rel));
    else if (entry.name.endsWith('.md') && isPublishedPath(rel)) out.push(rel);
  }
  return out;
}

interface LinkIndex {
  byPath: Map<string, string>;
  byName: Map<string, string[]>;
}

let cachedIndex: LinkIndex | undefined;

function getLinkIndex(root = OSCP_DIR): LinkIndex {
  if (cachedIndex) return cachedIndex;
  const byPath = new Map<string, string>();
  const byName = new Map<string, string[]>();
  const files = existsSync(root) ? listMarkdown(root) : [];
  for (const rel of files) {
    const id = oscpIdFromPath(rel);
    const key = rel.replace(/\.md$/i, '');
    byPath.set(linkKey(key), id);
    const name = stripEmoji(posix.basename(key)).toLowerCase();
    byName.set(name, [...(byName.get(name) ?? []), id]);
  }
  cachedIndex = { byPath, byName };
  return cachedIndex;
}

/**
 * Resolve an Obsidian link target ("OSCP/TTP/🗄️ Active Directory/Index",
 * "DCSync", "Kerberoasting#Enumeration") to a site URL, or null when the
 * note is not part of the published vault.
 */
export function resolveOscpLink(target: string, fromId?: string): string | null {
  const { byPath, byName } = getLinkIndex();
  const [rawPath, anchor] = target.replace(/\\$/, '').split('#');
  const path = rawPath.trim().replace(VAULT_PREFIX, '').replace(/\.md$/i, '');

  if (!path) return fromId && anchor ? `#${slugifyHeading(anchor)}` : null;

  const direct = byPath.get(linkKey(path));
  if (direct) return oscpUrl(direct, anchor);

  // Obsidian shortest-path links: match on the file name, preferring a
  // candidate that shares the most leading path with the current note.
  const candidates = byName.get(stripEmoji(posix.basename(path)).toLowerCase()) ?? [];
  if (candidates.length === 0) return null;
  const best = [...candidates].sort((a, b) => sharedPrefix(b, fromId) - sharedPrefix(a, fromId))[0];
  return oscpUrl(best, anchor);
}

function sharedPrefix(id: string, fromId?: string): number {
  if (!fromId) return 0;
  const a = id.split('/');
  const b = fromId.split('/');
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}
