import {
	defaultLocale,
	localizedPath,
	t,
	type Locale,
} from './i18n';

export const author = {
	name: 'Mi Guoliang',
	nameZh: '米国梁',
	email: 'boymgl@qq.com',
	github: 'https://github.com/miguoliang',
};

export const siteName = t(defaultLocale).siteName;
export const slogan = t(defaultLocale).slogan;
export const profileDescription = t(defaultLocale).profileDescription;

export const navItems = [
	{ href: '/principles', label: t(defaultLocale).navPrinciples },
	{ href: '/cases', label: t(defaultLocale).navCases },
	{ href: '/about', label: t(defaultLocale).navAbout },
] as const;

export function buildPersonJsonLd(siteUrl: string | URL, locale: Locale = defaultLocale) {
	const site = String(siteUrl).replace(/\/$/, '');
	const copy = t(locale);
	const about = localizedPath(locale, '/about');
	return {
		'@type': 'Person',
		name: author.name,
		alternateName: author.nameZh,
		url: `${site}${about.endsWith('/') ? about : `${about}/`}`,
		jobTitle: copy.slogan,
		description: copy.profileDescription,
		email: author.email,
		sameAs: [author.github],
	};
}
