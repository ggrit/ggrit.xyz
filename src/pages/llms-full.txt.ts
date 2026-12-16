// /llms-full.txt: the whole site as one Markdown file, for LLMs that read a
// site in a single request.
import type { APIRoute } from 'astro';
import introSource from '@/content/intro.en.mdx?raw';
import { getNotes } from '@/lib/notes';
import { getOscpNotes } from '@/lib/oscp-collection';
import { contactMarkdown, homeMarkdown, noteMarkdown, oscpNoteMarkdown, textResponse } from '@/lib/llms';

// Each page starts with its own "# Title"; headings inside it are pushed down
// one level so every page stays a separate section of the file.
function demote(markdown: string): string {
  let inFence = false;
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      return !inFence && /^#{1,5}\s/.test(line) ? `#${line}` : line;
    })
    .join('\n');
}

export const GET: APIRoute = async () => {
  const [oscp, notes] = await Promise.all([getOscpNotes(), getNotes()]);
  const pages = [
    homeMarkdown(introSource),
    contactMarkdown(),
    ...notes.map(noteMarkdown),
    ...oscp.map((note) => oscpNoteMarkdown(note, oscp)),
  ];
  const [home, ...rest] = pages;
  return textResponse([home.trim(), ...rest.map((page) => demote(page).trim())].join('\n\n---\n\n') + '\n');
};
