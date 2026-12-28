#!/usr/bin/env node
/**
 * Astro static redirects cannot use `/old/[...slug]` without getStaticPaths.
 * Write the previously published nested URLs as noindex refresh pages in dist/.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const listPath = join(process.cwd(), 'src/data/legacy-paths.json');
const paths = JSON.parse(readFileSync(listPath, 'utf8'));

if (!existsSync(distDir)) {
	console.error('dist/ missing; run astro build first');
	process.exit(1);
}

function redirectHtml(from) {
	const fromDisplay = from.endsWith('/') ? from : `${from}/`;
	return `<!doctype html><title>Redirecting to: /</title><meta http-equiv="refresh" content="0;url=/"><meta name="robots" content="noindex"><link rel="canonical" href="https://miguoliang.com/"><body>\t<a href="/">Redirecting from <code>${fromDisplay}</code> to <code>/</code></a></body>`;
}

let written = 0;
for (const pathname of paths) {
	const rel = pathname.replace(/^\//, '').replace(/\/$/, '');
	const file = join(distDir, rel, 'index.html');
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, redirectHtml(pathname));
	written += 1;
}

console.log(`Legacy redirects written (${written}).`);
