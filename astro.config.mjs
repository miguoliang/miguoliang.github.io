// @ts-check
import { defineConfig } from 'astro/config';
import mermaid from 'astro-mermaid';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://miguoliang.com',
  redirects: {
    '/weekly': '/daily',
    '/weekly/2026-w26': '/daily/2026-06-30',
    // Daily URLs exist only for editions that have clippings. Gaps (and
    // pubDate/edition mismatches such as 2026-12-18) 404'd for crawlers;
    // send them to the next existing edition.
    '/daily/2026-07-01': '/daily/2026-07-05',
    '/daily/2026-07-02': '/daily/2026-07-05',
    '/daily/2026-07-03': '/daily/2026-07-05',
    '/daily/2026-07-04': '/daily/2026-07-05',
    '/daily/2026-08-05': '/daily/2026-08-06',
    '/daily/2026-10-30': '/daily/2026-10-31',
    '/daily/2026-11-27': '/daily/2026-11-28',
    '/daily/2026-12-02': '/daily/2026-12-05',
    '/daily/2026-12-03': '/daily/2026-12-05',
    '/daily/2026-12-04': '/daily/2026-12-05',
    '/daily/2026-12-18': '/daily/2026-12-19',
  },
  integrations: [
    mermaid({
      theme: 'neutral',
      autoTheme: true,
      mermaidConfig: {
        flowchart: { curve: 'basis', padding: 12 },
        sequence: { diagramMarginX: 30, diagramMarginY: 8 },
      },
    }),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, '');
        return pathname !== '/search';
      },
      lastmod: new Date(),
    }),
  ],
});