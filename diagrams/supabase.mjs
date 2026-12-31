/**
 * One overall architecture diagram for /notes/supabase.
 * Four layers, boxes hold entities, lines hold actions.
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
	const s = seeder(17);
	const g = 12;
	const col = 220;
	const row = 54;
	const xL = 28;
	const xR = 28 + col + g;
	const y0 = 272;

	const l1 = band(16, 8, 488, 102, '1  外部入口', s());
	const browser = box(28, 36, 148, 62, [{ text: '开发者浏览器' }], {
		seed: s(),
		fill: FILL.amber,
	});
	const clients = box(
		184,
		36,
		148,
		62,
		[{ text: '业务客户端' }, sub('SDK / CLI v3')],
		{ seed: s(), fill: FILL.amber },
	);
	const agent = box(340, 36, 148, 62, [{ text: 'AI Agent' }], {
		seed: s(),
		fill: FILL.amber,
	});

	const l2 = band(16, 128, 488, 96, '2  安全与统一网关', s());
	const envoy = box(
		40,
		156,
		200,
		54,
		[{ text: 'Envoy' }, sub('api-gw :8000')],
		{ seed: s(), fill: FILL.slate },
	);
	const mcp = box(
		280,
		156,
		200,
		54,
		[{ text: 'Scoped MCP' }, sub('权限治理')],
		{ seed: s(), dashed: true },
	);

	const http1 = sketchArrow(102, 98, 120, 156, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6,
	});
	const http2 = sketchArrow(258, 98, 200, 156, {
		bulge: -8,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6,
	});
	const httpLbl = label(168, 118, 'HTTP', {
		size: 10.5,
		fill: 'var(--text-muted)',
	});
	const agentToMcp = sketchArrow(414, 98, 380, 156, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6,
	});
	const mcpToEnvoy = sketchArrow(280, 183, 240, 183, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6,
	});

	const l3 = band(16, 242, 488, 268, '3  上游服务集群', s());
	const studio = box(xL, y0, col, 48, [{ text: 'Studio' }, sub('TanStack Start + Nitro')], {
		seed: s(),
	});
	const meta = box(xR, y0, col, 48, [{ text: 'pg-meta' }], { seed: s() });
	const postgrest = box(xL, y0 + row, col, 48, [{ text: 'PostgREST' }, sub('Haskell')], {
		seed: s(),
	});
	const auth = box(xR, y0 + row, col, 48, [{ text: 'Auth' }, sub('Go · 前身 GoTrue')], {
		seed: s(),
	});
	const realtime = box(xL, y0 + row * 2, col, 48, [{ text: 'Realtime' }, sub('Elixir')], {
		seed: s(),
	});
	const storage = box(xR, y0 + row * 2, col, 48, [{ text: 'Storage' }, sub('Node / Fastify')], {
		seed: s(),
	});
	const edge = box(xL, y0 + row * 3, col, 48, [{ text: 'Edge Functions' }, sub('Rust + Deno / V8')], {
		seed: s(),
	});
	const compute = box(
		xR,
		y0 + row * 3,
		col,
		48,
		[{ text: 'Compute' }, sub('Private Alpha')],
		{ seed: s() },
	);

	const envoyDown = sketchArrow(140, 210, 268, 270, {
		bulge: 10,
		stroke: 'var(--text-color)',
		seed: s(),
		head: 6,
	});
	const routeLbl = label(318, 248, '分别路由', {
		size: 10.5,
		fill: 'var(--text-muted)',
	});
	const studioMeta = sketchArrow(xL + col, y0 + 24, xR, y0 + 24, {
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 5.5,
	});
	const intranet = label(254, 288, '内网', {
		size: 10,
		fill: 'var(--d-forest)',
	});

	const l4 = band(16, 528, 488, 236, '4  连接池、高可用与双层存储底座', s());
	const multigres = box(28, 560, 140, 52, [{ text: 'Multigres' }, sub('Private Alpha')], {
		seed: s(),
	});
	const postgres = box(
		188,
		576,
		144,
		62,
		[{ text: 'PostgreSQL' }, sub('可选 OrioleDB')],
		{ seed: s(), fill: FILL.slate },
	);
	const supavisor = box(348, 560, 140, 52, [{ text: 'Supavisor' }, sub('外部 SQL 池')], {
		seed: s(),
	});
	const turso = box(28, 692, 140, 52, [{ text: 'Turso' }, sub('SQLite 沙箱')], {
		seed: s(),
		dashed: true,
	});
	const objects = box(348, 692, 140, 52, [{ text: '对象存储' }, sub('S3 / 本地磁盘')], {
		seed: s(),
	});

	const sqlUp = sketchLine(258, 48, 258, 10, {
		stroke: 'var(--text-muted)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const sqlOver = sketchLine(258, 10, 524, 10, {
		stroke: 'var(--text-muted)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const sqlDown = sketchLine(524, 10, 524, 572, {
		stroke: 'var(--text-muted)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const sqlHead = sketchArrow(524, 572, 488, 580, {
		stroke: 'var(--text-muted)',
		seed: s(),
		head: 6,
	});
	const sqlLbl = label(536, 300, 'SQL', {
		size: 10.5,
		fill: 'var(--text-muted)',
		anchor: 'end',
	});
	const poolToPg = sketchArrow(348, 586, 332, 600, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 5.5,
	});
	const mgToPg = sketchArrow(168, 586, 188, 600, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 5.5,
	});
	const direct = sketchArrow(268, 510, 268, 576, {
		stroke: 'var(--d-forest)',
		seed: s(),
		head: 6,
	});
	const directLbl = label(282, 522, '直连', {
		size: 10.5,
		anchor: 'start',
		fill: 'var(--d-forest)',
	});
	const walY = y0 + row * 2 + 24;
	const walDrop = sketchLine(188, 630, 188, 652, {
		stroke: 'var(--d-slate)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const walAcross = sketchLine(188, 652, 8, 652, {
		stroke: 'var(--d-slate)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const walUp = sketchLine(8, 652, 8, walY, {
		stroke: 'var(--d-slate)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const walHead = sketchArrow(8, walY, 28, walY, {
		stroke: 'var(--d-slate)',
		seed: s(),
		head: 5.5,
	});
	const walLbl = label(22, 500, 'WAL', {
		size: 10.5,
		fill: 'var(--d-slate)',
	});
	const toObjOut = sketchLine(480, y0 + row * 2 + 24, 506, y0 + row * 2 + 24, {
		stroke: 'var(--text-color)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const toObjDown = sketchLine(506, y0 + row * 2 + 24, 506, 718, {
		stroke: 'var(--text-color)',
		strokeWidth: 1.2,
		seed: s(),
		roughness: 0.85,
	});
	const toObjHead = sketchArrow(506, 718, 488, 718, {
		stroke: 'var(--text-color)',
		seed: s(),
		head: 5.5,
	});
	const upgrade = sketchArrow(168, 718, 210, 638, {
		bulge: -8,
		stroke: 'var(--text-muted)',
		seed: s(),
		head: 5.5,
	});
	const upgradeLbl = label(214, 682, '升级路径', {
		size: 10,
		fill: 'var(--text-muted)',
	});

	return boardShell({
		viewBox: '0 0 536 776',
		titleId: 'diagram-supabase-overview-title',
		descId: 'diagram-supabase-overview-desc',
		title: 'Supabase 四层总图',
		desc: '外部入口经 Scoped MCP 与 Envoy 进入上游服务集群；内部服务直连 PostgreSQL。外部 SQL 走 Supavisor。对象存储、Turso、Multigres 与 Postgres 并列在底座层。',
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
			envoyDown +
			routeLbl +
			studioMeta +
			intranet +
			sqlUp +
			sqlOver +
			sqlDown +
			sqlHead +
			sqlLbl +
			walDrop +
			walAcross +
			walUp +
			walHead +
			walLbl +
			toObjOut +
			toObjDown +
			toObjHead +
			direct +
			directLbl +
			poolToPg +
			mgToPg +
			upgrade +
			upgradeLbl +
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
		width: 536,
		height: 776,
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
