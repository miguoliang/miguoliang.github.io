type ArticleJsonLdInput = {
	title: string;
	description: string;
	url: string;
	author?: string;
	siteUrl: string | URL;
	image?: string;
};

export function buildArticleJsonLd({
	title,
	description,
	url,
	author,
	siteUrl,
	image,
}: ArticleJsonLdInput) {
	const site = String(siteUrl);
	const data: Record<string, unknown> = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: title,
		name: title,
		description,
		url,
		inLanguage: 'zh-CN',
		mainEntityOfPage: {
			'@type': 'WebPage',
			'@id': url,
		},
		publisher: {
			'@type': 'Person',
			name: '米国梁',
			alternateName: 'Mi Guoliang',
			url: site,
		},
	};

	if (author) {
		data.author = { '@type': 'Person', name: author };
	}

	if (image) {
		data.image = image;
	}

	return data;
}
