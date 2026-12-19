/** Anti-bot / rate-limit: the source may exist, but this checker cannot read it. */
export function isSoftBlockStatus(status) {
	return status === 403 || status === 429;
}

/** Retry these before classifying the final result. */
export function isRetryableStatus(status) {
	return status === 429 || status >= 500;
}

/**
 * Classify a finished HTTP status after retries.
 * @returns {'ok' | 'warn' | 'fail'}
 */
export function classifyClippingStatus(status) {
	if (status >= 200 && status < 300) return 'ok';
	// 403/429: anti-bot / rate-limit. 5xx: transient origin errors.
	if (isSoftBlockStatus(status) || status >= 500) return 'warn';
	return 'fail';
}
