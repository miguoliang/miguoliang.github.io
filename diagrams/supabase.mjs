/**
 * One overall architecture diagram for /cases/supabase.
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

function box(x, y, w, h, lines, { seed, fill = FILL.paper, dashed = false, lineH = 14.5 } = {}) {
	const cx = x + w / 2;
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

function sub(text, size = 10.5) {
	return { text, size, weight: 400, fill: 'var(--text-secondary)' };
}

function line(x1, y1, x2, y2, seed, stroke = 'var(--text-color)') {
	return sketchLine(x1, y1, x2, y2, {
		stroke,
		strokeWidth: 1.2,
		seed,
		roughness: 0.85,
	});
}

function overallSvg() {
	const s = seeder(21);
	const ink = { stroke: 'var(--text-color)', head: 6 };
	const forest = { stroke: 'var(--d-forest)', head: 5.5 };
	const slate = { stroke: 'var(--d-slate)', head: 5.5 };
	const muted = { stroke: 'var(--text-muted)', head: 5.5 };
	const forestStroke = 'var(--d-forest)';
	const slateStroke = 'var(--d-slate)';
	const sm = (t) => sub(t, 9.5);

	const l1 = band(16, 8, 1248, 100, '1  外部入口层', s());
	const browser = box(40, 32, 300, 62, [{ text: '开发者浏览器' }, sub('访问控制台')], {
		seed: s(),
		fill: FILL.amber,
	});
	const clients = box(
		490,
		32,
		300,
		62,
		[{ text: '业务客户端与工具' }, sub('SDK · CLI v3')],
		{ seed: s(), fill: FILL.amber },
	);
	const agent = box(940, 32, 300, 62, [{ text: 'AI 编码 / 产品 Agent' }], {
		seed: s(),
		fill: FILL.amber,
	});

	const l2 = band(16, 118, 1248, 100, '2  安全与统一网关层', s());
	const envoy = box(
		490,
		144,
		300,
		62,
		[{ text: 'Envoy API Gateway' }, sub('api-gw :8000')],
		{ seed: s(), fill: FILL.slate },
	);
	const mcp = box(940, 144, 300, 62, [{ text: 'Scoped MCP' }, sub('权限治理层')], {
		seed: s(),
		dashed: true,
	});

	const http1 = sketchArrow(190, 94, 560, 144, { ...ink, bulge: 10, seed: s() });
	const http2 = sketchArrow(640, 94, 640, 144, { ...ink, seed: s() });
	const httpLbl = label(268, 118, 'HTTP', { size: 11, fill: 'var(--text-muted)' });
	const agentToMcp = sketchArrow(1090, 94, 1090, 144, { ...ink, seed: s() });
	const mcpToEnvoy = sketchArrow(940, 175, 790, 175, { ...ink, seed: s() });

	const l3 = band(16, 228, 1248, 142, '3  上游服务集群（位于 Envoy 后面）', s());
	const col = 142;
	const gap = 12;
	const xs = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 40 + i * (col + gap));
	const ySvc = 264;
	const hSvc = 90;
	const cx = (i) => xs[i] + col / 2;
	const dense = { lineH: 13 };

	const studio = box(
		xs[0],
		ySvc,
		col,
		hSvc,
		[{ text: 'Studio 控制台', size: 11 }, sm('studio:3000'), sm('TanStack Start + Nitro')],
		{ seed: s(), ...dense },
	);
	const meta = box(xs[1], ySvc, col, hSvc, [{ text: 'pg-meta', size: 11 }, sm('meta:8080')], {
		seed: s(),
		...dense,
	});
	const postgrest = box(
		xs[2],
		ySvc,
		col,
		hSvc,
		[{ text: 'PostgREST', size: 11 }, sm('rest:3000'), sm('Haskell')],
		{ seed: s(), ...dense },
	);
	const auth = box(
		xs[3],
		ySvc,
		col,
		hSvc,
		[{ text: 'supabase/auth', size: 11 }, sm('前身 GoTrue · Go')],
		{ seed: s(), ...dense },
	);
	const realtime = box(
		xs[4],
		ySvc,
		col,
		hSvc,
		[{ text: 'Realtime', size: 11 }, sm('realtime:4000'), sm('Elixir')],
		{ seed: s(), ...dense },
	);
	const storage = box(
		xs[5],
		ySvc,
		col,
		hSvc,
		[{ text: 'Storage API', size: 11 }, sm('storage:5000'), sm('Node / Fastify')],
		{ seed: s(), ...dense },
	);
	const edge = box(
		xs[6],
		ySvc,
		col,
		hSvc,
		[{ text: 'Edge Functions', size: 11 }, sm('functions:9000'), sm('Rust + Deno / V8')],
		{ seed: s(), ...dense },
	);
	const compute = box(
		xs[7],
		ySvc,
		col,
		hSvc,
		[{ text: 'Supabase Compute', size: 11 }, sm('Private Alpha')],
		{ seed: s(), ...dense },
	);

	const railY = 254;
	const trunk = sketchArrow(640, 206, 640, railY, { ...ink, seed: s() });
	const rail = line(cx(0), railY, cx(7), railY, s());
	const fans = [0, 1, 2, 3, 4, 5, 6, 7]
		.map((i) => sketchArrow(cx(i), railY, cx(i), ySvc, { ...ink, seed: s(), head: 5 }))
		.join('');
	const routeLbl = label(668, 242, '分别路由', { size: 11, fill: 'var(--text-muted)' });

	const studioMeta = sketchArrow(
		xs[0] + col - 18,
		ySvc + hSvc - 14,
		xs[1] + 18,
		ySvc + hSvc - 14,
		{
			...forest,
			seed: s(),
		},
	);
	const intranet = label((xs[0] + col + xs[1]) / 2, ySvc + hSvc + 16, '内网', {
		size: 10,
		fill: 'var(--d-forest)',
	});

	const l4 = band(16, 382, 1248, 252, '4  连接池、高可用与双层存储底座', s());
	const bW = 200;
	const bG = 36;
	const bX = [0, 1, 2, 3, 4].map((i) => 68 + i * (bW + bG));
	const bY = 448;
	const bH = 88;
	const bCx = (i) => bX[i] + bW / 2;
	const pgX = bCx(2);

	const supavisor = box(bX[0], bY, bW, bH, [{ text: 'Supavisor 连接池' }, sub('Elixir')], {
		seed: s(),
	});
	const multigres = box(
		bX[1],
		bY,
		bW,
		bH,
		[{ text: 'Multigres' }, sub('Vitess 团队'), sub('Private Alpha')],
		{ seed: s(), lineH: 13.5 },
	);
	const postgres = box(
		bX[2],
		bY,
		bW,
		bH,
		[{ text: 'PostgreSQL 核心库' }, sub('可选 OrioleDB'), sub('OrioleDB 与 Multigres 互斥')],
		{ seed: s(), fill: FILL.slate, lineH: 13.5 },
	);
	const turso = box(bX[3], bY, bW, bH, [{ text: 'Turso' }, sub('轻量 SQLite 沙箱')], {
		seed: s(),
		dashed: true,
	});
	const objects = box(bX[4], bY, bW, bH, [{ text: '对象存储' }, sub('S3 / 本地磁盘')], {
		seed: s(),
	});

	const svcBottom = ySvc + hSvc;
	const walY = 368;
	const directY = 384;
	const storY = 412;
	const directX = pgX - 28;
	const walVertX = pgX - 10;
	const storIntoX = pgX + 28;

	const drop = (x, seedN) => line(x, svcBottom, x, directY, seedN, forestStroke);
	const metaDrop = drop(cx(1), s());
	const restDrop = drop(cx(2), s());
	const authDrop = drop(cx(3), s());
	const directBus = line(cx(1), directY, directX, directY, s(), forestStroke);
	const directInto = sketchArrow(directX, directY, directX, bY, { ...forest, seed: s() });
	const directLbl = label((cx(2) + cx(3)) / 2, directY - 14, '直连', {
		size: 11,
		fill: 'var(--d-forest)',
	});

	const storX = cx(5) - 16;
	const storageToPg =
		line(storX, svcBottom, storX, storY, s(), forestStroke) +
		line(storX, storY, storIntoX, storY, s(), forestStroke) +
		sketchArrow(storIntoX, storY, storIntoX, bY, { ...forest, seed: s() });

	const wal =
		line(walVertX, bY, walVertX, walY, s(), slateStroke) +
		line(walVertX, walY, cx(4), walY, s(), slateStroke) +
		sketchArrow(cx(4), walY, cx(4), svcBottom, { ...slate, seed: s() });
	const walLbl = label(walVertX + 58, walY + 18, 'WAL 复制', {
		size: 10.5,
		fill: 'var(--d-slate)',
	});

	const objX = cx(5) + 18;
	const toObj =
		line(objX, svcBottom, objX, storY, s()) +
		line(objX, storY, bCx(4), storY, s()) +
		sketchArrow(bCx(4), storY, bCx(4), bY, { ...ink, seed: s() });

	const under = 568;
	const boxBottom = bY + bH;
	const pgLeft = pgX - 20;
	const pgRight = pgX + 20;
	const pool =
		line(bCx(0), boxBottom, bCx(0), under, s()) +
		line(bCx(0), under, pgLeft, under, s()) +
		line(bCx(1), boxBottom, bCx(1), under, s()) +
		sketchArrow(pgLeft, under, pgLeft, boxBottom, { ...ink, seed: s() });
	const poolLbl = label((bCx(0) + bCx(1)) / 2, under - 14, '连接复用', {
		size: 10.5,
		fill: 'var(--text-muted)',
	});
	const mgLbl = label((bCx(1) + pgX) / 2, under - 14, '高可用编排', {
		size: 10.5,
		fill: 'var(--text-muted)',
	});
	const upgrade =
		line(bCx(3), boxBottom, bCx(3), under, s(), 'var(--text-muted)') +
		line(bCx(3), under, pgRight, under, s(), 'var(--text-muted)') +
		sketchArrow(pgRight, under, pgRight, boxBottom, { ...muted, seed: s() });
	const upgradeLbl = label((pgX + bCx(3)) / 2, under - 14, '升级路径', {
		size: 10.5,
		fill: 'var(--text-muted)',
	});

	return boardShell({
		viewBox: '0 0 1280 650',
		titleId: 'diagram-supabase-overview-title',
		descId: 'diagram-supabase-overview-desc',
		title: 'Supabase 四层总图',
		desc: '从上到下四层：外部入口、Scoped MCP 与 Envoy 网关、八个上游服务横排、连接池与双层存储底座。Envoy 分别路由到全部八个服务。',
		body:
			l1 +
			l2 +
			l3 +
			l4 +
			http1 +
			http2 +
			agentToMcp +
			mcpToEnvoy +
			trunk +
			rail +
			fans +
			metaDrop +
			restDrop +
			authDrop +
			directBus +
			directInto +
			storageToPg +
			wal +
			toObj +
			pool +
			upgrade +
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
			objects +
			studioMeta +
			httpLbl +
			routeLbl +
			directLbl +
			walLbl +
			poolLbl +
			mgLbl +
			upgradeLbl +
			intranet,
	});
}


export const SUPABASE_DIAGRAMS = [
	{
		src: 'supabase-overview.svg',
		slug: 'supabase-overview',
		width: 1280,
		height: 650,
		rasterWidth: 1280,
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
