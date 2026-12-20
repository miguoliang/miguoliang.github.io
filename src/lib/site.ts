export const siteName = 'AI 网摘';
export const slogan = '应用技巧 · 行业趋势';
export const profileDescription =
	'精选 AI 应用技巧与行业趋势。每日日刊，不含学术论文。';

export const author = {
	name: 'Mi Guoliang',
	nameZh: '米国梁',
	role: '生产级 Agent 架构 & AI-Native 研发提效',
	github: 'https://github.com/miguoliang',
	summary:
		'把多 Agent 编排做成可恢复、可审计的生产路径，也把 AI 写进研发流水线的规则、门禁与度量。',
};

export const flagshipProjects = [
	{
		slug: 'enterprise-agent-runtime',
		href: 'https://github.com/miguoliang/enterprise-agent-runtime',
		title: 'enterprise-agent-runtime',
		label: '生产级企业智能体平台',
		description:
			'LangGraph 多 Agent 编排与断点续传、MCP 工具层与 RBAC/人工审批、BM25+向量混合检索与评测、统一模型网关与可观测。',
	},
	{
		slug: 'ai-dev-efficiency-kit',
		href: 'https://github.com/miguoliang/ai-dev-efficiency-kit',
		title: 'ai-dev-efficiency-kit',
		label: 'AI-Native 研发提效套件',
		description:
			'Cursor/Claude Code Rules & Skills、自动化 AI Code Review 质量门禁、代码仓增量 RAG、YAML AI 决策工作流、AIOps 与 Token ROI 度量。',
	},
] as const;

export function buildPersonJsonLd(siteUrl: string | URL) {
	const site = String(siteUrl).replace(/\/$/, '');
	return {
		'@type': 'Person',
		name: author.name,
		alternateName: author.nameZh,
		url: `${site}/about/`,
		jobTitle: author.role,
		description: author.summary,
		sameAs: [author.github, ...flagshipProjects.map((project) => project.href)],
	};
}
