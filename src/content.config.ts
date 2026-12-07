import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { OSCP_DIR, OSCP_EXCLUDED, oscpIdFromPath } from './lib/oscp';

// A `slug` in frontmatter overrides the entry id, which is the note's URL
const notes = defineCollection({
  loader: glob({
    base: './src/content/notes',
    pattern: '**/*.{md,mdx}',
  }),
  schema: z.object({
    title: z.string(),
    title_zh: z.string().optional(),
    title_en: z.string().optional(),
    description: z.string().optional(),
    description_zh: z.string().optional(),
    description_en: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    published: z.boolean().default(false),
    lang: z.enum(['zh', 'en']).optional(),
    translationOf: z.string().optional(),
  }),
});

// OSCP knowledge base, pulled from github.com/ggrit/OSCP at build time.
// Notes have no required frontmatter: titles come from the file names.
const oscp = defineCollection({
  loader: glob({
    base: `./${OSCP_DIR}`,
    pattern: ['**/*.md', ...OSCP_EXCLUDED.map((file) => `!${file}`)],
    generateId: ({ entry }) => oscpIdFromPath(entry),
  }),
  schema: z.object({
    aliases: z.union([z.array(z.coerce.string()), z.coerce.string()]).optional(),
    tags: z.union([z.array(z.coerce.string()), z.coerce.string()]).optional(),
  }),
});

export const collections = { notes, oscp };
