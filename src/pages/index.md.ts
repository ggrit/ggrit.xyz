import type { APIRoute } from 'astro';
import introSource from '@/content/intro.en.mdx?raw';
import { homeMarkdown, markdownResponse } from '@/lib/llms';

export const GET: APIRoute = () => markdownResponse(homeMarkdown(introSource));
