// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://miguoliang.com',
	i18n: {
		defaultLocale: 'zh-CN',
		locales: ['zh-CN', 'en'],
		routing: {
			prefixDefaultLocale: false,
		},
	},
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
	},
	integrations: [
		sitemap({
			filter: (page) => !page.includes('/404'),
			i18n: {
				defaultLocale: 'zh-CN',
				locales: {
					'zh-CN': 'zh-CN',
					en: 'en',
				},
			},
		}),
	],
});
