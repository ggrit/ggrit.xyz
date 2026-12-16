import type { APIRoute, GetStaticPaths } from 'astro';
import { getNotes, type NoteEntry } from '@/lib/notes';
import { markdownResponse, noteMarkdown } from '@/lib/llms';

export const getStaticPaths = (async () => {
  const notes = await getNotes();
  return notes.map((note) => ({ params: { slug: note.id }, props: { note } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ note: NoteEntry }> = ({ props }) => markdownResponse(noteMarkdown(props.note));
