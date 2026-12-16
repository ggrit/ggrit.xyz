import type { APIRoute } from 'astro';
import { contactMarkdown, markdownResponse } from '@/lib/llms';

export const GET: APIRoute = () => markdownResponse(contactMarkdown());
