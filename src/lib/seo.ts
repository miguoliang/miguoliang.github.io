import { author } from './site';
import { defaultLocale, t, type Locale } from './i18n';

type ArticleJsonLdInput = {
	title: string;
	description: string;
	url: string;
	author?: string;
	siteUrl: string | URL;
	image?: string;
	locale?: Locale;
};

export function buildArticleJsonLd({
	title,
	description,
	url,
	author: authorName,
	siteUrl,
	image,
	locale = defaultLocale,
}: ArticleJsonLdInput) {
	const site = String(siteUrl);
	const copy = t(locale);
	const data: Record<string, unknown> = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: title,
		name: title,
		description,
		url,
		inLanguage: copy.inLanguage,
		mainEntityOfPage: {
			'@type': 'WebPage',
			'@id': url,
		},
		publisher: {
			'@type': 'Person',
			name: author.nameZh,
			alternateName: author.name,
			url: site,
		},
	};

	if (authorName) {
		data.author = { '@type': 'Person', name: authorName };
	}

	if (image) {
		data.image = image;
	}

	return data;
}
