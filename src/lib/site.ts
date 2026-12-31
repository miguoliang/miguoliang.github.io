export const siteName = '米国梁';
export const slogan = '从 2009 年起做技术架构 · 接手老系统、从 0 到 1 重建';
export const profileDescription =
	'这个站点不是按时间流更新的博客，而是我用来沉淀工程原则、系统分析方法与真实案例的个人手册。我不擅长写长篇大论，只留下在真实项目里反复验证过的判断与结论。';

export const author = {
	name: 'Mi Guoliang',
	nameZh: '米国梁',
	role: slogan,
	email: 'boymgl@qq.com',
	github: 'https://github.com/miguoliang',
};

export const navItems = [
	{ href: '/principles', label: '方法论' },
	{ href: '/cases', label: '案例库' },
	{ href: '/notes', label: '拆解' },
	{ href: '/about', label: '关于' },
] as const;

export function buildPersonJsonLd(siteUrl: string | URL) {
	const site = String(siteUrl).replace(/\/$/, '');
	return {
		'@type': 'Person',
		name: author.name,
		alternateName: author.nameZh,
		url: `${site}/about/`,
		jobTitle: author.role,
		description: profileDescription,
		email: author.email,
		sameAs: [author.github],
	};
}
