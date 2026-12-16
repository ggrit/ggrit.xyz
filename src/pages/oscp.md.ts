import type { APIRoute } from 'astro';
import { getOscpNotes } from '@/lib/oscp-collection';
import { absoluteUrl, markdownResponse, OSCP_INTRO, oscpIndexMarkdown } from '@/lib/llms';

export const GET: APIRoute = async () => {
  const notes = await getOscpNotes();
  return markdownResponse(
    [
      '# OSCP: Tactics, Techniques & Procedures',
      `> ${OSCP_INTRO}`,
      `- URL: ${absoluteUrl('/oscp/')}\n- Source: https://github.com/ggrit/OSCP`,
      oscpIndexMarkdown(notes),
    ].join('\n\n') + '\n',
  );
};
