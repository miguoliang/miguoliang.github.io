/**
 * Tiny Rough.js helpers for handbook diagrams.
 * Shapes use CSS variables so one SVG serves light and dark.
 */
import rough from 'roughjs';

const gen = rough.generator({
	options: {
		roughness: 1.12,
		bowing: 0.85,
		strokeWidth: 1.35,
		disableMultiStroke: false,
		maxRandomnessOffset: 1.8,
		fillStyle: 'solid',
		fixedDecimalPlaceDigits: 2,
	},
});

export function seeder(start) {
	let n = start;
	return () => n++;
}

function roundedRectPath(x, y, w, h, r) {
	const radius = Math.min(r, w / 2, h / 2);
	return [
		`M ${x + radius} ${y}`,
		`L ${x + w - radius} ${y}`,
		`Q ${x + w} ${y} ${x + w} ${y + radius}`,
		`L ${x + w} ${y + h - radius}`,
		`Q ${x + w} ${y + h} ${x + w - radius} ${y + h}`,
		`L ${x + radius} ${y + h}`,
		`Q ${x} ${y + h} ${x} ${y + h - radius}`,
		`L ${x} ${y + radius}`,
		`Q ${x} ${y} ${x + radius} ${y}`,
		'Z',
	].join(' ');
}

function blobPoints(cx, cy, rx, ry, waves, amp, phase) {
	const n = 48;
	const pts = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2 + phase;
		const w = 1 + (amp / rx) * Math.sin(a * waves);
		pts.push([cx + rx * w * Math.cos(a), cy + ry * w * Math.sin(a)]);
	}
	return pts;
}

function drawableToSvg(drawable) {
	const o = drawable.options;
	const parts = [];
	for (const set of drawable.sets) {
		const d = gen.opsToPath(set, 2);
		if (set.type === 'fillPath') {
			parts.push(`<path d="${d}" fill="${o.fill}" stroke="none"/>`);
		} else if (set.type === 'fillSketch') {
			const weight = o.fillWeight < 0 ? o.strokeWidth / 2 : o.fillWeight;
			parts.push(
				`<path d="${d}" fill="none" stroke="${o.fill}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`,
			);
		} else {
			const dash = o.strokeLineDash
				? ` stroke-dasharray="${o.strokeLineDash.join(' ')}"`
				: '';
			const offset =
				o.strokeLineDashOffset != null
					? ` stroke-dashoffset="${o.strokeLineDashOffset}"`
					: '';
			parts.push(
				`<path d="${d}" fill="none" stroke="${o.stroke}" stroke-width="${o.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dash}${offset}/>`,
			);
		}
	}
	return parts.join('');
}

function wrap(svg, extra = {}) {
	if (extra.transform) {
		return `<g transform="${extra.transform}">${svg}</g>`;
	}
	return svg;
}

const base = (opts = {}) => ({
	stroke: opts.stroke ?? 'var(--text-color)',
	strokeWidth: opts.strokeWidth ?? 1.35,
	fill: opts.fill ?? 'none',
	fillStyle: opts.fillStyle ?? (opts.fill && opts.fill !== 'none' ? 'solid' : 'solid'),
	roughness: opts.roughness ?? 1.12,
	bowing: opts.bowing ?? 0.85,
	seed: opts.seed ?? 1,
	hachureGap: opts.hachureGap ?? 5.5,
	hachureAngle: opts.hachureAngle ?? -38,
	fillWeight: opts.fillWeight ?? 0.55,
	strokeLineDash: opts.dash,
	disableMultiStroke: opts.disableMultiStroke ?? false,
});

export function sketchRect(x, y, w, h, opts = {}) {
	return wrap(drawableToSvg(gen.rectangle(x, y, w, h, base(opts))), opts);
}

export function sketchRoundRect(x, y, w, h, r, opts = {}) {
	return wrap(drawableToSvg(gen.path(roundedRectPath(x, y, w, h, r), base(opts))), opts);
}

export function sketchEllipse(cx, cy, w, h, opts = {}) {
	return wrap(drawableToSvg(gen.ellipse(cx, cy, w, h, base(opts))), opts);
}

