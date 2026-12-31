/**
 * Whiteboard decision diagram: 模块要拆成独立服务吗？
 *
 * Matches the 1600×900 light/dark mind maps in Section 3
 * (white/near-black board, yellow highlighter, hand-drawn boxes).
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
import {
	label,
	sketchCurve,
	sketchRoundRect,
} from './sketch.mjs';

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
		blue: '#c5dcf9',
		inkOnHl: '#1f1e1b',
	},
	dark: {
		bg: '#181818',
		stroke: '#eaeae8',
		text: '#eaeae8',
		muted: '#b5b3ac',
		yellow: '#feefb2',
		blue: '#c5dcf9',
		inkOnHl: '#1f1e1b',
	},
};

function box({ x, y, w, h, lines, seed, highlight, size = 28, weight = 650 }) {
	const stroke = 'var(--stroke)';
	const cx = x + w / 2;
	const lineGap = size + 8;
	const textBlock = (lines.length - 1) * lineGap;
	const textY0 = y + h / 2 - textBlock / 2;
	const radius = Math.min(16, h / 2.6);
	const ink = highlight ? 'var(--ink-on-hl)' : 'var(--text-color)';

	let svg = '';
	if (highlight) {
		svg += sketchRoundRect(x + 7, y + 6, w - 14, h - 12, radius - 1, {
			fill: highlight,
			stroke: 'none',
			strokeWidth: 0.5,
			seed: seed + 40,
			roughness: 1.7,
			bowing: 1.1,
			disableMultiStroke: true,
		});
	}
	svg += sketchRoundRect(x, y, w, h, radius, {
		fill: 'none',
		stroke,
		strokeWidth: 2.6,
		seed,
		roughness: 1.15,
		bowing: 0.7,
		disableMultiStroke: true,
	});
	svg += lines
		.map((line, i) =>
			label(cx, textY0 + i * lineGap, line, {
				size,
				weight,
				fill: ink,
			}),
		)
		.join('');
	return { svg, x, y, w, h };
}

function fan(parent, children, seed) {
	const x1 = parent.x + parent.w / 2;
	const y1 = parent.y + parent.h - 1;
	const minY = Math.min(...children.map((c) => c.y));
	const stemY = y1 + Math.max(28, (minY - y1) * 0.32);
	const stroke = 'var(--stroke)';
	let svg = sketchCurve(
		[
			[x1, y1],
			[x1, stemY],
		],
		{
			stroke,
			strokeWidth: 2.4,
			seed,
			fill: 'none',
			roughness: 0.9,
			disableMultiStroke: true,
		},
	);
	for (const [i, child] of children.entries()) {
		const x2 = child.x + child.w / 2;
		const y2 = child.y + 1;
		const midY = (stemY + y2) / 2;
		svg += sketchCurve(
			[
				[x1, stemY],
				[(x1 + x2) / 2, midY],
				[x2, y2],
			],
			{
				stroke,
				strokeWidth: 2.4,
				seed: seed + i + 1,
				fill: 'none',
				roughness: 0.95,
				disableMultiStroke: true,
			},
		);
	}
	return svg;
}

function buildSvg() {
	const q = box({
		x: 500,
		y: 56,
		w: 600,
		h: 96,
		lines: ['模块要拆成独立服务吗？'],
		seed: 11,
		highlight: 'var(--hl-yellow)',
		size: 36,
	});

	const no = box({
		x: 198,
		y: 218,
		w: 330,
		h: 96,
		lines: ['默认不拆', '拿不准先不拆'],
		seed: 21,
		size: 28,
	});

	const yes = box({
		x: 930,
		y: 218,
		w: 420,
		h: 96,
		lines: ['满足触发条件才拆'],
		seed: 31,
		size: 32,
	});

	const costs = [
		box({ x: 36, y: 400, w: 150, h: 68, lines: ['认知负担'], seed: 41, size: 24 }),
		box({ x: 198, y: 400, w: 150, h: 68, lines: ['研发流程'], seed: 42, size: 24 }),
		box({ x: 360, y: 400, w: 150, h: 68, lines: ['发布流程'], seed: 43, size: 24 }),
		box({ x: 522, y: 400, w: 168, h: 68, lines: ['数据一致性'], seed: 44, size: 24 }),
	];

	const t1 = box({
		x: 715,
		y: 390,
		w: 270,
		h: 86,
		lines: ['运行与资源隔离'],
		seed: 51,
		size: 26,
	});
	const t2 = box({
		x: 1070,
		y: 390,
		w: 240,
		h: 86,
		lines: ['跨系统复用', '与行为收口'],
		seed: 52,
		size: 24,
	});
	const t3 = box({
		x: 1345,
		y: 390,
		w: 230,
		h: 86,
		lines: ['高内聚且', '自身规模足够大'],
		seed: 53,
		size: 24,
	});

	const l1a = box({
		x: 680,
		y: 640,
		w: 150,
		h: 68,
		lines: ['常驻服务'],
		seed: 61,
		highlight: 'var(--hl-blue)',
		size: 24,
	});
	const l1b = box({
		x: 850,
		y: 640,
		w: 170,
		h: 68,
		lines: ['Lambda 函数'],
		seed: 62,
		highlight: 'var(--hl-blue)',
		size: 24,
	});
	const l2 = box({
		x: 1080,
		y: 640,
		w: 220,
		h: 68,
		lines: ['独立收口服务'],
		seed: 63,
		highlight: 'var(--hl-blue)',
		size: 24,
	});
	const l3 = box({
		x: 1365,
		y: 640,
		w: 190,
		h: 68,
		lines: ['独立服务'],
		seed: 64,
		highlight: 'var(--hl-blue)',
		size: 24,
	});

	const body =
		fan(q, [no, yes], 101) +
		fan(no, costs, 111) +
		fan(yes, [t1, t2, t3], 121) +
		fan(t1, [l1a, l1b], 131) +
		fan(t2, [l2], 141) +
		fan(t3, [l3], 151) +
		q.svg +
		no.svg +
		yes.svg +
		costs.map((c) => c.svg).join('') +
		t1.svg +
		t2.svg +
		t3.svg +
		l1a.svg +
		l1b.svg +
		l2.svg +
		l3.svg;

	return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="diagram-arch-split-title diagram-arch-split-desc" xmlns="http://www.w3.org/2000/svg">
<title id="diagram-arch-split-title">模块要拆成独立服务吗？</title>
<desc id="diagram-arch-split-desc">默认不拆，拿不准先不拆，并承担认知负担、研发流程、发布流程和数据一致性四笔硬成本；满足触发条件才拆，分别落成常驻服务、Lambda 函数或独立收口服务。</desc>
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
		--hl-blue: #c5dcf9;
		--ink-on-hl: #1f1e1b;
	}
	html[data-theme='dark'] {
		--bg-color: #181818;
		--text-color: #eaeae8;
		--text-muted: #b5b3ac;
		--stroke: #eaeae8;
		--hl-yellow: #feefb2;
		--hl-blue: #c5dcf9;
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
		--hl-blue: ${colors.blue};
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
