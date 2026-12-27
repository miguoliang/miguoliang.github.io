import rss from '@astrojs/rss';
import { getAllClippings } from '../lib/clippings';

export async function GET(context) {
	const clippings = await getAllClippings();

	return rss({
		title: 'AI 网摘',
		description: '米国梁的个人技术档案。AI 网摘日刊已于 2026-12-27 停止更新，历史内容保留为静态归档。',
		site: context.site,
		items: clippings.map((clip) => ({
			title: clip.data.title,
			pubDate: clip.data.pubDate,
			description: clip.data.description,
			link: `/clip/${clip.slug}/`,
			categories: clip.data.tags,
		})),
		customData: `<language>zh-cn</language>`,
	});
}
