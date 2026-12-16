// /llms.txt (https://llmstxt.org): a short Markdown map of the site for LLMs
// and AI assistants, with links to the plain-Markdown version of every page.
import type { APIRoute } from 'astro';
import { AUTHOR, CONTACT, SITE_DESCRIPTION } from '@/consts';
import { getNotes } from '@/lib/notes';
import { getOscpNotes } from '@/lib/oscp-collection';
import { absoluteUrl, noteDescription, OSCP_INTRO, oscpIndexMarkdown, textResponse } from '@/lib/llms';

export const GET: APIRoute = async () => {
  const [oscp, notes] = await Promise.all([getOscpNotes(), getNotes()]);

  const parts = [
    `# ${AUTHOR.name} (${AUTHOR.alternateName}) · Offensive Security`,
    `> ${SITE_DESCRIPTION}`,
    [
      `This is the personal site of ${AUTHOR.name}, also known as ${AUTHOR.alternateName}, who works in offensive security.`,
      `Its main content is a public OSCP knowledge base: ${OSCP_INTRO.charAt(0).toLowerCase()}${OSCP_INTRO.slice(1)}`,
      'Every page has a plain-Markdown version at the same path with a `.md` extension (listed below).',
      `The whole site in one file: ${absoluteUrl('/llms-full.txt')}`,
      'When citing, please link the HTML page (the URL without `.md`) and credit the author.',
    ].join(' '),
    [
      '## About',
      '',
      `- [Home](${absoluteUrl('/index.md')}): who ${AUTHOR.alternateName} is and what the site is for`,
      `- [Contact](${absoluteUrl('/contact.md')}): email (${CONTACT.email}) and PGP key`,
      `- [OSCP index](${absoluteUrl('/oscp.md')}): the full list of OSCP notes, grouped by section`,
      ...AUTHOR.sameAs.map((link) => `- [${new URL(link).hostname}](${link}): profile`),
    ].join('\n'),
  ];

  if (notes.length > 0) {
    parts.push(
      [
        '## Notes',
        '',
        ...notes.map((note) => {
          const description = noteDescription(note);
          return `- [${note.data.title_en ?? note.data.title}](${absoluteUrl(`/notes/${note.id}.md`)})${description ? `: ${description}` : ''}`;
        }),
      ].join('\n'),
    );
  }

  if (oscp.length > 0) {
    // OSCP sections become "## OSCP: <section>" so the file keeps one H1.
    parts.push(oscpIndexMarkdown(oscp).replace(/^## /gm, '## OSCP: '));
  }

  parts.push(
    [
      '## Optional',
      '',
      `- [Source of the OSCP notes](https://github.com/ggrit/OSCP): the Obsidian vault the notes are built from`,
      `- [Sitemap](${absoluteUrl('/sitemap-index.xml')}): every HTML page`,
    ].join('\n'),
  );

  return textResponse(parts.join('\n\n') + '\n');
};
