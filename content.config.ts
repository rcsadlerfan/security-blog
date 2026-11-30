import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: 'blog/*.md',
      schema: z.object({
        date: z.string(),
        summary: z.string(),
        category: z.string().default('General'),
        tags: z.array(z.string()).default([]),
        technologies: z.array(z.string()).default([]),
        links: z.array(z.object({ label: z.string(), to: z.string() })).default([]),
        pinned: z.boolean().default(false),
        draft: z.boolean().default(false)
      })
    })
  }
})