export function sketchCircle(cx, cy, d, opts = {}) {
	return wrap(drawableToSvg(gen.circle(cx, cy, d, base(opts))), opts);
}

export function sketchLine(x1, y1, x2, y2, opts = {}) {
	return wrap(drawableToSvg(gen.line(x1, y1, x2, y2, base(opts))), opts);
}

export function sketchPath(d, opts = {}) {
	return wrap(drawableToSvg(gen.path(d, base(opts))), opts);
}

export function sketchPolygon(points, opts = {}) {
	return wrap(drawableToSvg(gen.polygon(points, base(opts))), opts);
}

export function sketchCurve(points, opts = {}) {
	return wrap(drawableToSvg(gen.curve(points, base(opts))), opts);
}

export function sketchBlob(cx, cy, rx, ry, opts = {}) {
	const pts = blobPoints(cx, cy, rx, ry, opts.waves ?? 5, opts.amp ?? 5, opts.phase ?? 0.4);
	return sketchPolygon(pts, opts);
}

export function sketchArrow(x1, y1, x2, y2, opts = {}) {
	const bulge = opts.bulge ?? 0;
	const mx = (x1 + x2) / 2 + bulge;
	const my = (y1 + y2) / 2 + (opts.bulgeY ?? 0);
	const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
	const stroke = opts.stroke ?? 'var(--text-muted)';
	const seed = opts.seed ?? 1;
	const path = sketchPath(d, {
		stroke,
		strokeWidth: opts.strokeWidth ?? 1.25,
		seed,
		fill: 'none',
		roughness: 0.95,
	});
	const angle = Math.atan2(y2 - my, x2 - mx);
	const head = opts.head ?? 7.5;
	const left = [
		x2 - head * Math.cos(angle - 0.42),
		y2 - head * Math.sin(angle - 0.42),
	];
	const right = [
		x2 - head * Math.cos(angle + 0.42),
		y2 - head * Math.sin(angle + 0.42),
	];
	const tip = sketchPolygon(
		[
			[x2, y2],
			left,
			right,
		],
		{
			stroke,
			fill: stroke,
			fillStyle: 'solid',
			strokeWidth: 1,
			seed: seed + 1,
			roughness: 0.55,
			disableMultiStroke: true,
		},
	);
	return path + tip;
}

export function label(x, y, content, opts = {}) {
	const {
		size = 13,
		weight = 400,
		fill = 'var(--text-color)',
		anchor = 'middle',
		baseline = 'central',
	} = opts;
	return `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="${baseline}" fill="${fill}" font-size="${size}" font-weight="${weight}">${content}</text>`;
}

const ICON_STROKE = '1.35';

