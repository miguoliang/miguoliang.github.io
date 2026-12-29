import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale, localizedPath, type Locale } from './i18n';

export type HandbookCollection = 'principles' | 'cases';
export type HandbookEntry<C extends HandbookCollection = HandbookCollection> = CollectionEntry<C>;

export function sortByOrder<T extends { data: { order: number; title: string } }>(
	entries: T[],
	locale: Locale = defaultLocale,
): T[] {
	const collator = locale === 'en' ? 'en' : 'zh-CN';
	return [...entries].sort(
		(a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, collator),
	);
}

export async function getPrinciples(locale: Locale = defaultLocale) {
	if (locale === 'en') {
		return sortByOrder(await getCollection('principlesEn'), locale);
	}
	return sortByOrder(await getCollection('principles'), locale);
}

export async function getCases(locale: Locale = defaultLocale) {
	if (locale === 'en') {
		return sortByOrder(await getCollection('casesEn'), locale);
	}
	return sortByOrder(await getCollection('cases'), locale);
}

export function entryPath(collection: HandbookCollection, id: string, locale: Locale = defaultLocale) {
	return localizedPath(locale, `/${collection}/${id}`);
}

export async function staticPathsFor(collection: HandbookCollection) {
	const entries = await getCollection(collection);
	return entries.map((entry) => ({
		params: { slug: entry.id },
	}));
}

export async function loadEntry(collection: HandbookCollection, slug: string, locale: Locale) {
	const entries =
		collection === 'principles' ? await getPrinciples(locale) : await getCases(locale);
	const entry = entries.find((item) => item.id === slug);
	if (!entry) {
		throw new Error(`Missing ${locale} ${collection}/${slug}`);
	}
	return entry;
}
