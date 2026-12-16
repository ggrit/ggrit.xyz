import type { APIRoute } from 'astro';

// AI crawlers and assistants are welcome: they are listed by name so the
// intent is explicit, even for bots that skip the "*" group.
// Search and answer engines (cite pages in answers), user-triggered fetchers
// (an assistant opening a page for someone) and model-training crawlers.
const AI_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot',
  'Applebot-Extended',
  'DuckAssistBot',
  'MistralAI-User',
  'Meta-ExternalAgent',
  'Meta-ExternalFetcher',
  'Amazonbot',
  'CCBot',
];

export const GET: APIRoute = () => {
  const sitemapURL = new URL('sitemap-index.xml', import.meta.env.SITE);
  const llmsURL = new URL('llms.txt', import.meta.env.SITE);

  return new Response(
    [
      'User-agent: *',
      'Allow: /',
      '',
      '# AI crawlers and assistants',
      ...AI_AGENTS.map((agent) => `User-agent: ${agent}`),
      'Allow: /',
      '',
      `# Site map for LLMs: ${llmsURL.href}`,
      `Sitemap: ${sitemapURL.href}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