function iconGroup(x, y, color, inner) {
	return `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="${ICON_STROKE}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}

export const icons = {
	yarn(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<ellipse cx="-0.6" cy="-0.4" rx="6.4" ry="4.6" transform="rotate(-28 -0.6 -0.4)"/>
			<ellipse cx="1.2" cy="0.8" rx="5.8" ry="4.2" transform="rotate(38 1.2 0.8)"/>
			<ellipse cx="0" cy="0.2" rx="4.4" ry="6.2" transform="rotate(-58 0 0.2)"/>`,
		);
	},
	spark(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<path d="M0,-7.6 L1.05,-1.2 L7.6,0 L1.05,1.2 L0,7.6 L-1.05,1.2 L-7.6,0 L-1.05,-1.2 Z"/>`,
		);
	},
	lens(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<circle cx="-1.8" cy="-2" r="5.8"/>
			<path d="M2.4,2.4 L8,8"/>`,
		);
	},
	compass(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<circle cx="0" cy="0" r="7.8"/>
			<path d="M0,-6.6 L1.3,0 L0,6.6 L-1.3,0 Z" fill="${color}"/>
			<path d="M-6.6,0 L0,1.3 L6.6,0 L0,-1.3 Z"/>
			<circle cx="0" cy="0" r="1.35" fill="var(--bg-color)" stroke="${color}"/>`,
		);
	},
	lock(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<rect x="-4.8" y="0" width="9.6" height="7.6" rx="1.5"/>
			<path d="M-2.8,0 V-3.2 C-2.8,-5.6 -1,-7 0,-7 C1,-7 2.8,-5.6 2.8,-3.2 V0"/>
			<circle cx="0" cy="3.6" r="1.1" fill="${color}" stroke="none"/>`,
		);
	},
	breeze(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<path d="M-10.2,-5 Q-2,-10 4,-5 Q8.4,-2.4 10.2,-6.2"/>
			<path d="M-10,0.2 Q-1.4,-4.6 4.6,0.4 Q9,3.2 10.4,-0.8"/>
			<path d="M-10.2,5.4 Q-2.2,0.8 4.2,5.6 Q8.6,8.2 10,4.4"/>`,
		);
	},
	shield(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<path d="M0,-8.4 L7.4,-5 V1 C7.4,5.6 3.8,8.6 0,9.4 C-3.8,8.6 -7.4,5.6 -7.4,1 V-5 Z"/>`,
		);
	},
	blueprint(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<path d="M-7.4,-7.2 H4.2 L8.2,-3.2 V7.6 H-7.4 Z"/>
			<path d="M4.2,-7.2 V-3.2 H8.2"/>
			<path d="M-4.6,-3.2 H3.2 M-4.6,0.2 H3.2 M-4.6,3.6 H1.2"/>
			<path d="M-4.6,-3.2 V5.2"/>`,
		);
	},
	breaker(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<path d="M0,-8.2 L7.2,-4.8 V1.2 C7.2,5.6 3.6,8.6 0,9.4 C-3.6,8.6 -7.2,5.6 -7.2,1.2 V-4.8 Z"/>
			<path d="M-3.2,0.4 H-0.4"/>
			<path d="M2.2,2.4 H3.6"/>
			<path d="M-0.4,0.4 L2.6,2.6"/>`,
		);
	},
	key(x, y, color) {
		return iconGroup(
			x,
			y,
			color,
			`<circle cx="-5.4" cy="0" r="4.4"/>
			<circle cx="-5.4" cy="0" r="1.5"/>
			<path d="M-1,0 H10"/>
			<path d="M6.4,0 V4.2 H8.4"/>
			<path d="M8.8,0 V2.8"/>`,
		);
	},
};

export const PALETTE_CSS = `
	text {
		font-family: 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Source Han Sans SC',
			'WenQuanYi Micro Hei', 'Microsoft YaHei', system-ui, sans-serif;
	}
	:root {
		--d-amber: #c17a48;
		--d-forest: #3d5c4c;
		--d-slate: #4d5f8a;
		--d-ochre: #c47d52;
		--d-coral: #c56d5e;
	}
	html[data-theme='dark'] {
		--d-amber: #e0a070;
		--d-forest: #9bb8a8;
		--d-slate: #9aadd4;
		--d-ochre: #e0a078;
		--d-coral: #e09080;
	}
`;

export function svgShell({ viewBox, titleId, descId, title, desc, body }) {
	const [w, h] = viewBox.replace('0 0 ', '').split(' ').map(Number);
	const grid = `${titleId}-grid`;
	const grain = `${titleId}-grain`;
	return `<svg viewBox="${viewBox}" role="img" aria-labelledby="${titleId} ${descId}" xmlns="http://www.w3.org/2000/svg">
<title id="${titleId}">${title}</title>
<desc id="${descId}">${desc}</desc>
<style>${PALETTE_CSS}
</style>
<defs>
	<pattern id="${grid}" width="14" height="14" patternUnits="userSpaceOnUse">
		<circle cx="1.1" cy="1.1" r="0.7" fill="var(--d-amber)" fill-opacity="0.22"/>
	</pattern>
	<filter id="${grain}" x="0" y="0" width="100%" height="100%">
		<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="n"/>
		<feColorMatrix type="saturate" values="0"/>
		<feComponentTransfer>
			<feFuncA type="table" tableValues="0 0.04"/>
		</feComponentTransfer>
	</filter>
</defs>
<rect width="${w}" height="${h}" fill="var(--bg-color)"/>
<rect width="${w}" height="${h}" fill="url(#${grid})"/>
<rect width="${w}" height="${h}" filter="url(#${grain})"/>
${body}
</svg>
`;
}
