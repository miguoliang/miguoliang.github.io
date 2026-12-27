export const siteName = 'AI 网摘';
export const slogan = '静态归档 · 2026.09–12';
export const profileDescription =
	'米国梁的个人技术档案。AI 网摘日刊已于 2026-12-27 停止更新，历史内容保留为静态归档。';
export const archiveClosedOn = '2026-12-27';
export const archiveRangeLabel = '2026.09–2026.12';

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
	{
		slug: 'customer-email-agent',
		href: 'https://github.com/miguoliang/customer-email-agent',
		title: 'customer-email-agent',
		label: '客户邮件分拣智能体',
		description:
			'TypeScript Agent 循环处理企业客户邮件：schema 校验的工具执行、人在回路护栏与离线评测；回复起草后不发送，等人工确认。',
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
