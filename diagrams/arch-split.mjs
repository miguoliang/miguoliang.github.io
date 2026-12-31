/**
 * Whiteboard mind map: 服务拆分.
 *
 * Same horizontal 脑图 language as the Section 3 需求 / 限制 figures.
 * One idea only: three considerations, and the form each one lands on.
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
	strokeWidth: 2.4,
	fill: 'none',
	roughness: 0.92,
	disableMultiStroke: true,
};

function box({ x, y, w, h, text, seed, highlight, size = 28, weight = 650 }) {
	const cx = x + w / 2;
	const cy = y + h / 2;
	const radius = Math.min(22, h / 2.15);
	const ink = highlight ? 'var(--ink-on-hl)' : 'var(--text-color)';

	let svg = '';
	if (highlight) {
		svg += sketchRoundRect(x + 8, y + 7, w - 16, h - 14, radius - 2, {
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
		stroke: 'var(--stroke)',
		strokeWidth: 2.6,
		seed,
		roughness: 1.12,
		bowing: 0.7,
		disableMultiStroke: true,
	});
	svg += label(cx, cy, text, { size, weight, fill: ink });
	return { svg, x, y, w, h };
}

function rightOf(node) {
	return { x: node.x + node.w, y: node.y + node.h / 2 };
}

function leftOf(node) {
	return { x: node.x, y: node.y + node.h / 2 };
}

/** Control points that fan like the 需求 / 限制 脑图, without sibling curves crossing. */
function fanPoints(x1, y1, x2, y2) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	if (Math.abs(dy) < 28) {
		const bow = dy === 0 ? 6 : Math.sign(dy) * 6;
		return [
			[x1, y1],
			[x1 + dx * 0.45, y1 + bow],
			[x2 - dx * 0.25, y2],
			[x2, y2],
		];
	}
	return [
		[x1, y1],
		[x1 + Math.min(40, dx * 0.16), y1 + dy * 0.55],
		[x2 - Math.min(72, dx * 0.3), y2],
		[x2, y2],
	];
}

/** Organic cubic from parent’s right to child’s left — the 需求 / 限制 脑图 curve. */
function mindLink(parent, child, seed, { fromY } = {}) {
	const a = rightOf(parent);
	const b = leftOf(child);
	const y1 = fromY ?? a.y;
	return sketchCurve(fanPoints(a.x, y1, b.x, b.y), { ...STROKE, seed });
}

/**
 * Short stub out of the parent, then a brace of curves into several children.
 * Matches 业务逻辑 → 对象与关系 / 流程与约束 and 技术指标 → 容量 / 鲁棒性 / 延迟.
 */
function mindBrace(parent, children, seed) {
	const a = rightOf(parent);
	const minX = Math.min(...children.map((c) => c.x));
	const jx = a.x + Math.min(28, Math.max(18, (minX - a.x) * 0.14));
	let svg = sketchCurve(
		[
			[a.x, a.y],
			[jx, a.y],
		],
		{ ...STROKE, seed },
	);
	for (const [i, child] of children.entries()) {
		const b = leftOf(child);
		svg += sketchCurve(fanPoints(jx, a.y, b.x, b.y), {
			...STROKE,
			seed: seed + i + 1,
		});
	}
	return svg;
}

function buildSvg() {
	const q = box({
		x: 56,
		y: 394,
		w: 228,
		h: 112,
		text: '服务拆分',
		seed: 11,
		highlight: 'var(--hl-yellow)',
		size: 36,
	});

	const t1 = box({
		x: 390,
		y: 176,
		w: 210,
		h: 86,
		text: '资源隔离',
		seed: 51,
		size: 28,
	});
	const t2 = box({
		x: 390,
		y: 406,
		w: 236,
		h: 86,
		text: '跨系统共用',
		seed: 52,
		size: 28,
	});
	const t3 = box({
		x: 390,
		y: 656,
		w: 268,
		h: 86,
		text: '高内聚规模大',
		seed: 53,
		size: 28,
	});

	const d1a = box({
		x: 760,
		y: 78,
		w: 200,
		h: 78,
		text: '常驻瓶颈',
		seed: 61,
		size: 26,
	});
	const d1b = box({
		x: 760,
		y: 282,
		w: 200,
		h: 78,
		text: '突发任务',
		seed: 62,
		size: 26,
	});
	const d2 = box({
		x: 760,
		y: 410,
		w: 200,
		h: 78,
		text: '行为收口',
		seed: 63,
		size: 26,
	});

	const l1a = box({
		x: 1130,
		y: 78,
		w: 200,
		h: 78,
		text: '独立服务',
		seed: 71,
		size: 26,
	});
	const l1b = box({
		x: 1130,
		y: 282,
		w: 230,
		h: 78,
		text: 'Lambda 函数',
		seed: 72,
		size: 26,
	});
	const l2 = box({
		x: 1130,
		y: 410,
		w: 200,
		h: 78,
		text: '独立服务',
		seed: 73,
		size: 26,
	});
	const l3 = box({
		x: 760,
		y: 660,
		w: 200,
		h: 78,
		text: '独立服务',
		seed: 74,
		size: 26,
	});

	const rootY = q.y + q.h / 2;
	const body =
		mindLink(q, t1, 101, { fromY: rootY - 10 }) +
		mindLink(q, t2, 102, { fromY: rootY }) +
		mindLink(q, t3, 103, { fromY: rootY + 10 }) +
		mindBrace(t1, [d1a, d1b], 121) +
		mindLink(d1a, l1a, 131) +
		mindLink(d1b, l1b, 141) +
		mindLink(t2, d2, 151) +
		mindLink(d2, l2, 161) +
		mindLink(t3, l3, 171) +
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
