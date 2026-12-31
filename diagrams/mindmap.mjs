/**
 * Shared whiteboard mind-map renderer.
 *
 * Tree data lives in diagrams/mindmaps/*.mm (FreeMind XML: TEXT + POSITION,
 * no coordinates or styles). This script lays every map out the same way
 * and draws it in the 需求 / 限制 hand: centered yellow root, pill boxes,
 * bilateral C-curves whose spine sits in the gap, `{` braces for 2+ children.
 *
 *   npm run render:mindmaps
 *   node diagrams/mindmap.mjs
 *
 * Writes diagrams/mindmaps/<name>.svg and
 * public/images/diagrams/<slug>-{light,dark}.webp.
 */
import { spawn } from 'node:child_process';
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { label, sketchLine, sketchPath, sketchRoundRect } from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, '..');
const mapsDir = join(here, 'mindmaps');
const outDir = join(rootDir, 'public/images/diagrams');

const FONT_CANDIDATES = [
	'/tmp/fonts/LXGWWenKai-Regular.ttf',
	'/usr/share/fonts/truetype/wqy/wqy-microhei.ttc',
];

const W = 1600;
const H = 900;

const MAPS = [
	{ mm: 'req.mm', slug: 'worldview-arch-cut', webp: false },
	{ mm: 'constraints.mm', slug: 'worldview-arch-constraints', webp: false },
	{ mm: 'split.mm', slug: 'worldview-arch-split', webp: true },
];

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
	strokeWidth: 2.55,
	fill: 'none',
	roughness: 1.05,
	bowing: 0.7,
	disableMultiStroke: true,
};

const ROOT_FONT = 40;
const NODE_FONT = 34;
const ROOT_H = 132;
const NODE_H = 100;
const ROOT_PAD_X = 72;
const NODE_PAD_X = 52;
const ROOT_MIN_W = 220;
const NODE_MIN_W = 196;
const RADIUS = 24;
const SIB_GAP = 36;
const X_GAP_PREF = 96;
const X_GAP_MIN = 48;
const MARGIN_X = 20;
const MARGIN_Y = 48;
/** Original 需求 L1 box centers sit on these rails (~200px from canvas mid). */
const L1_RAIL_UP = 250;
const L1_RAIL_DOWN = 650;
const BRACE_STUB = 14;
const FLAT_DY = 22;

function decodeEntities(value) {
	return value
		.replaceAll('&amp;', '&')
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&apos;', "'");
}

function parseAttrs(raw) {
	const text = decodeEntities(/TEXT="([^"]*)"/.exec(raw)?.[1] ?? '');
	const pos = /POSITION="([^"]*)"/.exec(raw)?.[1] ?? '';
	const side = pos === 'left' || pos === 'right' ? pos : null;
	return { text, side };
}

function parseNodes(xml) {
	const nodes = [];
	const open = /<node\b([^>]*?)(\/>|>)/gi;
	let match;
	let cursor = 0;
	while ((match = open.exec(xml))) {
		if (match.index < cursor) continue;
		const { text, side } = parseAttrs(match[1]);
		if (match[2] === '/>') {
			nodes.push({ text, side, children: [] });
			cursor = match.index + match[0].length;
			continue;
		}
		const innerStart = match.index + match[0].length;
		const finder = /<node\b[^>]*?(\/>|>)|<\/node>/gi;
		finder.lastIndex = innerStart;
		let depth = 1;
		let end = -1;
		let found;
		while ((found = finder.exec(xml))) {
			if (found[0].startsWith('</')) {
				depth -= 1;
				if (depth === 0) {
					end = found.index;
					break;
				}
			} else if (found[1] !== '/>') {
				depth += 1;
			}
		}
		if (end < 0) throw new Error(`unclosed <node TEXT="${text}">`);
		nodes.push({ text, side, children: parseNodes(xml.slice(innerStart, end)) });
		cursor = end + '</node>'.length;
		open.lastIndex = cursor;
	}
	return nodes;
}

export function parseMm(xml) {
	const stripped = xml.replace(/<\?xml[^?]*\?>/, '').replace(/<!--[\s\S]*?-->/g, '');
	const map = /<map\b[^>]*>([\s\S]*)<\/map>/i.exec(stripped);
	if (!map) throw new Error('FreeMind file is missing a <map> root');
	const nodes = parseNodes(map[1]);
	if (nodes.length !== 1) {
		throw new Error('FreeMind map must contain exactly one root <node>');
	}
	return nodes[0];
}

