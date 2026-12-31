/**
 * Whiteboard mind map: 服务拆分.
 *
 * Same visual grammar as worldview-arch-cut / worldview-arch-constraints
 * (center root, pill nodes, C-curve arms, `{` braces). Those two figures
 * have no generator in the repo — this file recreates that hand.
 *
 *   node diagrams/arch-split.mjs
 *
 * Writes diagrams/arch-split.svg and public/images/diagrams/
 * worldview-arch-split-{light,dark}.webp. Does not regenerate
 * the other article diagrams.
 */
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { label, sketchCurve, sketchRoundRect } from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const outDir = join(root, 'public/images/diagrams');
const svgPath = join(here, 'arch-split.svg');
const FONT_CANDIDATES = [
	'/tmp/fonts/LXGWWenKai-Regular.ttf',
	'/usr/share/fonts/truetype/wqy/wqy-microhei.ttc',
];

const W = 1600;
const H = 900;

const THEMES = {
	light: {
		bg: '#ffffff',
		stroke: '#0d0d0d',
		text: '#0d0d0d',
		muted: '#5c5c5c',
		yellow: '#feefb2',
		inkOnHl: '#1f1e1b',
	},
	dark: {
		bg: '#181818',
		stroke: '#eaeae8',
		text: '#eaeae8',
		muted: '#b5b3ac',
		yellow: '#feefb2',
		inkOnHl: '#1f1e1b',
	},
};

const STROKE = {
	stroke: 'var(--stroke)',
	strokeWidth: 2.7,
	fill: 'none',
	roughness: 0.85,
	bowing: 0.55,
	disableMultiStroke: true,
};

function box({ x, y, w, h, text, seed, highlight, size = 28, weight = 500 }) {
	const cx = x + w / 2;
	const cy = y + h / 2;
	const radius = 24;
	const ink = highlight ? 'var(--ink-on-hl)' : 'var(--text-color)';

	let svg = '';
	if (highlight) {
		svg += sketchRoundRect(x + 12, y + 12, w - 24, h - 24, 6, {
			fill: highlight,
			stroke: 'none',
			strokeWidth: 0.5,
			seed: seed + 40,
			roughness: 1.85,
			bowing: 1.25,
			disableMultiStroke: true,
		});
	}
	svg += sketchRoundRect(x, y, w, h, radius, {
		fill: 'none',
		stroke: 'var(--stroke)',
		strokeWidth: 2.7,
		seed,
		roughness: 0.95,
		bowing: 0.55,
		disableMultiStroke: true,
	});
	svg += label(cx, cy, text, { size, weight, fill: ink });
	return { svg, x, y, w, h };
}

/** dir +1 = right edge, -1 = left edge. */
function side(node, dir) {
	return {
		x: dir === 1 ? node.x + node.w : node.x,
		y: node.y + node.h / 2,
	};
}

/** Vertical-first quarter ellipse, then a short run into the target. */
function elbowPoints(x1, y1, x2, y2, radius) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	const rx = Math.min(Math.abs(dx), radius) * Math.sign(dx || 1);
	const n = 7;
	const pts = [];
	for (let i = 0; i <= n; i++) {
		const t = i / n;
		const ang = (Math.PI / 2) * t;
		pts.push([x1 + rx * (1 - Math.cos(ang)), y1 + dy * Math.sin(ang)]);
	}
	const last = pts[pts.length - 1];
	if (Math.abs(x2 - last[0]) > 2) pts.push([x2, y2]);
	return pts;
}

/** C-curve from the root’s side, matching 需求 / 限制. */
function rootArm(root, child, dir, seed) {
	const a = side(root, dir);
	const b = side(child, -dir);
	if (Math.abs(b.y - a.y) < 28) {
		return sketchCurve(
			[
				[a.x, a.y],
				[(a.x + b.x) / 2, (a.y + b.y) / 2],
				[b.x, b.y],
			],
			{ ...STROKE, seed, roughness: 0.7 },
		);
	}
	return sketchCurve(elbowPoints(a.x, a.y, b.x, b.y, 88), { ...STROKE, seed });
}

