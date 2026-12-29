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

if (missing.size) {
	console.error(`Internal link check failed (${missing.size}):`);
	for (const row of [...missing].sort()) console.error(`- ${row}`);
	process.exit(1);
}

console.log(`Internal link check OK (${htmlFiles.length} HTML files, sitemap included).`);
