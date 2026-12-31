import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const caseKindSchema = z.enum(['personal', 'open-source']);

const entrySchema = z.object({
	title: z.string(),
	summary: z.string(),
	order: z.number(),
	featuredDiagram: z.string().min(1).optional(),
});

const caseSchema = entrySchema.extend({
	kind: caseKindSchema,
});

const principles = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/principles' }),
	schema: entrySchema,
});

const cases = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
	schema: caseSchema,
});

export const collections = {
	principles,
	cases,
};
