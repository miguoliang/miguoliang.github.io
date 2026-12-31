#!/usr/bin/env node
/**
 * Rasterize diagrams/*.svg into 2x WebP (light + dark) for public/images/diagrams/.
 *
 * Usage from repo root:
 *   node diagrams/render.mjs
 *   node diagrams/render.mjs supabase-overview
 *
 * Needs Google Chrome (or Chromium) on PATH, and `sharp` (pulled in by Astro).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { DIAGRAMS, writeSvgs } from './compose.mjs';
import { SUPABASE_DIAGRAMS, writeSupabaseSvgs } from './supabase.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const outDir = join(root, 'public/images/diagrams');
const workDir = join(tmpdir(), 'miguoliang-diagram-render');

const DISPLAY_WIDTH = 480;
const SCALE = 2;

const THEMES = {
	light: {
		'--bg-color': '#f7f5f0',
		'--text-color': '#1f1e1b',
		'--text-secondary': '#5c5a54',
		'--text-muted': '#7a7872',
		'--border-color': '#e4e0d6',
		'--link-color': '#3d5c4c',
		'--d-amber': '#c17a48',
		'--d-forest': '#3d5c4c',
		'--d-slate': '#4d5f8a',
		'--d-ochre': '#c47d52',
		'--d-coral': '#c56d5e',
	},
	dark: {
		'--bg-color': '#161615',
		'--text-color': '#eceae4',
		'--text-secondary': '#b5b3ac',
		'--text-muted': '#8f8d87',
		'--border-color': '#2e2d2a',
		'--link-color': '#9bb8a8',
		'--d-amber': '#e0a070',
		'--d-forest': '#9bb8a8',
		'--d-slate': '#9aadd4',
		'--d-ochre': '#e0a078',
		'--d-coral': '#e09080',
	},
};

function chromeBin() {
	return process.env.CHROME_PATH || 'google-chrome';
}

function screenshotWithChrome(args, pngPath) {
	return new Promise((resolve, reject) => {
		if (existsSync(pngPath)) rmSync(pngPath);
		const child = spawn(chromeBin(), args, { stdio: ['ignore', 'pipe', 'pipe'] });
		let stderr = '';
		child.stderr.on('data', (chunk) => {
			stderr += chunk;
		});
		child.on('error', reject);

		const started = Date.now();
		const timer = setInterval(() => {
			if (existsSync(pngPath) && statSync(pngPath).size > 1000) {
				clearInterval(timer);
				setTimeout(() => {
					child.kill('SIGTERM');
					resolve();
				}, 250);
				return;
			}
			if (Date.now() - started > 20000) {
				clearInterval(timer);
				child.kill('SIGKILL');
				reject(new Error(`Chrome screenshot timed out\n${stderr}`));
			}
		}, 100);
	});
}

function cssVars(theme) {
	return Object.entries(THEMES[theme])
		.map(([key, value]) => `${key}: ${value};`)
		.join('\n\t\t');
}

function renderHtml(svg, theme, cssWidth, cssHeight) {
	const bg = THEMES[theme]['--bg-color'];
	return `<!doctype html>
<html lang="zh-Hans" data-theme="${theme}">
<head>
<meta charset="utf-8" />
<style>
	:root {
		${cssVars(theme)}
	}
	html, body {
		margin: 0;
		padding: 0;
		width: ${cssWidth}px;
		height: ${cssHeight}px;
		background: ${bg};
		overflow: hidden;
	}
	svg {
		display: block;
		width: ${cssWidth}px;
		height: ${cssHeight}px;
	}
</style>
</head>
<body>
${svg}
</body>
</html>
`;
}

writeSupabaseSvgs();

const requested = process.argv.slice(2);
if (!requested.length) writeSvgs();

const catalog = [...DIAGRAMS, ...SUPABASE_DIAGRAMS];
const diagrams = requested.length
	? catalog.filter((d) => requested.includes(d.slug) || requested.includes(d.src))
	: catalog;

if (requested.length && diagrams.length !== requested.length) {
	const known = catalog.map((d) => d.slug).join(', ');
	throw new Error(`Unknown diagram slug. Known: ${known}`);
}

mkdirSync(outDir, { recursive: true });
mkdirSync(workDir, { recursive: true });

for (const diagram of diagrams) {
	const displayWidth = diagram.rasterWidth ?? DISPLAY_WIDTH;
	const outW = displayWidth * SCALE;
	const svg = readFileSync(join(here, diagram.src), 'utf8');
	const cssHeight = Math.round((diagram.height / diagram.width) * displayWidth);
	const outH = Math.round((diagram.height / diagram.width) * outW);

	for (const theme of ['light', 'dark']) {
		const htmlPath = join(workDir, `${diagram.slug}-${theme}.html`);
		const pngPath = join(workDir, `${diagram.slug}-${theme}.png`);
		const webpPath = join(outDir, `${diagram.slug}-${theme}.webp`);
		writeFileSync(htmlPath, renderHtml(svg, theme, displayWidth, cssHeight));

		await screenshotWithChrome(
			[
				'--headless=new',
				'--no-sandbox',
				'--disable-gpu',
				'--hide-scrollbars',
				'--font-render-hinting=none',
				`--force-device-scale-factor=${SCALE}`,
				`--window-size=${displayWidth},${cssHeight}`,
				`--default-background-color=${THEMES[theme]['--bg-color'].slice(1)}ff`,
				`--screenshot=${pngPath}`,
				`file://${htmlPath}`,
			],
			pngPath,
		);

		await sharp(pngPath)
			.resize(outW, outH, { fit: 'cover', position: 'top' })
			.webp({ quality: 94, smartSubsample: false, effort: 5 })
			.toFile(webpPath);

		const info = await sharp(webpPath).metadata();
		console.log(`${diagram.slug}-${theme}.webp  ${info.width}×${info.height}  ${info.size} bytes`);
	}
}

rmSync(workDir, { recursive: true, force: true });
console.log('done');