function textWidth(text, size) {
	let width = 0;
	for (const ch of text) {
		if (/[\u4e00-\u9fff]/.test(ch)) width += size * 1.02;
		else if (ch === ' ' || ch === '·' || ch === '・' || ch === '•') width += size * 0.4;
		else width += size * 0.58;
	}
	return width;
}

function even(n) {
	const r = Math.ceil(n);
	return r % 2 === 0 ? r : r + 1;
}

function measure(node, isRoot) {
	node.size = isRoot ? ROOT_FONT : NODE_FONT;
	node.weight = 700;
	const pad = isRoot ? ROOT_PAD_X : NODE_PAD_X;
	const minW = isRoot ? ROOT_MIN_W : NODE_MIN_W;
	node.w = even(Math.max(minW, textWidth(node.text, node.size) + pad));
	node.h = isRoot ? ROOT_H : NODE_H;
	for (const child of node.children) measure(child, false);
	if (node.children.length === 0) {
		node.subH = node.h;
		return;
	}
	const kidsH =
		node.children.reduce((sum, child) => sum + child.subH, 0) +
		SIB_GAP * (node.children.length - 1);
	node.subH = Math.max(node.h, kidsH);
}

function inheritSide(node, side) {
	if (side) node.side = side;
	for (const child of node.children) inheritSide(child, node.side);
}

function sideMetrics(nodes) {
	let maxPath = 0;
	let maxDepth = 0;
	function walk(node, depth, pathW) {
		const next = pathW + node.w;
		maxPath = Math.max(maxPath, next);
		maxDepth = Math.max(maxDepth, depth);
		for (const child of node.children) walk(child, depth + 1, next);
	}
	for (const node of nodes) walk(node, 1, 0);
	return { maxPath, maxDepth };
}

function spanWidth(metrics, gap) {
	if (metrics.maxDepth === 0) return 0;
	return metrics.maxPath + metrics.maxDepth * gap;
}

function placeSubtree(node, cx, cy, side, xGap) {
	node.x = Math.round(cx - node.w / 2);
	node.y = Math.round(cy - node.h / 2);
	node.side = side;
	if (node.children.length === 0) return;
	const dir = side === 'left' ? -1 : 1;
	const kidsH =
		node.children.reduce((sum, child) => sum + child.subH, 0) +
		SIB_GAP * (node.children.length - 1);
	let y = cy - kidsH / 2;
	for (const child of node.children) {
		const childCy = y + child.subH / 2;
		const childCx = cx + dir * (node.w / 2 + xGap + child.w / 2);
		placeSubtree(child, childCx, childCy, side, xGap);
		y += child.subH + SIB_GAP;
	}
}

function clampRail(cy, subH) {
	const half = subH / 2;
	const min = MARGIN_Y + half;
	const max = H - MARGIN_Y - half;
	return Math.round(Math.min(max, Math.max(min, cy)));
}

function placeOnRail(nodes, rail, cxOf, side, xGap) {
	const totalH =
		nodes.reduce((sum, node) => sum + node.subH, 0) + SIB_GAP * (nodes.length - 1);
	const mid = clampRail(rail, totalH);
	let y = mid - totalH / 2;
	for (const node of nodes) {
		placeSubtree(node, cxOf(node), y + node.subH / 2, side, xGap);
		y += node.subH + SIB_GAP;
	}
}

function placeL1(nodes, side, root, xGap) {
	if (nodes.length === 0) return;
	const dir = side === 'left' ? -1 : 1;
	const cxOf = (node) => root.x + root.w / 2 + dir * (root.w / 2 + xGap + node.w / 2);

	if (nodes.length === 1) {
		placeOnRail(nodes, L1_RAIL_UP, cxOf, side, xGap);
		return;
	}
	const nUpper = Math.ceil(nodes.length / 2);
	placeOnRail(nodes.slice(0, nUpper), L1_RAIL_UP, cxOf, side, xGap);
	placeOnRail(nodes.slice(nUpper), L1_RAIL_DOWN, cxOf, side, xGap);
}

function splitL1(root) {
	const left = [];
	const right = [];
	for (const child of root.children) {
		if (child.side !== 'left' && child.side !== 'right') {
			throw new Error(
				`first-level node "${child.text}" needs POSITION="left" or POSITION="right"`,
			);
		}
		(child.side === 'left' ? left : right).push(child);
	}
	return { left, right };
}

function equalizeSiblings(node) {
	if (node.children.length >= 2) {
		const maxW = Math.max(...node.children.map((child) => child.w));
		for (const child of node.children) child.w = maxW;
	}
	for (const child of node.children) equalizeSiblings(child);
}

