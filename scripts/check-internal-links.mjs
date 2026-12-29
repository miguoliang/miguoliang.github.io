#!/usr/bin/env node
/**
 * After `astro build`, walk dist HTML + sitemap and fail on in-site 404s.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const site = 'https://miguoliang.com';

if (!existsSync(distDir)) {
	console.error('dist/ missing; run astro build first');
	process.exit(1);
}

const requiredPaths = [
	'/',
	'/principles',
	'/principles/software-worldview',
	'/cases',
	'/cases/sbl-config-center',
	'/cases/knowledge-graph-pg-refactor',
	'/cases/security-integration-platform',
	'/about',
	'/en/',
	'/en/principles',
	'/en/principles/software-worldview',
	'/en/cases',
	'/en/cases/sbl-config-center',
	'/en/cases/knowledge-graph-pg-refactor',
	'/en/cases/security-integration-platform',
	'/en/about',
	'/daily/2026-12-27',
	'/clip/building-effective-agents',
	'/blog/letter-from-future-self',
	'/weekly/2026-w26',
];

function walkHtml(dir, acc = []) {
	for (const name of readdirSync(dir)) {
		const full = join(dir, name);
		const stat = statSync(full);
		if (stat.isDirectory()) walkHtml(full, acc);
		else if (name.endsWith('.html')) acc.push(full);
	}
	return acc;
}

function fileForPath(pathname) {
	const clean = pathname.split('?')[0].split('#')[0];
	if (!clean.startsWith('/')) return null;

	const rel = clean.replace(/\/$/, '') || '';
	const candidates = [
		join(distDir, rel, 'index.html'),
		join(distDir, `${rel}.html`),
		join(distDir, rel),
	];
	return candidates.some((p) => existsSync(p) && (statSync(p).isFile() || statSync(p).isDirectory()));
}

const htmlFiles = walkHtml(distDir);
const hrefRe = /(?:href|src)=["']([^"']+)["']/gi;
const missing = new Set();
const checked = new Set();

function noteMissing(pathname, from) {
	const key = `${pathname} <- ${from}`;
	if (checked.has(key)) return;
	checked.add(key);
	missing.add(key);
}

for (const pathname of requiredPaths) {
	if (!fileForPath(pathname)) noteMissing(pathname, 'required-routes');
}

for (const file of htmlFiles) {
	const html = readFileSync(file, 'utf8');
	const from = file.slice(distDir.length) || '/';
	let match;
	hrefRe.lastIndex = 0;
	while ((match = hrefRe.exec(html))) {
		const raw = match[1].trim();
		if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('javascript:')) {
			continue;
		}
		let pathname;
		if (raw.startsWith(site)) {
			pathname = new URL(raw).pathname;
		} else if (raw.startsWith('/')) {
			pathname = raw;
		} else {
			continue;
		}
		const ext = extname(pathname.split('?')[0]);
		if (['.xml', '.svg', '.png', '.ico', '.txt', '.webp', '.jpg', '.jpeg', '.gif'].includes(ext)) {
			const rel = pathname.replace(/^\//, '').split('?')[0];
			if (!existsSync(join(distDir, rel)) && !fileForPath(pathname)) {
				noteMissing(pathname, from);
			}
			continue;
		}
		if (!fileForPath(pathname)) noteMissing(pathname, from);
	}
}

const sitemapPath = join(distDir, 'sitemap-0.xml');
if (existsSync(sitemapPath)) {
	const xml = readFileSync(sitemapPath, 'utf8');
	for (const loc of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
		const pathname = new URL(loc[1]).pathname;
		if (!fileForPath(pathname)) noteMissing(pathname, 'sitemap-0.xml');
	}
}

const extra = [];
if (existsSync(join(distDir, 'en/404/index.html')) || existsSync(join(distDir, 'en/404.html'))) {
	extra.push('English 404 must not be a real 200 page (remove src/pages/en/404.astro)');
}

const worldview = join(distDir, 'en/principles/software-worldview/index.html');
if (existsSync(worldview)) {
	const html = readFileSync(worldview, 'utf8');
	const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '';
	const hreflangs = [...html.matchAll(/rel="alternate" hreflang="[^"]+" href="([^"]+)"/g)].map(
		(m) => m[1],
	);
	for (const href of hreflangs) {
		if (!href.endsWith('/')) extra.push(`hreflang missing trailing slash: ${href}`);
	}
	if (canonical && !canonical.endsWith('/')) extra.push(`canonical missing trailing slash: ${canonical}`);
}

const notFound = join(distDir, '404.html');
if (existsSync(notFound)) {
	const html = readFileSync(notFound, 'utf8');
	if (!html.includes('Not found | Mi Guoliang')) {
		extra.push('404.html is missing English title in the client i18n payload');
	}
	if (html.includes('rel="alternate" hreflang')) {
		extra.push('404.html should not advertise hreflang alternates');
	}
}

if (missing.size || extra.length) {
	console.error(`Internal link check failed (${missing.size + extra.length}):`);
	for (const row of [...missing].sort()) console.error(`- ${row}`);
	for (const row of extra) console.error(`- ${row}`);
	process.exit(1);
}

console.log(`Internal link check OK (${htmlFiles.length} HTML files, sitemap included).`);
