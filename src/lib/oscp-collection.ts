import { getCollection, type CollectionEntry } from 'astro:content';
import { OSCP_SECTION_ORDER } from '@/consts';
import { OSCP_DIR, oscpTitleFromPath, stripEmoji } from './oscp';

export type OscpEntry = CollectionEntry<'oscp'>;

export interface OscpNote {
  entry: OscpEntry;
  id: string;
  /** Path inside the vault, e.g. "🗄️ Active Directory/Index.md" */
  path: string;
  title: string;
}

export interface OscpTreeNode {
  name: string;
  note?: OscpNote;
  children: OscpTreeNode[];
}

function vaultPath(entry: OscpEntry): string {
  const file = entry.filePath ?? `${entry.id}.md`;
  return file.replace(/^\.?\/?/, '').replace(`${OSCP_DIR}/`, '');
}

const ORDER = ['Index', 'Playbook', 'Checklist'];

const SECTION_ORDER = OSCP_SECTION_ORDER.map((name) => name.toLowerCase());

function sectionRank(name: string): number {
  const i = SECTION_ORDER.indexOf(stripEmoji(name).toLowerCase());
  return i === -1 ? SECTION_ORDER.length : i;
}

function compareNames(a: string, b: string, depth = 1): number {
  if (depth === 0) {
    const diff = sectionRank(a) - sectionRank(b);
    if (diff !== 0) return diff;
  }
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return stripEmoji(a).localeCompare(stripEmoji(b), 'en', { numeric: true });
}

export async function getOscpNotes(): Promise<OscpNote[]> {
  const entries = await getCollection('oscp');
  return entries
    .map((entry) => {
      const path = vaultPath(entry);
      return { entry, id: entry.id, path, title: oscpTitleFromPath(path) };
    })
    .sort((a, b) => {
      const pa = a.path.replace(/\.md$/, '').split('/');
      const pb = b.path.replace(/\.md$/, '').split('/');
      for (let i = 0; i < Math.min(pa.length, pb.length); i++) {
        if (pa[i] !== pb[i]) {
          // Files before folders at the same level.
          const aIsFile = i === pa.length - 1;
          const bIsFile = i === pb.length - 1;
          if (aIsFile !== bIsFile) return aIsFile ? -1 : 1;
          return compareNames(pa[i], pb[i], i);
        }
      }
      return pa.length - pb.length;
    });
}

/** Folder tree of the vault; a folder's Index.md becomes the folder's own note. */
export function buildOscpTree(notes: OscpNote[]): OscpTreeNode {
  const root: OscpTreeNode = { name: '', children: [] };
  for (const note of notes) {
    const parts = note.path.replace(/\.md$/, '').split('/');
    let node = root;
    for (const folder of parts.slice(0, -1)) {
      let next = node.children.find((c) => c.name === folder && !c.note?.path.endsWith(`${folder}.md`));
      if (!next) {
        next = { name: folder, children: [] };
        node.children.push(next);
      }
      node = next;
    }
    const file = parts.at(-1)!;
    if (file === 'Index' && node !== root) node.note = note;
    else node.children.push({ name: file, note, children: [] });
  }
  return root;
}

/** Breadcrumb trail of folders above a note, linking folders that have an Index. */
export function oscpBreadcrumbs(note: OscpNote, notes: OscpNote[]): { label: string; href?: string }[] {
  const parts = note.path.replace(/\.md$/, '').split('/');
  const folders = parts.at(-1) === 'Index' ? parts.slice(0, -2) : parts.slice(0, -1);
  return folders.map((folder, i) => {
    const indexPath = [...parts.slice(0, i + 1), 'Index.md'].join('/');
    const index = notes.find((n) => n.path === indexPath);
    return { label: stripEmoji(folder), href: index ? `/oscp/${index.id}/` : undefined };
  });
}
