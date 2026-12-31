import { getCollection, type CollectionEntry } from 'astro:content';

export type HandbookCollection = 'principles' | 'cases' | 'notes';
export type HandbookEntry<C extends HandbookCollection = HandbookCollection> = CollectionEntry<C>;

export function sortByOrder<T extends { data: { order: number; title: string } }>(entries: T[]): T[] {
	return [...entries].sort(
		(a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'zh-CN'),
	);
}

export async function getPrinciples() {
	return sortByOrder(await getCollection('principles'));
}

export async function getCases() {
	return sortByOrder(await getCollection('cases'));
}

export async function getNotes() {
	return sortByOrder(await getCollection('notes'));
}

export function entryPath(collection: HandbookCollection, id: string) {
	return `/${collection}/${id}`;
}
