/**
 * One overall architecture diagram for /notes/supabase.
 * Top-to-bottom four-layer tree. Boxes hold entities, lines hold actions.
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
	sketchLine,
	sketchRoundRect,
} from './sketch.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const FILL = {
	amber: 'color-mix(in srgb, var(--d-amber) 22%, var(--bg-color))',
	slate: 'color-mix(in srgb, var(--d-slate) 18%, var(--bg-color))',
	band: 'color-mix(in srgb, var(--d-slate) 6%, var(--bg-color))',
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

function band(x, y, w, h, title, seed) {
	return (
		sketchRoundRect(x, y, w, h, 14, {
			fill: FILL.band,
			fillStyle: 'solid',
			stroke: 'var(--border-color)',
			strokeWidth: 1.15,
			dash: [5, 3.5],
			seed,
			roughness: 0.8,
			disableMultiStroke: true,
		}) +
		label(x + 14, y + 16, title, {
			size: 11,
			weight: 650,
			anchor: 'start',
			fill: 'var(--text-muted)',
		})
	);
}

function box(x, y, w, h, lines, { seed, fill = FILL.paper, dashed = false } = {}) {
	const cx = x + w / 2;
	const lineH = 14.5;
	const startY = y + h / 2 - ((lines.length - 1) * lineH) / 2;
	const texts = lines
		.map((line, i) =>
			label(cx, startY + i * lineH, line.text, {
				size: line.size ?? 12,
				weight: line.weight ?? 650,
				fill: line.fill ?? 'var(--text-color)',
			}),
		)
		.join('');
	return (
		sketchRoundRect(x, y, w, h, 9, {
			fill,
			fillStyle: 'solid',
			stroke: 'var(--text-color)',
			strokeWidth: dashed ? 1.15 : 1.35,
			dash: dashed ? [4.5, 3] : undefined,
			seed,
			roughness: 0.8,
			disableMultiStroke: true,
		}) + texts
	);
}

function sub(text) {
	return { text, size: 10.5, weight: 400, fill: 'var(--text-secondary)' };
}

function overallSvg() {
	const s = seeder(21);
	const ink = { stroke: 'var(--text-color)', head: 6 };

	const l1 = band(16, 8, 928, 124, '1  外部入口层', s());
	const browser = box(
		36,
		40,
		280,
		74,
		[{ text: '开发者浏览器' }, sub('访问控制台')],
		{ seed: s(), fill: FILL.amber },
	);
	const clients = box(
		340,
		40,
		280,
		74,
		[{ text: '业务客户端与工具' }, sub('SDK · CLI v3')],
		{ seed: s(), fill: FILL.amber },
	);
	const agent = box(
		644,
		40,
		280,
		74,
		[{ text: 'AI 编码 / 产品 Agent' }],
		{ seed: s(), fill: FILL.amber },
	);

	const l2 = band(16, 150, 928, 124, '2  安全与统一网关层', s());
	const envoy = box(
		340,
		182,
		280,
		74,
		[{ text: 'Envoy API Gateway' }, sub('api-gw :8000')],
		{ seed: s(), fill: FILL.slate },
	);
	const mcp = box(
		644,
		182,
		280,
		74,
		[{ text: 'Scoped MCP' }, sub('权限治理层')],
		{ seed: s(), dashed: true },
	);

	const http1 = sketchArrow(176, 114, 420, 182, { ...ink, bulge: 10, seed: s() });
	const http2 = sketchArrow(480, 114, 480, 182, { ...ink, seed: s() });
	const httpLbl = label(232, 148, 'HTTP', {
		size: 11,
		fill: 'var(--text-muted)',
	});
	const agentToMcp = sketchArrow(784, 114, 784, 182, { ...ink, seed: s() });
	const mcpToEnvoy = sketchArrow(644, 219, 620, 219, { ...ink, seed: s() });

	const l3 = band(16, 292, 928, 210, '3  上游服务集群（位于 Envoy 后面）', s());
	const col = 210;
	const gap = 18;
	const x0 = 36;
	const xs = [0, 1, 2, 3].map((i) => x0 + i * (col + gap));
	const yTop = 328;
	const yBot = 408;
	const hSvc = 70;

	const studio = box(
		xs[0],
		yTop,
		col,
		hSvc,
		[{ text: 'Studio 控制台' }, sub('studio:3000'), sub('TanStack Start + Nitro')],
		{ seed: s() },
	);
	const meta = box(xs[1], yTop, col, hSvc, [{ text: 'pg-meta' }, sub('meta:8080')], {
		seed: s(),
	});
	const postgrest = box(
		xs[2],
		yTop,
		col,
		hSvc,
		[{ text: 'PostgREST' }, sub('rest:3000 · Haskell')],
		{ seed: s() },
	);
	const auth = box(
		xs[3],
		yTop,
		col,
		hSvc,
		[{ text: 'supabase/auth' }, sub('前身 GoTrue · Go')],
		{ seed: s() },
	);
	const realtime = box(
		xs[0],
		yBot,
		col,
		hSvc,
		[{ text: 'Realtime' }, sub('realtime:4000 · Elixir')],
		{ seed: s() },
	);
	const storage = box(
		xs[1],
		yBot,
		col,
		hSvc,
		[{ text: 'Storage API' }, sub('storage:5000 · Node/Fastify')],
		{ seed: s() },
	);
	const edge = box(
		xs[2],
		yBot,
		col,
		hSvc,
		[{ text: 'Edge Functions' }, sub('functions:9000'), sub('Rust + Deno / V8')],
		{ seed: s() },
	);
	const compute = box(
		xs[3],
		yBot,
		col,
		hSvc,
		[{ text: 'Supabase Compute' }, sub('Private Alpha')],
		{ seed: s() },
	);

	const trunk = sketchArrow(480, 256, 480, 318, { ...ink, seed: s() });
	const rail = sketchLine(xs[0] + col / 2, 318, xs[3] + col / 2, 318, {
		stroke: 'var(--text-color)',
		strokeWidth: 1.25,
		seed: s(),
		roughness: 0.85,
	});
	const drop = (x) => sketchArrow(x, 318, x, yTop, { ...ink, seed: s(), head: 5.5 });
	const fans =
		drop(xs[0] + col / 2) +
		drop(xs[1] + col / 2) +
		drop(xs[2] + col / 2) +
		drop(xs[3] + col / 2);
	const routeLbl = label(508, 292, '分别路由', {
		size: 11,
		fill: 'var(--text-muted)',
	});
	const studioMeta = sketchArrow(xs[0] + col, yTop + 24, xs[1], yTop + 24, {
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 5.5,
	});
	const intranet = label(xs[0] + col + 9, yTop - 6, '内网', {
		size: 10,
		fill: 'var(--d-forest)',
	});

	const l4 = band(16, 520, 928, 164, '4  连接池、高可用与双层存储底座', s());
	const bW = 168;
	const bG = 16;
	const bX = [0, 1, 2, 3, 4].map((i) => 28 + i * (bW + bG));
	const bY = 556;
	const bH = 104;

	const supavisor = box(bX[0], bY, bW, bH, [{ text: 'Supavisor 连接池' }, sub('Elixir')], {
		seed: s(),
	});
	const multigres = box(
		bX[1],
		bY,
		bW,
		bH,
		[{ text: 'Multigres' }, sub('Vitess 团队'), sub('Private Alpha')],
		{ seed: s() },
	);
	const postgres = box(
		bX[2],
		bY,
		bW,
		bH,
		[{ text: 'PostgreSQL 核心库' }, sub('可选 OrioleDB'), sub('与 Multigres 互斥')],
		{ seed: s(), fill: FILL.slate },
	);
	const turso = box(bX[3], bY, bW, bH, [{ text: 'Turso' }, sub('轻量 SQLite 沙箱')], {
		seed: s(),
		dashed: true,
	});
	const objects = box(bX[4], bY, bW, bH, [{ text: '对象存储' }, sub('S3 / 本地磁盘')], {
		seed: s(),
	});

	const direct = sketchArrow(480, 502, bX[2] + bW / 2, bY, {
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 6,
	});
	const directLbl = label(500, 522, '直连', {
		size: 11,
		anchor: 'start',
		fill: 'var(--d-forest)',
	});

	return boardShell({
		viewBox: '0 0 960 700',
		titleId: 'diagram-supabase-overview-title',
		descId: 'diagram-supabase-overview-desc',
		title: 'Supabase 四层总图',
		desc: '从上到下四层：外部入口、Scoped MCP 与 Envoy 网关、八个上游服务、连接池与双层存储底座。',
		body:
			l1 +
			l2 +
			l3 +
			l4 +
			http1 +
			http2 +
			httpLbl +
			agentToMcp +
			mcpToEnvoy +
			trunk +
			rail +
			fans +
			routeLbl +
			studioMeta +
			intranet +
			direct +
			directLbl +
			browser +
			clients +
			agent +
			mcp +
			envoy +
			studio +
			meta +
			postgrest +
			auth +
			realtime +
			storage +
			edge +
			compute +
			supavisor +
			postgres +
			multigres +
			turso +
			objects,
	});
}

export const SUPABASE_DIAGRAMS = [
	{
		src: 'supabase-overview.svg',
		slug: 'supabase-overview',
		width: 960,
		height: 700,
		rasterWidth: 960,
		build: overallSvg,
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
	console.log('wrote supabase-overview.svg');
}
