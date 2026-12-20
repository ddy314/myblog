import { resolve } from "node:path";

import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const contentRoot =
  process.env.BLOG_CONTENT_DIR || resolve(process.cwd(), "../myblog-content");

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: "page",
      source: {
        cwd: contentRoot,
        include: "posts/**/index.md",
        prefix: "/posts",
      },
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        date: z.string(),
        tags: z.array(z.string()).min(1),
        cover: z.string().optional(),
        coverThumbnail: z.string().optional(),
        coverAlt: z.string().optional(),
        featured: z.boolean().optional(),
      }),
    }),
  },
});
