import { resolve } from "node:path";

import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

const generatedContentPublicDir = resolve(
  process.cwd(),
  ".generated/content-public",
);

export default defineNuxtConfig({
  compatibilityDate: "2026-03-19",
  modules: ["@nuxt/content", "@nuxtjs/tailwindcss"],
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    public: {
      siteName: "夏的个人博客",
      siteDescription:
        "一个关于技术、笔记与随想的个人博客，基于 Nuxt Content 构建。",
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || "",
    },
  },
  content: {
    experimental: {
      sqliteConnector: "native",
    },
    build: {
      markdown: {
        remarkPlugins: {
          "remark-math": remarkMath,
        },
        rehypePlugins: {
          "rehype-katex": rehypeKatex,
        },
      },
    },
  },
  tailwindcss: {
    viewer: false,
  },
  mdc: {
    highlight: {
      // Keep the default bundled languages and add C++ so fenced `cpp` / `c++`
      // blocks do not fall back to plain text.
      preload: ["cpp"],
    },
  },
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || "/",
    pageTransition: {
      name: "page",
      mode: "out-in",
    },
  },
  nitro: {
    preset: "static",
    publicAssets: [
      {
        dir: generatedContentPublicDir,
        baseURL: "/",
        maxAge: 60 * 60 * 24 * 30,
      },
    ],
    prerender: {
      routes: ["/robots.txt", "/sitemap.xml", "/codex-2026"],
    },
  },
});
