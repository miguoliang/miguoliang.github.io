import { createMarkdownProcessor } from '@astrojs/markdown-remark';

let processor: Awaited<ReturnType<typeof createMarkdownProcessor>> | null = null;

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

/** Turn ```mermaid fences into <pre class="mermaid"> for astro-mermaid client rendering. */
export function preprocessMermaid(markdown: string): string {
	return markdown.replace(/```mermaid\r?\n([\s\S]*?)```/g, (_, diagram) => {
		return `\n<pre class="mermaid">${escapeHtml(diagram.trim())}</pre>\n`;
	});
}

/** Add lazy-loading and a fallback alt on markdown images, without rewriting existing attrs. */
export function enhanceHtmlImages(html: string): string {
	return html.replace(/<img\b([^>]*)>/gi, (_full, attrs: string) => {
		let next = attrs;
		if (!/\balt\s*=/.test(next)) next += ' alt=""';
		if (!/\bloading\s*=/.test(next)) next += ' loading="lazy"';
		if (!/\bdecoding\s*=/.test(next)) next += ' decoding="async"';
		return `<img${next}>`;
	});
}

export async function renderMarkdown(content: string) {
	processor ??= await createMarkdownProcessor({});
	const result = await processor.render(preprocessMermaid(content));
	return { ...result, code: enhanceHtmlImages(result.code) };
}
