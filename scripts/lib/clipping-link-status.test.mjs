import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	classifyClippingStatus,
	isRetryableStatus,
	isSoftBlockStatus,
} from './clipping-link-status.mjs';

test('403 and 429 are soft blocks that warn, not fail', () => {
	assert.equal(isSoftBlockStatus(403), true);
	assert.equal(isSoftBlockStatus(429), true);
	assert.equal(classifyClippingStatus(403), 'warn');
	assert.equal(classifyClippingStatus(429), 'warn');
});

test('real broken links still fail', () => {
	assert.equal(classifyClippingStatus(400), 'fail');
	assert.equal(classifyClippingStatus(404), 'fail');
	assert.equal(classifyClippingStatus(410), 'fail');
	assert.equal(isSoftBlockStatus(404), false);
	assert.equal(isSoftBlockStatus(410), false);
});

test('2xx is ok; 5xx warns as a transient origin error', () => {
	assert.equal(classifyClippingStatus(200), 'ok');
	assert.equal(classifyClippingStatus(204), 'ok');
	assert.equal(classifyClippingStatus(500), 'warn');
	assert.equal(classifyClippingStatus(502), 'warn');
	assert.equal(classifyClippingStatus(503), 'warn');
});

test('only 429 and 5xx are retried', () => {
	assert.equal(isRetryableStatus(429), true);
	assert.equal(isRetryableStatus(500), true);
	assert.equal(isRetryableStatus(403), false);
	assert.equal(isRetryableStatus(404), false);
	assert.equal(isRetryableStatus(200), false);
});