/** Straight-ish 1:1 link (对外集成 → 集成方式). */
function leafLine(parent, child, dir, seed) {
	const a = side(parent, dir);
	const b = side(child, -dir);
	return sketchCurve(
		[
			[a.x, a.y],
			[(a.x + b.x) / 2, (a.y + b.y) / 2],
			[b.x, b.y],
		],
		{ ...STROKE, seed, roughness: 0.7 },
	);
}

/**
 * `{` / `}` brace used by 业务逻辑 and 技术指标.
 * dir +1: children sit to the right of the parent.
 */
function brace(parent, children, dir, seed) {
	const a = side(parent, dir);
	const stub = 16;
	const jx = a.x + dir * stub;
	let svg = sketchCurve(
		[
			[a.x, a.y],
			[jx, a.y],
		],
		{ ...STROKE, seed, roughness: 0.7 },
	);
	for (const [i, child] of children.entries()) {
		const b = side(child, -dir);
		if (Math.abs(b.y - a.y) < 22) {
			svg += sketchCurve(
				[
					[jx, a.y],
					[b.x, b.y],
				],
				{ ...STROKE, seed: seed + i + 1, roughness: 0.7 },
			);
			continue;
		}
		svg += sketchCurve(elbowPoints(jx, a.y, b.x, b.y, 40), {
			...STROKE,
			seed: seed + i + 1,
		});
	}
	return svg;
}

