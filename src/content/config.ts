import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const entrySchema = z.object({
	title: z.string(),
	summary: z.string(),
	order: z.number(),
});

const principles = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/principles' }),
	schema: entrySchema,
});

const cases = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
	schema: entrySchema,
});

const notes = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
	schema: entrySchema,
});

export const collections = {
	principles,
	cases,
	notes,
};
