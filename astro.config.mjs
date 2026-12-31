// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://miguoliang.com',
	// Nested /daily/*, /clip/*, /blog/*, /tags/*, /weekly/* are written after
	// build (scripts/write-legacy-redirects.mjs). Static splat redirects in
	// this map require getStaticPaths and fail `astro build`.
	redirects: {
		'/daily': '/',
		'/clip': '/',
		'/tags': '/',
		'/search': '/',
		'/blog': '/',
		'/weekly': '/',
		'/postmortem': '/about',
		'/rss.xml': '/',
		'/notes': '/cases',
		'/notes/supabase': '/cases/supabase',
	},
	integrations: [sitemap()],
});
