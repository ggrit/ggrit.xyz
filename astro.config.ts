import type { AstroIntegration } from 'astro';
import { cp, mkdir, access } from 'node:fs/promises';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeMathjax from 'rehype-mathjax';

import { SITE_URL } from './src/consts';
import { remarkDitherImages } from './src/lib/remark-dither-images';
import { remarkOscp } from './src/lib/remark-oscp';

// True when src/content/notes has at least one note marked `published: true`.
// While there is none, /notes/ is an empty page and stays out of the sitemap.
function hasPublishedNotes(dir = 'src/content/notes'): boolean {
  try {
    return readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.mdx?$/.test(file))
      .some((file) => /^published:\s*true\s*$/m.test(readFileSync(join(dir, file), 'utf8')));
  } catch {
    return false;
  }
}

const sitemapExclude = new Set([`${SITE_URL}/404/`, ...(hasPublishedNotes() ? [] : [`${SITE_URL}/notes/`])]);

function syncDitheredAssets(): AstroIntegration {
  return {
    name: 'sync-dithered-assets',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const src = join(process.cwd(), 'public', '_dithered');
        try {
          await access(src);
        } catch {
          return;
        }
        const dest = join(fileURLToPath(dir), '_dithered');
        await mkdir(dest, { recursive: true });
        await cp(src, dest, { recursive: true, force: true });
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap({ filter: (page) => !sitemapExclude.has(page) }), mdx(), syncDitheredAssets()],
  markdown: {
    remarkPlugins: [remarkOscp, remarkMath, remarkDitherImages],
    rehypePlugins: [rehypeMathjax],
    shikiConfig: { theme: 'css-variables' },
  },
});
