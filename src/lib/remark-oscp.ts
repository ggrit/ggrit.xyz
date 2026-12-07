// Turns Obsidian-flavoured Markdown from the OSCP vault into plain site Markdown:
// - [[wikilinks]] and relative `.md` links → /oscp/... URLs (dangling links become text)
// - the leading "# Title" is dropped (the layout already renders the title)
// - placeholders such as <ip> or <user> outside code are kept as text, not HTML
// - "> [!tip]" callout markers become a bold label
// Only files inside vendor/oscp are touched.
import { relative, resolve, posix } from 'node:path';
import { OSCP_DIR, oscpIdFromPath, resolveOscpLink } from './oscp';

interface MdastNode {
  type: string;
  value?: string;
  url?: string;
  depth?: number;
  children?: MdastNode[];
}

interface VFileLike {
  path?: string;
  history?: string[];
}

const WIKILINK = /!?\[\[([^\]\n]+?)\]\]/g;

// Real HTML tags that may legitimately appear in the notes.
const HTML_TAGS = new Set([
  'a', 'abbr', 'b', 'br', 'code', 'details', 'div', 'em', 'hr', 'i', 'img', 'kbd',
  'mark', 'p', 'pre', 'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody',
  'td', 'th', 'thead', 'tr', 'u',
]);

function wikiLinkNodes(value: string, fromId: string): MdastNode[] | null {
  WIKILINK.lastIndex = 0;
  if (!WIKILINK.test(value)) return null;
  WIKILINK.lastIndex = 0;

  const out: MdastNode[] = [];
  let last = 0;
  for (const match of value.matchAll(WIKILINK)) {
    const [full, inner] = match;
    const start = match.index ?? 0;
    if (start > last) out.push({ type: 'text', value: value.slice(last, start) });

    const pipe = inner.search(/\\?\|/);
    const target = pipe === -1 ? inner : inner.slice(0, pipe);
    const alias = pipe === -1 ? null : inner.slice(pipe).replace(/^\\?\|/, '');
    const [path, anchor] = target.replace(/\\$/, '').split('#');
    const label = (alias ?? (path ? posix.basename(path.trim()) : anchor) ?? target).trim();

    const url = full.startsWith('!') ? null : resolveOscpLink(target, fromId);
    out.push(url ? { type: 'link', url, children: [{ type: 'text', value: label }] } : { type: 'text', value: label });
    last = start + full.length;
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function transform(node: MdastNode, fileRel: string, fromId: string, inLink = false) {
  const children = node.children;
  if (!children) return;

  for (let i = 0; i < children.length; i++) {
    const child = children[i];

    if (child.type === 'text' && !inLink && child.value) {
      const callout = i === 0 && node.type === 'paragraph' ? child.value.match(/^\[!(\w+)\][+-]?\s*/) : null;
      if (callout) {
        const label = callout[1].charAt(0).toUpperCase() + callout[1].slice(1).toLowerCase();
        child.value = child.value.slice(callout[0].length);
        children.splice(i, 0, { type: 'strong', children: [{ type: 'text', value: `${label}: ` }] });
        i++;
      }
      const replaced = wikiLinkNodes(child.value, fromId);
      if (replaced) {
        children.splice(i, 1, ...replaced);
        i += replaced.length - 1;
      }
      continue;
    }

    if (child.type === 'html' && child.value) {
      const tag = child.value.match(/^<\/?([a-zA-Z][\w-]*)[^>]*>$/);
      if (tag && !HTML_TAGS.has(tag[1].toLowerCase())) {
        children[i] = { type: 'text', value: child.value };
      }
      continue;
    }

    if (child.type === 'link' && child.url && !/^[a-z]+:|^\/|^#/i.test(child.url)) {
      const [rawPath, anchor] = child.url.split('#');
      if (/\.md$/i.test(rawPath)) {
        const target = posix.join(posix.dirname(fileRel), decodeURIComponent(rawPath));
        const url = resolveOscpLink(anchor ? `${target}#${decodeURIComponent(anchor)}` : target, fromId);
        if (url) child.url = url;
      }
    }

    transform(child, fileRel, fromId, inLink || child.type === 'link');
  }
}

export function remarkOscp() {
  const root = resolve(OSCP_DIR);
  return (tree: MdastNode, file: VFileLike) => {
    const filePath = file.path ?? file.history?.[0];
    if (!filePath) return;
    const fileRel = relative(root, resolve(filePath)).split('\\').join('/');
    if (fileRel.startsWith('..')) return;

    const fromId = oscpIdFromPath(fileRel);
    const children = tree.children ?? [];
    const firstContent = children.findIndex((n) => n.type !== 'yaml' && n.type !== 'toml');
    if (children[firstContent]?.type === 'heading' && children[firstContent].depth === 1) {
      children.splice(firstContent, 1);
    }
    transform(tree, fileRel, fromId);
  };
}