export function layout(tree) {
	measure(tree, true);
	equalizeSiblings(tree);
	const { left, right } = splitL1(tree);
	inheritSide(tree, null);

	const l = sideMetrics(left);
	const r = sideMetrics(right);
	const remain = W - 2 * MARGIN_X - tree.w - l.maxPath - r.maxPath;
	const depths = l.maxDepth + r.maxDepth;
	const gap = depths > 0
		? Math.max(X_GAP_MIN, Math.min(X_GAP_PREF, remain / depths))
		: X_GAP_PREF;

	const leftSpan = spanWidth(l, gap);
	const rightSpan = spanWidth(r, gap);
	const extra = W - leftSpan - tree.w - rightSpan;
	tree.x = Math.round(extra / 2 + leftSpan);
	tree.y = Math.round((H - tree.h) / 2);

	placeL1(left, 'left', tree, gap);
	placeL1(right, 'right', tree, gap);
	return tree;
}

function box({ x, y, w, h, text, seed, highlight, size, weight }) {
	const cx = x + w / 2;
	const cy = y + h / 2;
	const ink = highlight ? 'var(--ink-on-hl)' : 'var(--text-color)';
	let svg = '';
	if (highlight) {
		svg += sketchRoundRect(x + 16, y + 20, w - 32, h - 40, 8, {
			fill: highlight,
			stroke: 'none',
			strokeWidth: 0.5,
			seed: seed + 40,
			roughness: 1.85,
			bowing: 1.25,
			disableMultiStroke: true,
		});
	}
	svg += sketchRoundRect(x, y, w, h, RADIUS, {
		fill: 'none',
		stroke: 'var(--stroke)',
		strokeWidth: 2.55,
		seed,
		roughness: 1.05,
		bowing: 0.65,
		disableMultiStroke: true,
	});
	svg += label(cx, cy, text, { size, weight, fill: ink });
	return svg;
}

function edge(node, dir) {
	return {
		x: dir === 1 ? node.x + node.w : node.x,
		y: node.y + node.h / 2,
	};
}

function rootAnchor(root, child) {
	const left = child.x + child.w / 2 < root.x + root.w / 2;
	const up = child.y + child.h / 2 < root.y + root.h / 2;
	const inset = 14;
	return {
		x: left ? root.x + inset : root.x + root.w - inset,
		y: up ? root.y : root.y + root.h,
		left,
		up,
	};
}

/**
 * 需求-style root arms: leave the top-left / bottom-left / top-right /
 * bottom-right of the chunky yellow root, then a short C to the L1 side.
 */
function rootArm(root, child, seed) {
	const a = rootAnchor(root, child);
	const b = {
		x: a.left ? child.x + child.w : child.x,
		y: child.y + child.h / 2,
	};
	return organicCubic(a.x, a.y, b.x, b.y, seed);
}

/**
 * Demand / constraints cubic: spine in the gap, leave and arrive horizontally.
 * Control points are (x1+s, y1) and (x1+s, y2).
 */
function organicCubic(x1, y1, x2, y2, seed) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	if (Math.abs(dy) < FLAT_DY) {
		return sketchLine(x1, y1, x2, y2, { ...STROKE, seed, roughness: 1.15 });
	}
	const dir = Math.sign(dx) || 1;
	const room = Math.max(16, Math.abs(dx) - 8);
	const spine = dir * Math.min(room, Math.max(56, Math.abs(dy) * 0.28));
	const c1x = x1 + spine;
	const c2x = x1 + spine;
	return sketchPath(
		`M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)} ${c2x.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
		{ ...STROKE, seed },
	);
}

function connectPair(parent, child, dir, seed) {
	const a = edge(parent, dir);
	const b = edge(child, -dir);
	return organicCubic(a.x, a.y, b.x, b.y, seed);
}

function brace(parent, children, dir, seed) {
	const a = edge(parent, dir);
	const jx = a.x + dir * BRACE_STUB;
	let svg = sketchLine(a.x, a.y, jx, a.y, { ...STROKE, seed, roughness: 1.1 });
	for (const [i, child] of children.entries()) {
		const b = edge(child, -dir);
		svg += organicCubic(jx, a.y, b.x, b.y, seed + i + 1);
	}
	return svg;
}

function connect(parent, seed) {
	if (parent.children.length === 0) return '';
	const dir = parent.side === 'left' || parent.x + parent.w / 2 < W / 2 ? -1 : 1;
	if (parent.children.length === 1) {
		return connectPair(parent, parent.children[0], dir, seed);
	}
	return brace(parent, parent.children, dir, seed);
}

function walk(node, visit) {
	visit(node);
	for (const child of node.children) walk(child, visit);
}

export function buildSvg(tree, { title, desc, id }) {
	layout(tree);
	walk(tree, (node) => {
		if (node.x < 0 || node.y < 0 || node.x + node.w > W || node.y + node.h > H) {
			throw new Error(
				`node "${node.text}" at (${node.x},${node.y} ${node.w}×${node.h}) is outside ${W}×${H}`,
			);
		}
	});
	const nodes = [];
	walk(tree, (node) => nodes.push(node));

	let seed = 11;
	const seedOf = new Map();
	for (const node of nodes) {
		seedOf.set(node, seed);
		seed += 40;
	}

	let links = '';
	for (const [i, child] of tree.children.entries()) {
		links += rootArm(tree, child, 101 + i);
	}
	let linkSeed = 121;
	walk(tree, (node) => {
		if (node === tree) return;
		links += connect(node, linkSeed);
		linkSeed += 10;
	});

	let boxes = '';
	for (const node of nodes) {
		boxes += box({
			x: node.x,
			y: node.y,
			w: node.w,
			h: node.h,
			text: node.text,
			seed: seedOf.get(node),
			highlight: node === tree ? 'var(--hl-yellow)' : undefined,
			size: node.size,
			weight: node.weight,
		});
	}

	const svgId = id.replace(/[^a-z0-9-]/gi, '-');
	return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${svgId}-title ${svgId}-desc" xmlns="http://www.w3.org/2000/svg">
<title id="${svgId}-title">${title}</title>
<desc id="${svgId}-desc">${desc}</desc>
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
${links}${boxes}
</svg>
`;
}

