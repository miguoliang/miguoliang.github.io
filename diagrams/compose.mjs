/**
 * Compose the four software-worldview diagrams as warm sketchbook SVGs.
 * One diagram, one idea: generous whitespace, never pile text or let
 * a stroke cross a label.
 *
 *   node diagrams/compose.mjs
 *
 * Then rasterize with `node diagrams/render.mjs`.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	icons,
	label,
	seeder,
	sketchArrow,
	sketchBlob,
	sketchCircle,
	sketchCurve,
	sketchEllipse,
	sketchRoundRect,
	svgShell,
} from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const FILL = {
	amber: 'color-mix(in srgb, var(--d-amber) 16%, var(--bg-color))',
	forest: 'color-mix(in srgb, var(--d-forest) 18%, var(--bg-color))',
	slate: 'color-mix(in srgb, var(--d-slate) 16%, var(--bg-color))',
	ochre: 'color-mix(in srgb, var(--d-ochre) 16%, var(--bg-color))',
	paper: 'var(--bg-color)',
};

function sticky(x, y, w, h, text, { seed, rotate = 0, dashed = false, muted = false }) {
	const stroke = 'var(--d-amber)';
	const fill = dashed
		? 'color-mix(in srgb, var(--d-amber) 7%, var(--bg-color))'
		: FILL.amber;
	const ink = muted ? 'var(--text-muted)' : 'var(--text-color)';
	const cx = x + w / 2;
	const cy = y + h / 2;
	const body =
		sketchRoundRect(x, y, w, h, 7, {
			fill,
			fillStyle: 'solid',
			stroke,
			strokeWidth: dashed ? 1.1 : 1.25,
			dash: dashed ? [4.5, 3.2] : undefined,
			seed,
			roughness: 1.15,
		}) + label(cx, cy, text, { size: 12, fill: ink });
	if (!rotate) return body;
	return `<g transform="rotate(${rotate} ${cx} ${cy})">${body}</g>`;
}

function processSvg() {
	const s = seeder(7);
	const cloud =
		sketchBlob(58, 68, 50, 42, {
			stroke: 'var(--d-amber)',
			strokeWidth: 1.25,
			dash: [5.5, 4],
			fill: FILL.amber,
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.3,
			amp: 5,
			waves: 5,
			phase: 0.35,
		}) +
		icons.yarn(28, 48, 'var(--d-amber)') +
		label(60, 74, '混沌需求', {
			size: 14,
			weight: 650,
			fill: 'var(--d-amber)',
		});

	const intoEng = sketchArrow(112, 68, 132, 68, {
		bulgeY: -6,
		stroke: 'var(--d-slate)',
		seed: s(),
		head: 6.5,
	});

	const eng =
		sketchRoundRect(132, 26, 116, 84, 12, {
			fill: FILL.slate,
			fillStyle: 'solid',
			stroke: 'var(--d-slate)',
			strokeWidth: 1.4,
			seed: s(),
			roughness: 1.08,
		}) +
		label(190, 50, '软件工程', {
			size: 15,
			weight: 650,
			fill: 'var(--text-color)',
		}) +
		label(190, 72, '控制复杂度', {
			size: 12,
			fill: 'var(--d-slate)',
		}) +
		label(190, 90, '管理变化', {
			size: 12,
			fill: 'var(--d-slate)',
		});

	const intoSoft = sketchArrow(252, 68, 270, 68, {
		bulgeY: 6,
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 6.5,
	});

	const software =
		sketchRoundRect(272, 32, 76, 72, 10, {
			fill: FILL.forest,
			fillStyle: 'solid',
			stroke: 'var(--d-forest)',
			strokeWidth: 1.5,
			seed: s(),
			roughness: 0.95,
		}) +
		label(310, 60, '可演化的', {
			size: 13,
			weight: 650,
			fill: 'var(--text-color)',
		}) +
		label(310, 80, '软件', {
			size: 13,
			weight: 650,
			fill: 'var(--text-color)',
		});

	return svgShell({
		viewBox: '0 0 360 136',
		titleId: 'diagram-process-title',
		descId: 'diagram-process-desc',
		title: '把需求转化为软件的过程，就是软件工程',
		desc: '混沌需求经过软件工程（控制复杂度、管理变化），成为可演化的软件。',
		body: cloud + intoEng + eng + intoSoft + software,
	});
}

function trunkSvg() {
	const s = seeder(11);
	const chaos =
		sketchBlob(180, 88, 148, 66, {
			stroke: 'var(--d-amber)',
			strokeWidth: 1.2,
			dash: [5.5, 4],
			fill: 'color-mix(in srgb, var(--d-amber) 8%, var(--bg-color))',
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.28,
			amp: 6,
			waves: 5,
			phase: 0.28,
		}) +
		label(180, 42, '混沌需求', {
			size: 13.5,
			weight: 650,
			fill: 'var(--d-amber)',
		}) +
		sticky(26, 56, 90, 32, '客户管理', { seed: s(), rotate: -1.4 }) +
		sticky(135, 50, 90, 32, '统计报表', { seed: s(), rotate: 1.1 }) +
		sticky(244, 58, 90, 32, '外部集成', { seed: s(), rotate: -0.7 }) +
		sticky(135, 100, 90, 32, '临时插单', {
			seed: s(),
			rotate: 1.8,
			dashed: true,
			muted: true,
		});

	const intoShenti = sketchArrow(180, 158, 180, 184, {
		bulge: 12,
		stroke: 'var(--d-slate)',
		seed: s(),
		head: 7,
	});

	const shenti =
		sketchRoundRect(48, 188, 264, 50, 16, {
			fill: FILL.slate,
			fillStyle: 'solid',
			stroke: 'var(--d-slate)',
			strokeWidth: 1.35,
			seed: s(),
			roughness: 1.08,
		}) +
		label(180, 213, '审题（条件 + 目标）', {
			size: 15,
			weight: 650,
			fill: 'var(--text-color)',
		});

	const intoTree = sketchArrow(180, 242, 180, 274, {
		bulge: -12,
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 7,
	});

	const trunk =
		sketchRoundRect(116, 278, 128, 46, 10, {
			fill: FILL.forest,
			fillStyle: 'solid',
			stroke: 'var(--d-forest)',
			strokeWidth: 1.45,
			seed: s(),
			roughness: 1.0,
		}) +
		label(180, 301, '核心主干', { size: 15, weight: 650 });

	const branches =
		sketchCurve(
			[
				[180, 324],
				[180, 352],
				[180, 386],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.55, seed: s(), fill: 'none' },
		) +
		sketchCurve(
			[
				[168, 328],
				[108, 352],
				[70, 376],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.55, seed: s(), fill: 'none' },
		) +
		sketchCurve(
			[
				[192, 328],
				[252, 352],
				[290, 376],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.55, seed: s(), fill: 'none' },
		);

	function moduleBox(x, y, rotate) {
		const w = 92;
		const h = 64;
		const cx = x + w / 2;
		const cy = y + h / 2;
		const inner =
			sketchRoundRect(x, y, w, h, 9, {
				fill: FILL.paper,
				stroke: 'var(--d-forest)',
				strokeWidth: 1.15,
				dash: [4.2, 3],
				seed: s(),
			}) +
			label(cx, y + 24, '模块', { size: 14 }) +
			label(cx, y + 44, '边界', { size: 12, fill: 'var(--text-muted)' });
		return `<g transform="rotate(${rotate} ${cx} ${cy})">${inner}</g>`;
	}

	const modules =
		moduleBox(24, 372, -1.0) +
		moduleBox(134, 384, 0.5) +
		moduleBox(244, 372, 1.0);

	return svgShell({
		viewBox: '0 0 360 456',
		titleId: 'diagram-shenti-title',
		descId: 'diagram-shenti-desc',
		title: '审题立主干',
		desc: '混沌需求经过审题（条件与目标），抽出核心主干，再分出模块与边界。',
		body: chaos + intoShenti + shenti + intoTree + trunk + branches + modules,
	});
}

function entropySvg() {
	const s = seeder(41);
	const cx = 200;
	const cy = 248;

	const heading =
		label(cx, 26, '变化层', {
			size: 14,
			weight: 650,
			fill: 'var(--d-amber)',
		}) +
		label(cx, 48, '对变化开放', {
			size: 12.5,
			fill: 'var(--d-amber)',
		});

	const outer = sketchEllipse(cx, cy, 344, 344, {
		stroke: 'var(--d-amber)',
		strokeWidth: 1.25,
		dash: [6, 4.2],
		fill: 'color-mix(in srgb, var(--d-amber) 7%, var(--bg-color))',
		fillStyle: 'solid',
		seed: s(),
		roughness: 1.22,
	});

	const contract =
		sketchEllipse(cx, cy, 236, 236, {
			stroke: 'var(--d-slate)',
			strokeWidth: 1.45,
			fill: FILL.slate,
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.1,
		}) +
		icons.shield(cx, 148, 'var(--d-slate)') +
		label(cx, 170, '契约 · 接口', {
			size: 13,
			weight: 650,
			fill: 'var(--d-slate)',
		});

	const core =
		sketchEllipse(cx, cy + 10, 132, 132, {
			fill: FILL.forest,
			fillStyle: 'solid',
			stroke: 'var(--d-forest)',
			strokeWidth: 1.45,
			seed: s(),
			roughness: 0.95,
			disableMultiStroke: true,
		}) +
		label(cx, 250, '稳定核心', { size: 16, weight: 650 }) +
		label(cx, 274, '对确定封闭', {
			size: 13,
			fill: 'var(--text-secondary)',
		});

	const bounce =
		sketchArrow(44, 300, 36, 196, {
			bulge: -16,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6.5,
		}) +
		sketchArrow(356, 300, 364, 196, {
			bulge: 16,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6.5,
		}) +
		sketchArrow(300, 392, 354, 372, {
			bulge: 12,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6.5,
		});

	return svgShell({
		viewBox: '0 0 400 460',
		titleId: 'diagram-entropy-title',
		descId: 'diagram-entropy-desc',
		title: '对确定封闭，对变化开放',
		desc: '稳定核心对确定封闭，外层变化层对变化开放，中间以契约和接口收口。',
		body: heading + outer + contract + core + bounce,
	});
}

function stepCard({ x, y, w, h, n, title, sub, stroke, fill, seed, rotate = 0 }) {
	const s = seeder(seed);
	const cx = x + w / 2;
	const inner =
		sketchRoundRect(x, y, w, h, 14, {
			fill,
			fillStyle: 'solid',
			stroke,
			strokeWidth: 1.35,
			seed: s(),
			roughness: 1.12,
		}) +
		sketchCircle(x + 32, y + h / 2, 28, {
			fill: FILL.paper,
			stroke,
			strokeWidth: 1.15,
			seed: s(),
		}) +
		label(x + 32, y + h / 2, String(n), {
			size: 14,
			weight: 650,
			fill: stroke,
		}) +
		label(x + 56, y + 28, title, {
			size: 16,
			weight: 650,
			anchor: 'start',
		}) +
		label(x + 56, y + 52, sub, {
			size: 12.5,
			fill: 'var(--text-secondary)',
			anchor: 'start',
		});
	if (!rotate) return inner;
	return `<g transform="rotate(${rotate} ${cx} ${y + h / 2})">${inner}</g>`;
}

function stepsSvg() {
	const one = stepCard({
		x: 24,
		y: 20,
		w: 292,
		h: 78,
		n: 1,
		title: '先组织',
		sub: '立住最小系统',
		stroke: 'var(--d-forest)',
		fill: FILL.forest,
		seed: 101,
		rotate: -0.45,
	});

	const two = stepCard({
		x: 44,
		y: 158,
		w: 292,
		h: 78,
		n: 2,
		title: '再容错',
		sub: '异步 · 重试 · 补偿 · 降级',
		stroke: 'var(--d-slate)',
		fill: FILL.slate,
		seed: 201,
		rotate: 0.5,
	});

	const three = stepCard({
		x: 24,
		y: 296,
		w: 292,
		h: 78,
		n: 3,
		title: '再交付',
		sub: '验证 · 灰度 · 可回滚',
		stroke: 'var(--d-ochre)',
		fill: FILL.ochre,
		seed: 301,
		rotate: -0.35,
	});

	const arrows =
		sketchArrow(292, 100, 318, 154, {
			bulge: 18,
			stroke: 'var(--d-slate)',
			seed: 401,
			head: 7,
		}) +
		label(168, 128, '不能颠倒', {
			size: 12,
			fill: 'var(--d-slate)',
		}) +
		sketchArrow(318, 238, 292, 292, {
			bulge: 16,
			stroke: 'var(--d-ochre)',
			seed: 411,
			head: 7,
		});

	return svgShell({
		viewBox: '0 0 360 396',
		titleId: 'diagram-steps-title',
		descId: 'diagram-steps-desc',
		title: '先组织，再容错，再交付',
		desc: '落地三步：先组织立住最小系统，再容错做异步、重试、补偿、降级，再交付做验证、灰度、可回滚。顺序不能颠倒。',
		body: one + arrows + two + three,
	});
}

export const DIAGRAMS = [
	{ src: 'process.svg', slug: 'worldview-process', width: 360, height: 136, build: processSvg },
	{ src: 'trunk.svg', slug: 'worldview-trunk', width: 360, height: 456, build: trunkSvg },
	{ src: 'entropy.svg', slug: 'worldview-entropy', width: 400, height: 460, build: entropySvg },
	{ src: 'steps.svg', slug: 'worldview-steps', width: 360, height: 396, build: stepsSvg },
];

export function writeSvgs() {
	for (const diagram of DIAGRAMS) {
		writeFileSync(join(here, diagram.src), diagram.build());
	}
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	writeSvgs();
	console.log('wrote process.svg, trunk.svg, entropy.svg, steps.svg');
}
