/**
 * Whiteboard diagrams for /notes/supabase.
 * Match the published worldview webps: boxes hold entities, lines hold
 * actions, one idea per figure, no paper grain.
 *
 *   node diagrams/supabase.mjs
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	PALETTE_CSS,
	label,
	seeder,
	sketchArrow,
	sketchRoundRect,
} from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const FILL = {
	amber: 'color-mix(in srgb, var(--d-amber) 22%, var(--bg-color))',
	slate: 'color-mix(in srgb, var(--d-slate) 18%, var(--bg-color))',
	paper: 'var(--bg-color)',
};

function boardShell({ viewBox, titleId, descId, title, desc, body }) {
	const [w, h] = viewBox.replace('0 0 ', '').split(' ').map(Number);
	return `<svg viewBox="${viewBox}" role="img" aria-labelledby="${titleId} ${descId}" xmlns="http://www.w3.org/2000/svg">
<title id="${titleId}">${title}</title>
<desc id="${descId}">${desc}</desc>
<style>${PALETTE_CSS}
</style>
<rect width="${w}" height="${h}" fill="var(--bg-color)"/>
${body}
</svg>
`;
}

function box(x, y, w, h, lines, { seed, fill = FILL.paper, stroke = 'var(--text-color)' }) {
	const cx = x + w / 2;
	const lineH = 16;
	const startY = y + h / 2 - ((lines.length - 1) * lineH) / 2;
	const texts = lines
		.map((line, i) =>
			label(cx, startY + i * lineH, line.text, {
				size: line.size ?? 13,
				weight: line.weight ?? 650,
				fill: line.fill ?? 'var(--text-color)',
			}),
		)
		.join('');
	return (
		sketchRoundRect(x, y, w, h, 10, {
			fill,
			fillStyle: 'solid',
			stroke,
			strokeWidth: 1.4,
			seed,
			roughness: 0.85,
			disableMultiStroke: true,
		}) + texts
	);
}

function boundariesSvg() {
	const s = seeder(21);

	const client = box(170, 14, 140, 40, [{ text: '外部客户端' }], {
		seed: s(),
		fill: FILL.amber,
	});

	const toEnvoy = sketchArrow(200, 56, 118, 92, {
		bulge: -10,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});
	const httpLbl = label(148, 70, 'HTTP', {
		size: 11.5,
		fill: 'var(--text-muted)',
	});

	const toPool = sketchArrow(280, 56, 362, 92, {
		bulge: 10,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});
	const sqlLbl = label(332, 70, 'SQL', {
		size: 11.5,
		fill: 'var(--text-muted)',
	});

	const envoy = box(40, 96, 156, 44, [{ text: 'Envoy :8000' }], { seed: s() });
	const pool = box(284, 96, 156, 44, [{ text: 'Supavisor' }], { seed: s() });
	const poolPort = label(362, 154, '5432 / 6543', {
		size: 11,
		fill: 'var(--text-muted)',
	});

	const intoSvc = sketchArrow(118, 142, 118, 188, {
		bulge: 8,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});

	const services = box(
		22,
		192,
		200,
		62,
		[
			{ text: '内部服务', size: 13, weight: 650 },
			{
				text: 'Studio · Auth · PostgREST',
				size: 11,
				weight: 400,
				fill: 'var(--text-secondary)',
			},
			{
				text: 'Realtime · Storage · Meta · Edge',
				size: 11,
				weight: 400,
				fill: 'var(--text-secondary)',
			},
		],
		{ seed: s() },
	);

	const svcToDb = sketchArrow(160, 256, 210, 308, {
		bulge: 12,
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 6.5,
	});
	const directLbl = label(128, 286, '直连 :5432', {
		size: 11.5,
		fill: 'var(--d-forest)',
	});

	const poolToDb = sketchArrow(362, 164, 300, 308, {
		bulge: 18,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});
	const extOnly = label(400, 236, '仅外部客户端', {
		size: 11.5,
		fill: 'var(--text-muted)',
	});

	const postgres = box(170, 312, 140, 42, [{ text: 'Postgres :5432' }], {
		seed: s(),
		fill: FILL.slate,
	});

	return boardShell({
		viewBox: '0 0 480 372',
		titleId: 'diagram-supabase-boundaries-title',
		descId: 'diagram-supabase-boundaries-desc',
		title: '外部走两扇门，内部直连 Postgres',
		desc: '外部客户端 HTTP 进 Envoy、SQL 进 Supavisor；内部服务全部直连 Postgres :5432，不经过连接池。',
		body:
			client +
			toEnvoy +
			httpLbl +
			toPool +
			sqlLbl +
			envoy +
			pool +
			poolPort +
			intoSvc +
			services +
			svcToDb +
			directLbl +
			poolToDb +
			extOnly +
			postgres,
	});
}

function dataTiersSvg() {
	const s = seeder(33);

	const one = box(
		12,
		24,
		132,
		68,
		[
			{ text: 'Turso / Spark', size: 13, weight: 650 },
			{
				text: '可挂起 SQLite',
				size: 11.5,
				weight: 400,
				fill: 'var(--text-secondary)',
			},
		],
		{ seed: s(), fill: FILL.amber },
	);

	const two = box(
		174,
		24,
		132,
		68,
		[
			{ text: 'Postgres', size: 13, weight: 650 },
			{
				text: '+ OrioleDB',
				size: 11.5,
				weight: 400,
				fill: 'var(--text-secondary)',
			},
		],
		{ seed: s() },
	);

	const three = box(
		336,
		24,
		132,
		68,
		[
			{ text: 'Multigres', size: 13, weight: 650 },
			{
				text: '编排标准库 HA',
				size: 11.5,
				weight: 400,
				fill: 'var(--text-secondary)',
			},
		],
		{ seed: s(), fill: FILL.slate },
	);

	const a1 = sketchArrow(148, 58, 170, 58, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});
	const a2 = sketchArrow(310, 58, 332, 58, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6.5,
	});

	return boardShell({
		viewBox: '0 0 480 120',
		titleId: 'diagram-supabase-tiers-title',
		descId: 'diagram-supabase-tiers-desc',
		title: '数据底座三条毕业路径',
		desc: 'Turso / Spark、标准 Postgres 加 OrioleDB、Multigres 三条路径并行。Multigres 分片尚未上线，且与 OrioleDB 互斥。',
		body: one + a1 + two + a2 + three,
	});
}

export const SUPABASE_DIAGRAMS = [
	{
		src: 'supabase-boundaries.svg',
		slug: 'supabase-boundaries',
		width: 480,
		height: 372,
		build: boundariesSvg,
	},
	{
		src: 'supabase-data-tiers.svg',
		slug: 'supabase-data-tiers',
		width: 480,
		height: 120,
		build: dataTiersSvg,
	},
];

export function writeSupabaseSvgs() {
	for (const diagram of SUPABASE_DIAGRAMS) {
		writeFileSync(join(here, diagram.src), diagram.build());
	}
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	writeSupabaseSvgs();
	console.log('wrote supabase-boundaries.svg, supabase-data-tiers.svg');
}
