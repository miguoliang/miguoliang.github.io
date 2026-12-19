import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'check-clipping-links.mjs');

function clipping(url) {
	return `---\ntitle: "t"\nurl: "${url}"\n---\n`;
}

function startServer(routes) {
	return new Promise((resolve) => {
		const server = http.createServer((req, res) => {
			const status = routes[req.url] ?? 404;
			res.writeHead(status, { 'Content-Type': 'text/plain' });
			res.end(String(status));
		});
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			resolve({ server, origin: `http://127.0.0.1:${port}` });
		});
	});
}

function runChecker(dir) {
	return new Promise((resolve) => {
		const child = spawn(process.execPath, [script], {
			cwd: process.cwd(),
			env: { ...process.env, CLIPPINGS_DIR: dir },
			stdio: ['ignore', 'pipe', 'pipe'],
		});
		let stdout = '';
		let stderr = '';
		child.stdout.on('data', (chunk) => {
			stdout += chunk;
		});
		child.stderr.on('data', (chunk) => {
			stderr += chunk;
		});
		child.on('close', (code) => resolve({ code, stdout, stderr }));
	});
}

test('403 and 429 warn and exit 0; 404 still fails', async () => {
	const { server, origin } = await startServer({
		'/ok': 200,
		'/blocked': 403,
		'/limited': 429,
		'/gone': 404,
	});
	const dir = await mkdtemp(join(tmpdir(), 'clip-links-'));

	try {
		await writeFile(join(dir, 'ok.md'), clipping(`${origin}/ok`));
		await writeFile(join(dir, 'blocked.md'), clipping(`${origin}/blocked`));
		await writeFile(join(dir, 'limited.md'), clipping(`${origin}/limited`));

		const warned = await runChecker(dir);
		assert.equal(warned.code, 0);
		assert.match(warned.stderr, /WARN blocked\.md: 403 /);
		assert.match(warned.stderr, /WARN limited\.md: 429 /);
		assert.match(warned.stdout, /All 3 clipping links passed/);

		await writeFile(join(dir, 'gone.md'), clipping(`${origin}/gone`));
		const failed = await runChecker(dir);
		assert.equal(failed.code, 1);
		assert.match(failed.stderr, /gone\.md: 404 /);
		assert.match(failed.stderr, /Invalid clipping links/);
	} finally {
		server.close();
		await rm(dir, { recursive: true, force: true });
	}
});

test('missing url, invalid URL, and DNS errors fail', async () => {
	const dir = await mkdtemp(join(tmpdir(), 'clip-links-'));

	try {
		await writeFile(join(dir, 'missing.md'), '---\ntitle: "t"\n---\n');
		const missing = await runChecker(dir);
		assert.equal(missing.code, 1);
		assert.match(missing.stderr, /missing\.md: missing url in frontmatter/);

		await writeFile(join(dir, 'missing.md'), clipping('not-a-url'));
		const invalid = await runChecker(dir);
		assert.equal(invalid.code, 1);
		assert.match(invalid.stderr, /missing\.md: invalid URL not-a-url/);

		await writeFile(
			join(dir, 'missing.md'),
			clipping('https://this-host-does-not-exist.invalid/page'),
		);
		const dns = await runChecker(dir);
		assert.equal(dns.code, 1);
		assert.match(dns.stderr, /missing\.md: /);
		assert.match(dns.stderr, /this-host-does-not-exist\.invalid/);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
