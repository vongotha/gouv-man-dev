import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const publicationSchema = z.object({
  title: z.string().min(1),
  date: z.coerce.date(),
  officialDate: z.string().optional().default(''),
  category: z.string().min(1),
  description: z.string().min(1),
  image: z.string().min(1),
  imageAlt: z.string().min(1),
  readingTime: z.string().min(1),
  featured: z.boolean().default(false),
  gallery: z
    .array(
      z.object({
        image: z.string().min(1),
        imageAlt: z.string().min(1),
      }),
    )
    .default([]),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

const reportSchema = z.object({
  title: z.string().min(1),
  date: z.coerce.date(),
  category: z.string().min(1),
  description: z.string().min(1),
  file: z
    .string()
    .regex(/^\/rapports\/[^/]+\.pdf$/i, 'Le fichier doit être un PDF placé dans /rapports.'),
  pages: z.number().int().positive().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export const collections = {
  actualites: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/actualites' }),
    schema: publicationSchema,
  }),
  communiques: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/communiques' }),
    schema: publicationSchema,
  }),
  rapports: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/rapports' }),
    schema: reportSchema,
  }),
};
