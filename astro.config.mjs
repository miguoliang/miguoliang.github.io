// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://miguoliang.com',
	redirects: {
		'/daily': '/',
		'/clip': '/',
		'/tags': '/',
		'/search': '/',
		'/blog': '/',
		'/weekly': '/',
		'/postmortem': '/about',
		'/rss.xml': '/',
	},
	integrations: [sitemap()],
});
