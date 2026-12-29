/**
 * Compose the three software-worldview diagrams as warm sketchbook SVGs.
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
	sketchPath,
	sketchRoundRect,
	svgShell,
} from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const FILL = {
	amber: 'color-mix(in srgb, var(--d-amber) 18%, var(--bg-color))',
	forest: 'color-mix(in srgb, var(--d-forest) 18%, var(--bg-color))',
	slate: 'color-mix(in srgb, var(--d-slate) 16%, var(--bg-color))',
	ochre: 'color-mix(in srgb, var(--d-ochre) 18%, var(--bg-color))',
	paper: 'var(--bg-color)',
};

function hatchBox(x, y, w, h, r, { stroke, seed, angle = -38, fill = FILL.paper }) {
	return (
		sketchRoundRect(x, y, w, h, r, {
			fill,
			fillStyle: 'solid',
			stroke: 'none',
			seed,
			roughness: 0.8,
			disableMultiStroke: true,
		}) +
		sketchRoundRect(x, y, w, h, r, {
			fill: stroke,
			fillStyle: 'hachure',
			hachureGap: 7.4,
			hachureAngle: angle,
			fillWeight: 0.42,
			stroke,
			strokeWidth: 1.4,
			seed: seed + 1,
			roughness: 1.12,
		})
	);
}

function sticky(x, y, w, h, text, { seed, rotate = 0, dashed = false, muted = false }) {
	const stroke = dashed ? 'var(--d-amber)' : 'var(--d-amber)';
	const fill = dashed
		? 'color-mix(in srgb, var(--d-amber) 8%, var(--bg-color))'
		: FILL.amber;
	const ink = muted ? 'var(--text-muted)' : 'var(--text-color)';
	const cx = x + w / 2;
	const cy = y + h / 2;
	const body =
		sketchRoundRect(x, y, w, h, 6, {
			fill,
			fillStyle: 'solid',
			stroke,
			strokeWidth: dashed ? 1.15 : 1.25,
			dash: dashed ? [4.5, 3.2] : undefined,
			seed,
			roughness: 1.2,
		}) + label(cx, cy, text, { size: 12, fill: ink });
	if (!rotate) return body;
	return `<g transform="rotate(${rotate} ${cx} ${cy})">${body}</g>`;
}

function trunkSvg() {
	const s = seeder(11);
	const chaos =
		sketchBlob(180, 86, 158, 68, {
			stroke: 'var(--d-amber)',
			strokeWidth: 1.25,
			dash: [5.5, 4],
			fill: 'color-mix(in srgb, var(--d-amber) 9%, var(--bg-color))',
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.35,
			amp: 6.5,
			waves: 6,
			phase: 0.3,
		}) +
		icons.yarn(86, 32, 'var(--d-amber)') +
		icons.spark(268, 30, 'var(--d-amber)') +
		label(180, 34, '混沌需求', {
			size: 13.5,
			weight: 650,
			fill: 'var(--d-amber)',
		}) +
		sticky(22, 52, 96, 34, '客户管理', { seed: s(), rotate: -1.5 }) +
		sticky(132, 46, 96, 34, '统计报表', { seed: s(), rotate: 1.2 }) +
		sticky(240, 54, 96, 34, '外部集成', { seed: s(), rotate: -0.8 }) +
		sticky(30, 100, 96, 34, '权限控制', { seed: s(), rotate: 1.0 }) +
		sticky(136, 108, 96, 34, '性能指标', { seed: s(), rotate: -1.3 }) +
		sticky(242, 102, 96, 34, '临时插单', {
			seed: s(),
			rotate: 2.2,
			dashed: true,
			muted: true,
		});

	const intoShenti =
		sketchArrow(180, 154, 180, 176, {
			bulge: 16,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 7,
		}) +
		label(228, 164, '拆开这团线', {
			size: 11.5,
			fill: 'var(--d-amber)',
			anchor: 'start',
		});

	const shenti =
		sketchRoundRect(52, 178, 256, 108, 14, {
			fill: FILL.slate,
			fillStyle: 'solid',
			stroke: 'var(--d-slate)',
			strokeWidth: 1.45,
			seed: s(),
			roughness: 1.12,
		}) +
		icons.lens(92, 200, 'var(--d-slate)') +
		label(180, 200, '审题', {
			size: 16,
			weight: 650,
			fill: 'var(--text-color)',
		}) +
		icons.compass(268, 200, 'var(--d-slate)') +
		sketchRoundRect(74, 222, 92, 46, 8, {
			fill: FILL.paper,
			stroke: 'var(--d-slate)',
			strokeWidth: 1.15,
			seed: s(),
		}) +
		label(120, 245, '条件', { size: 14 }) +
		sketchRoundRect(194, 222, 92, 46, 8, {
			fill: FILL.paper,
			stroke: 'var(--d-slate)',
			strokeWidth: 1.15,
			seed: s(),
		}) +
		label(240, 245, '目标', { size: 14 });

	const intoTree =
		sketchArrow(180, 288, 180, 322, {
			bulge: -18,
			stroke: 'var(--d-forest)',
			seed: s(),
		}) +
		label(198, 304, '立树干 · 过滤噪音', {
			size: 12,
			fill: 'var(--d-forest)',
			anchor: 'start',
		});

	const boundary =
		sketchBlob(180, 456, 164, 132, {
			stroke: 'var(--d-forest)',
			strokeWidth: 1.2,
			dash: [6, 4.2],
			fill: 'color-mix(in srgb, var(--d-forest) 7%, var(--bg-color))',
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.28,
			amp: 7,
			waves: 5,
			phase: 1.1,
		}) +
		sketchRoundRect(22, 318, 72, 20, 4, {
			fill: FILL.paper,
			stroke: 'none',
			seed: s(),
			roughness: 0.7,
			disableMultiStroke: true,
		}) +
		label(58, 328, '系统边界', {
			size: 12,
			fill: 'var(--d-forest)',
		});

	const plaque =
		hatchBox(108, 338, 144, 54, 10, {
			stroke: 'var(--d-forest)',
			seed: s(),
			angle: -32,
		}) +
		label(180, 356, '核心主干', { size: 15, weight: 650 }) +
		label(180, 376, '核心价值', { size: 12, fill: 'var(--text-secondary)' });

	const tree =
		sketchPath(
			'M 168,390 C 164,428 165,458 168,486 C 154,500 138,510 124,520 L 132,524 C 150,512 164,504 172,492 L 188,492 C 196,504 210,512 228,524 L 236,520 C 222,510 206,500 192,486 C 195,458 196,428 192,390 Z',
			{
				fill: FILL.forest,
				fillStyle: 'solid',
				stroke: 'var(--d-forest)',
				strokeWidth: 1.55,
				seed: s(),
				roughness: 1.05,
			},
		) +
		sketchCurve(
			[
				[170, 412],
				[118, 434],
				[74, 456],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.7, seed: s(), fill: 'none' },
		) +
		sketchCurve(
			[
				[190, 412],
				[242, 432],
				[286, 454],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.7, seed: s(), fill: 'none' },
		) +
		sketchCurve(
			[
				[180, 390],
				[178, 430],
				[180, 468],
			],
			{ stroke: 'var(--d-forest)', strokeWidth: 1.35, seed: s(), fill: 'none' },
		);

	function moduleBox(x, y, rotate) {
		const w = 92;
		const h = 70;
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
			label(cx, y + 26, '模块', { size: 14 }) +
			label(cx, y + 48, '边界', { size: 12, fill: 'var(--text-muted)' });
		return `<g transform="rotate(${rotate} ${cx} ${cy})">${inner}</g>`;
	}

	const modules =
		moduleBox(28, 458, -1.1) +
		moduleBox(134, 470, 0.6) +
		moduleBox(240, 456, 1.0);

	const caption = label(180, 562, '自顶向下挂模块 · 锚定边界', {
		size: 12.5,
		fill: 'var(--text-secondary)',
	});

	return svgShell({
		viewBox: '0 0 360 608',
		titleId: 'diagram-shenti-title',
		descId: 'diagram-shenti-desc',
		title: '审题与主干拆解',
		desc: '混沌需求经过审题，分清条件与目标，抽出核心主干，再自顶向下挂模块并锚定边界。',
		body: chaos + intoShenti + shenti + intoTree + boundary + plaque + tree + modules + caption,
	});
}

function entropySvg() {
	const s = seeder(41);
	const cx = 180;
	const cy = 208;

	const outer =
		sketchEllipse(cx, cy, 328, 328, {
			stroke: 'var(--d-amber)',
			strokeWidth: 1.25,
			dash: [6, 4.2],
			fill: 'color-mix(in srgb, var(--d-amber) 8%, var(--bg-color))',
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.3,
		}) +
		sketchRoundRect(118, 16, 124, 22, 5, {
			fill: FILL.paper,
			stroke: 'none',
			seed: s(),
			roughness: 0.6,
			disableMultiStroke: true,
		}) +
		label(cx, 28, '对变化开放', {
			size: 13,
			weight: 650,
			fill: 'var(--d-amber)',
		}) +
		icons.breeze(62, 108, 'var(--d-amber)') +
		label(86, 108, '枝叶', { size: 12, fill: 'var(--d-amber)', anchor: 'start' }) +
		label(254, 108, '扩展口', { size: 12, fill: 'var(--d-amber)', anchor: 'start' }) +
		icons.spark(298, 108, 'var(--d-amber)');

	const contract =
		sketchEllipse(cx, cy, 232, 236, {
			stroke: 'var(--d-slate)',
			strokeWidth: 1.5,
			fill: FILL.slate,
			fillStyle: 'solid',
			seed: s(),
			roughness: 1.15,
		}) +
		icons.shield(cx, 104, 'var(--d-slate)') +
		label(cx, 128, '契约 · 接口', {
			size: 13,
			weight: 650,
			fill: 'var(--d-slate)',
		});

	const core =
		sketchEllipse(cx, cy + 10, 156, 132, {
			fill: FILL.forest,
			fillStyle: 'solid',
			stroke: 'none',
			seed: s(),
			roughness: 1.05,
		}) +
		sketchEllipse(cx, cy + 10, 156, 132, {
			fill: 'var(--d-forest)',
			fillStyle: 'hachure',
			hachureGap: 6.2,
			hachureAngle: -28,
			fillWeight: 0.5,
			stroke: 'var(--d-forest)',
			strokeWidth: 1.55,
			seed: s(),
			roughness: 1.1,
		}) +
		icons.lock(cx, 176, 'var(--d-forest)') +
		label(cx, 202, '稳定核心', { size: 16, weight: 650 }) +
		label(cx, 224, '对确定封闭', { size: 13, fill: 'var(--text-secondary)' });

	const bounce =
		sketchCurve(
			[
				[132, 44],
				[178, 88],
				[228, 46],
			],
			{ stroke: 'var(--d-amber)', strokeWidth: 1.25, seed: s(), fill: 'none' },
		) +
		sketchArrow(210, 58, 230, 44, {
			bulge: 4,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6.5,
		}) +
		icons.spark(178, 86, 'var(--d-amber)') +
		sketchCurve(
			[
				[22, 236],
				[60, 208],
				[34, 166],
			],
			{ stroke: 'var(--d-amber)', strokeWidth: 1.25, seed: s(), fill: 'none' },
		) +
		sketchArrow(48, 178, 32, 164, {
			bulge: -3,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6,
		}) +
		icons.spark(58, 208, 'var(--d-amber)') +
		sketchCurve(
			[
				[338, 236],
				[300, 208],
				[326, 166],
			],
			{ stroke: 'var(--d-amber)', strokeWidth: 1.25, seed: s(), fill: 'none' },
		) +
		sketchArrow(312, 178, 328, 164, {
			bulge: 3,
			stroke: 'var(--d-amber)',
			seed: s(),
			head: 6,
		}) +
		icons.spark(302, 208, 'var(--d-amber)');

	const captions =
		sketchRoundRect(42, 352, 276, 48, 8, {
			fill: FILL.paper,
			stroke: 'none',
			seed: s(),
			roughness: 0.55,
			disableMultiStroke: true,
		}) +
		label(cx, 366, '高内聚 · 低耦合', {
			size: 12.5,
			fill: 'var(--text-secondary)',
		}) +
		label(cx, 386, '熵增止于边界，不向内泄漏', {
			size: 12.5,
			fill: 'var(--text-muted)',
		});

	return svgShell({
		viewBox: '0 0 360 420',
		titleId: 'diagram-entropy-title',
		descId: 'diagram-entropy-desc',
		title: '确定与变化的边界',
		desc: '稳定核心对确定封闭，外层对变化开放，中间以契约收口，熵增止于边界、不向内泄漏。',
		body: outer + contract + core + bounce + captions,
	});
}

function stepCard({
	x,
	y,
	w,
	h,
	n,
	title,
	chips,
	note,
	stroke,
	fill,
	icon,
	seed,
	rotate = 0,
}) {
	const s = seeder(seed);
	const cx = x + w / 2;
	const inner =
		sketchRoundRect(x, y, w, h, 14, {
			fill,
			fillStyle: 'solid',
			stroke,
			strokeWidth: 1.4,
			seed: s(),
			roughness: 1.18,
		}) +
		sketchCircle(x + 30, y + 30, 28, {
			fill: FILL.paper,
			stroke,
			strokeWidth: 1.2,
			seed: s(),
		}) +
		label(x + 30, y + 30, String(n), {
			size: 14,
			weight: 650,
			fill: stroke,
		}) +
		label(x + 54, y + 30, title, {
			size: 16,
			weight: 650,
			anchor: 'start',
		}) +
		icon +
		chips +
		label(x + 54, y + h - 28, note, {
			size: 12,
			fill: 'var(--text-muted)',
			anchor: 'start',
		});
	if (!rotate) return inner;
	return `<g transform="rotate(${rotate} ${cx} ${y + h / 2})">${inner}</g>`;
}

function chipRow(items, { x, y, seed, stroke, width = 64 }) {
	const s = seeder(seed);
	const gap = 8;
	return items
		.map((text, i) => {
			const bx = x + i * (width + gap);
			return (
				sketchRoundRect(bx, y, width, 32, 7, {
					fill: FILL.paper,
					stroke,
					strokeWidth: 1.05,
					seed: s(),
					roughness: 1.05,
				}) + label(bx + width / 2, y + 16, text, { size: 13 })
			);
		})
		.join('');
}

function stepsSvg() {
	const trail =
		sketchCurve(
			[
				[268, 150],
				[312, 174],
				[318, 198],
			],
			{
				stroke: 'var(--d-slate)',
				strokeWidth: 1.7,
				seed: 90,
				fill: 'none',
				roughness: 1.15,
			},
		) +
		sketchCurve(
			[
				[58, 338],
				[42, 358],
				[48, 382],
			],
			{
				stroke: 'var(--d-ochre)',
				strokeWidth: 1.7,
				seed: 91,
				fill: 'none',
				roughness: 1.15,
			},
		);

	const one = stepCard({
		x: 16,
		y: 14,
		w: 300,
		h: 148,
		n: 1,
		title: '先组织',
		stroke: 'var(--d-forest)',
		fill: FILL.forest,
		seed: 101,
		rotate: -0.6,
		icon: icons.blueprint(286, 44, 'var(--d-forest)'),
		chips: chipRow(['定规范', '立边界'], {
			x: 54,
			y: 62,
			seed: 110,
			stroke: 'var(--d-forest)',
			width: 76,
		}),
		note: '挡住：结构未立，就往上堆复杂度',
	});

	const two = stepCard({
		x: 44,
		y: 198,
		w: 300,
		h: 148,
		n: 2,
		title: '再容错',
		stroke: 'var(--d-slate)',
		fill: FILL.slate,
		seed: 201,
		rotate: 0.7,
		icon: icons.breaker(312, 228, 'var(--d-slate)'),
		chips: chipRow(['异步', '重试', '补偿', '降级'], {
			x: 54 + 28,
			y: 246,
			seed: 210,
			stroke: 'var(--d-slate)',
			width: 58,
		}),
		note: '挡住：故障扩散，结构被例外撑破',
	});

	const three = stepCard({
		x: 16,
		y: 382,
		w: 300,
		h: 148,
		n: 3,
		title: '再交付',
		stroke: 'var(--d-ochre)',
		fill: FILL.ochre,
		seed: 301,
		rotate: -0.5,
		icon: icons.key(286, 412, 'var(--d-ochre)'),
		chips: [
			chipRow(['验证', '灰度'], {
				x: 54,
				y: 430,
				seed: 310,
				stroke: 'var(--d-ochre)',
				width: 64,
			}),
			chipRow(['可回滚'], {
				x: 54 + 64 + 8 + 64 + 8,
				y: 430,
				seed: 320,
				stroke: 'var(--d-ochre)',
				width: 76,
			}),
		].join(''),
		note: '挡住：一次发布，无法验证也无法退',
	});

	const arrows =
		sketchArrow(250, 160, 300, 196, {
			bulge: 20,
			stroke: 'var(--d-slate)',
			seed: 401,
		}) +
		label(268, 172, '不能颠倒', {
			size: 11.5,
			fill: 'var(--d-slate)',
			anchor: 'start',
		}) +
		sketchArrow(110, 344, 64, 380, {
			bulge: -18,
			stroke: 'var(--d-ochre)',
			seed: 411,
		});

	return svgShell({
		viewBox: '0 0 360 548',
		titleId: 'diagram-steps-title',
		descId: 'diagram-steps-desc',
		title: '三步落地顺序',
		desc: '先组织定规范、立边界，再容错做异步、重试、补偿、降级，再交付做验证、灰度、可回滚。顺序不能颠倒。',
		body: trail + one + arrows + two + three,
	});
}

export function writeSvgs() {
	const files = [
		['trunk.svg', trunkSvg()],
		['entropy.svg', entropySvg()],
		['steps.svg', stepsSvg()],
	];
	for (const [name, svg] of files) {
		writeFileSync(join(here, name), svg);
	}
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	writeSvgs();
	console.log('wrote trunk.svg, entropy.svg, steps.svg');
}
