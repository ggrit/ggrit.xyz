import type { APIRoute, GetStaticPaths } from 'astro';
import { getOscpNotes, type OscpNote } from '@/lib/oscp-collection';
import { markdownResponse, oscpNoteMarkdown } from '@/lib/llms';

export const getStaticPaths = (async () => {
  const notes = await getOscpNotes();
  return notes.map((note) => ({ params: { slug: note.id }, props: { note, notes } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ note: OscpNote; notes: OscpNote[] }> = ({ props }) =>
  markdownResponse(oscpNoteMarkdown(props.note, props.notes));
