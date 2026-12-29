export const locales = ['zh-CN', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'zh-CN';

export function isLocale(value: string | undefined): value is Locale {
	return value === 'zh-CN' || value === 'en';
}

export function getLocale(astro: { currentLocale?: string; url: URL }): Locale {
	if (astro.currentLocale === 'en') return 'en';
	if (astro.currentLocale === 'zh-CN') return 'zh-CN';
	const path = astro.url.pathname;
	if (path === '/en' || path.startsWith('/en/')) return 'en';
	return 'zh-CN';
}

/** Path without a trailing slash, except `/`. */
export function normalizePath(pathname: string): string {
	const clean = pathname.replace(/\/+/g, '/').replace(/\/+$/, '');
	return clean || '/';
}

/** The unprefixed handbook path (`/`, `/principles`, `/about`, …). */
export function unlocalizedPath(pathname: string): string {
	const clean = normalizePath(pathname);
	if (clean === '/en') return '/';
	if (clean.startsWith('/en/')) return clean.slice(3) || '/';
	return clean;
}

export function localizedPath(locale: Locale, pathname: string): string {
	const path = unlocalizedPath(pathname);
	if (locale === 'en') {
		return path === '/' ? '/en/' : `/en${path}`;
	}
	return path;
}

/** Directory paths end in `/`, matching Astro's canonical URLs. Files keep their extension. */
export function withTrailingSlash(pathname: string): string {
	if (pathname === '/') return '/';
	if (/\.[a-z0-9]+$/i.test(pathname)) return pathname;
	return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function siblingLocale(locale: Locale): Locale {
	return locale === 'en' ? 'zh-CN' : 'en';
}

export function siblingPath(pathname: string): string {
	const locale = normalizePath(pathname) === '/en' || pathname.startsWith('/en/') ? 'en' : 'zh-CN';
	return localizedPath(siblingLocale(locale), pathname);
}

export function isHomePath(pathname: string): boolean {
	const clean = normalizePath(pathname);
	return clean === '/' || clean === '/en';
}

export const ui = {
	'zh-CN': {
		siteName: '米国梁',
		htmlLang: 'zh-CN',
		ogLocale: 'zh_CN',
		inLanguage: 'zh-CN',
		slogan: '17 年系统架构 · 接手老系统、从 0 到 1 重建',
		profileDescription:
			'这个站点不是按时间流更新的博客，而是我用来沉淀工程原则、系统分析方法与真实案例的个人手册。我不擅长写长篇大论，只留下在真实项目里反复验证过的判断与结论。',
		skipToContent: '跳到正文',
		navAria: '主导航',
		navPrinciples: '方法论',
		navCases: '案例库',
		navAbout: '关于',
		langSwitch: 'EN',
		langSwitchAria: 'Switch to English',
		themeToDark: '切换深色模式',
		themeToLight: '切换浅色模式',
		footerAria: '页脚',
		homeKicker: '个人工程手册',
		homeAbout: '关于米国梁',
		principlesKicker: '方法论',
		principlesTitle: '方法论',
		principlesH1: '先想正确形态，再看现状问题',
		principlesLede: '先立出正确形态作为参照，再回头看现状。',
		casesKicker: '案例库',
		casesTitle: '案例库',
		casesH1: '真实项目里，原则是怎么落地的',
		casesLede: '只留下在真实项目里反复验证过的判断与结论。',
		aboutTitle: '关于',
		notFoundTitle: '未找到',
		notFoundDescription: '这个地址没有对应的手册条目。',
		notFoundH1: '没有这篇。',
		notFoundHome: '首页',
	},
	en: {
		siteName: 'Mi Guoliang',
		htmlLang: 'en',
		ogLocale: 'en_US',
		inLanguage: 'en',
		slogan: '17 years of systems architecture · taking over legacy systems, rebuilding from scratch',
		profileDescription:
			'This is not a blog that updates in chronological order. I use this site as a personal handbook: engineering principles, ways of looking at systems, and cases from real work. I am not good at writing at length. What I leave here are judgments I have tested again and again in actual projects.',
		skipToContent: 'Skip to content',
		navAria: 'Main',
		navPrinciples: 'Principles',
		navCases: 'Cases',
		navAbout: 'About',
		langSwitch: '中文',
		langSwitchAria: '切换到中文',
		themeToDark: 'Switch to dark mode',
		themeToLight: 'Switch to light mode',
		footerAria: 'Footer',
		homeKicker: 'Personal engineering handbook',
		homeAbout: 'About Mi Guoliang',
		principlesKicker: 'Principles',
		principlesTitle: 'Principles',
		principlesH1: 'Get the right shape first, then look at what is wrong',
		principlesLede: 'First set down the right shape as a reference, then look back at the present.',
		casesKicker: 'Cases',
		casesTitle: 'Cases',
		casesH1: 'How the principles land in real projects',
		casesLede: 'I only keep the judgments and conclusions that have been tested again and again in real projects.',
		aboutTitle: 'About',
		notFoundTitle: 'Not found',
		notFoundDescription: 'There is no handbook entry at this address.',
		notFoundH1: "This page isn't here.",
		notFoundHome: 'Home',
	},
} as const;

export type UiCopy = (typeof ui)[Locale];

export function t(locale: Locale): UiCopy {
	return ui[locale];
}

export function navItemsFor(locale: Locale) {
	const copy = t(locale);
	return [
		{ href: localizedPath(locale, '/principles'), label: copy.navPrinciples },
		{ href: localizedPath(locale, '/cases'), label: copy.navCases },
		{ href: localizedPath(locale, '/about'), label: copy.navAbout },
	] as const;
}
