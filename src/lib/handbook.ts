import { getCollection, type CollectionEntry } from 'astro:content';

export type HandbookCollection = 'principles' | 'cases';
export type HandbookEntry<C extends HandbookCollection = HandbookCollection> = CollectionEntry<C>;
export type CaseKind = CollectionEntry<'cases'>['data']['kind'];

export const CASE_KIND_LABEL: Record<CaseKind, string> = {
	personal: '个人案例',
	'open-source': '开源项目',
};

export type ListItem = {
	href: string;
	title: string;
	summary: string;
	featuredDiagram?: string;
	kind?: CaseKind;
};

export function sortByOrder<T extends { data: { order: number; title: string } }>(entries: T[]): T[] {
	return [...entries].sort(
		(a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'zh-CN'),
	);
}

export function featuredDiagramSrc(slug: string, theme: 'light' | 'dark') {
	return `/images/diagrams/${slug}-${theme}.webp`;
}

export function toListItem<C extends HandbookCollection>(collection: C, entry: CollectionEntry<C>): ListItem {
	return {
		href: entryPath(collection, entry.id),
		title: entry.data.title,
		summary: entry.data.summary,
		featuredDiagram: entry.data.featuredDiagram,
		kind: 'kind' in entry.data ? entry.data.kind : undefined,
	};
}

export async function getPrinciples() {
	return sortByOrder(await getCollection('principles'));
}

export async function getCases() {
	return sortByOrder(await getCollection('cases'));
}

export function groupCasesByKind(entries: CollectionEntry<'cases'>[]) {
	return {
		personal: entries.filter((entry) => entry.data.kind === 'personal'),
		openSource: entries.filter((entry) => entry.data.kind === 'open-source'),
	};
}

export function entryPath(collection: HandbookCollection, id: string) {
	return `/${collection}/${id}`;
}