function chromeBin() {
	if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
	for (const candidate of [
		'/opt/google/chrome/chrome',
		'/usr/bin/google-chrome',
		'/usr/bin/chromium',
		'/usr/bin/chromium-browser',
	]) {
		if (existsSync(candidate)) return candidate;
	}
	return 'google-chrome';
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

function descFromTree(tree) {
	const bits = [];
	walk(tree, (node) => {
		if (node !== tree) bits.push(node.text);
	});
	return `${tree.text}脑图：${bits.join('、')}。`;
}

function cloneTree(node) {
	return {
		text: node.text,
		side: node.side,
		children: node.children.map(cloneTree),
	};
}

async function rasterizeMap({ mm, slug, webp = true }, workDir, fontFile) {
	const mmPath = join(mapsDir, mm);
	const xml = readFileSync(mmPath, 'utf8');
	const tree = parseMm(xml);
	const svg = buildSvg(cloneTree(tree), {
		title: tree.text,
		desc: descFromTree(tree),
		id: slug,
	});
	const svgPath = join(mapsDir, `${basename(mm, '.mm')}.svg`);
	writeFileSync(svgPath, svg);
	if (webp === false) {
		console.log('svg only (keeping original webp)', svgPath);
		return;
	}

	for (const theme of ['light', 'dark']) {
		const htmlPath = join(workDir, `${slug}-${theme}.html`);
		const pngPath = join(workDir, `${slug}-${theme}.png`);
		const webpPath = join(outDir, `${slug}-${theme}.webp`);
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
		console.log(`${slug}-${theme}.webp  ${info.width}×${info.height}  ${info.size} bytes`);
	}
	console.log('wrote', svgPath);
}

async function rasterize(selected) {
	mkdirSync(outDir, { recursive: true });
	const workDir = join(tmpdir(), 'miguoliang-mindmap-render');
	mkdirSync(workDir, { recursive: true });

	const fontSrc = FONT_CANDIDATES.find((p) => existsSync(p));
	let fontFile = '';
	if (fontSrc?.endsWith('.ttf')) {
		fontFile = 'diagram-font.ttf';
		copyFileSync(fontSrc, join(workDir, fontFile));
	}

	try {
		for (const spec of selected) {
			await rasterizeMap(spec, workDir, fontFile);
		}
	} finally {
		rmSync(workDir, { recursive: true, force: true });
	}
}

function resolveSelection(argv) {
	if (argv.length === 0) return MAPS;
	return argv.map((arg) => {
		const name = basename(arg);
		const known = MAPS.find((m) => m.mm === name || m.slug === arg || basename(m.mm, '.mm') === name);
		if (known) return known;
		if (!name.endsWith('.mm')) {
			throw new Error(`unknown mind map "${arg}"`);
		}
		return { mm: name, slug: `worldview-arch-${basename(name, '.mm')}` };
	});
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	if (!existsSync(mapsDir) || readdirSync(mapsDir).filter((f) => f.endsWith('.mm')).length === 0) {
		throw new Error(`no .mm files in ${mapsDir}`);
	}
	await rasterize(resolveSelection(process.argv.slice(2)));
}