function buildSvg() {
	const q = box({
		x: 720,
		y: 402,
		w: 220,
		h: 98,
		text: '服务拆分',
		seed: 11,
		highlight: 'var(--hl-yellow)',
		size: 34,
		weight: 650,
	});

	const t1 = box({
		x: 490,
		y: 200,
		w: 186,
		h: 86,
		text: '资源隔离',
		seed: 51,
		size: 28,
	});
	const t2 = box({
		x: 478,
		y: 648,
		w: 210,
		h: 86,
		text: '跨系统共用',
		seed: 52,
		size: 26,
	});
	const t3 = box({
		x: 990,
		y: 200,
		w: 236,
		h: 86,
		text: '高内聚规模大',
		seed: 53,
		size: 26,
	});

	const d1a = box({
		x: 220,
		y: 110,
		w: 175,
		h: 80,
		text: '常驻瓶颈',
		seed: 61,
		size: 26,
	});
	const d1b = box({
		x: 220,
		y: 300,
		w: 175,
		h: 80,
		text: '突发任务',
		seed: 62,
		size: 26,
	});
	const d2 = box({
		x: 220,
		y: 652,
		w: 175,
		h: 80,
		text: '行为收口',
		seed: 63,
		size: 26,
	});

	const l1a = box({
		x: 14,
		y: 110,
		w: 175,
		h: 80,
		text: '独立服务',
		seed: 71,
		size: 26,
	});
	const l1b = box({
		x: 8,
		y: 300,
		w: 185,
		h: 80,
		text: 'Lambda 函数',
		seed: 72,
		size: 26,
	});
	const l2 = box({
		x: 14,
		y: 652,
		w: 175,
		h: 80,
		text: '独立服务',
		seed: 73,
		size: 26,
	});
	const l3 = box({
		x: 1300,
		y: 204,
		w: 210,
		h: 80,
		text: '独立服务',
		seed: 74,
		size: 26,
	});

	const body =
		rootArm(q, t1, -1, 101) +
		rootArm(q, t2, -1, 102) +
		rootArm(q, t3, 1, 103) +
		brace(t1, [d1a, d1b], -1, 121) +
		leafLine(d1a, l1a, -1, 131) +
		leafLine(d1b, l1b, -1, 141) +
		leafLine(t2, d2, -1, 151) +
		leafLine(d2, l2, -1, 161) +
		leafLine(t3, l3, 1, 171) +
		q.svg +
		t1.svg +
		t2.svg +
		t3.svg +
		d1a.svg +
		d1b.svg +
		d2.svg +
		l1a.svg +
		l1b.svg +
		l2.svg +
		l3.svg;

	return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="diagram-arch-split-title diagram-arch-split-desc" xmlns="http://www.w3.org/2000/svg">
<title id="diagram-arch-split-title">服务拆分</title>
<desc id="diagram-arch-split-desc">服务拆分脑图：资源隔离下常驻瓶颈落成独立服务、突发任务用 Lambda 函数；跨系统共用经行为收口成独立服务；高内聚规模大成独立服务。</desc>
<style>
	text {
		font-family: 'LXGW WenKai', 'WenQuanYi Micro Hei', 'Noto Sans SC', 'Source Han Sans SC',
			'Microsoft YaHei', system-ui, sans-serif;
	}
	:root {
		--bg-color: #ffffff;
		--text-color: #0d0d0d;
		--text-muted: #5c5c5c;
		--stroke: #0d0d0d;
		--hl-yellow: #feefb2;
		--ink-on-hl: #1f1e1b;
	}
	html[data-theme='dark'] {
		--bg-color: #181818;
		--text-color: #eaeae8;
		--text-muted: #b5b3ac;
		--stroke: #eaeae8;
		--hl-yellow: #feefb2;
		--ink-on-hl: #1f1e1b;
	}
</style>
<rect width="${W}" height="${H}" fill="var(--bg-color)"/>
${body}
</svg>
`;
}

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

function renderHtml(svg, theme, fontFile) {
	const colors = THEMES[theme];
	const fontFace = fontFile
		? `@font-face {
		font-family: 'LXGW WenKai';
		src: url('${fontFile}') format('truetype');
		font-weight: 400 700;
		font-style: normal;
	}`
		: '';
	return `<!doctype html>
<html lang="zh-Hans" data-theme="${theme}">
<head>
<meta charset="utf-8" />
<style>
	${fontFace}
	:root {
		--bg-color: ${colors.bg};
		--text-color: ${colors.text};
		--text-muted: ${colors.muted};
		--stroke: ${colors.stroke};
		--hl-yellow: ${colors.yellow};
		--ink-on-hl: ${colors.inkOnHl};
	}
	html, body {
		margin: 0;
		padding: 0;
		width: ${W}px;
		height: ${H}px;
		background: ${colors.bg};
		overflow: hidden;
	}
	svg {
		display: block;
		width: ${W}px;
		height: ${H}px;
	}
</style>
</head>
<body>
${svg}
</body>
</html>
`;
}

export function writeSvg() {
	const svg = buildSvg();
	writeFileSync(svgPath, svg);
	return svg;
}

async function rasterize() {
	const svg = writeSvg();
	mkdirSync(outDir, { recursive: true });
	const workDir = join(tmpdir(), 'miguoliang-arch-split-render');
	mkdirSync(workDir, { recursive: true });

	const fontSrc = FONT_CANDIDATES.find((p) => existsSync(p));
	let fontFile = '';
	if (fontSrc?.endsWith('.ttf')) {
		fontFile = 'diagram-font.ttf';
		copyFileSync(fontSrc, join(workDir, fontFile));
	}

	for (const theme of ['light', 'dark']) {
		const htmlPath = join(workDir, `arch-split-${theme}.html`);
		const pngPath = join(workDir, `arch-split-${theme}.png`);
		const webpPath = join(outDir, `worldview-arch-split-${theme}.webp`);
		writeFileSync(htmlPath, renderHtml(svg, theme, fontFile));

		await screenshotWithChrome(
			[
				'--headless=new',
				'--no-sandbox',
				'--disable-gpu',
				'--hide-scrollbars',
				'--font-render-hinting=none',
				'--force-device-scale-factor=1',
				`--window-size=${W},${H}`,
				`--default-background-color=${THEMES[theme].bg.slice(1)}ff`,
				`--screenshot=${pngPath}`,
				`file://${htmlPath}`,
			],
			pngPath,
		);

		await sharp(pngPath)
			.resize(W, H, { fit: 'cover', position: 'top' })
			.webp({ quality: 94, smartSubsample: false, effort: 5 })
			.toFile(webpPath);

		const info = await sharp(webpPath).metadata();
		console.log(`worldview-arch-split-${theme}.webp  ${info.width}×${info.height}  ${info.size} bytes`);
	}

	rmSync(workDir, { recursive: true, force: true });
	console.log('wrote', svgPath);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	await rasterize();
}
