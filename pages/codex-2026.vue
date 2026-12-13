<script setup lang="ts">
import { joinSiteUrl } from "~/utils/seo";

const route = useRoute();
const config = useRuntimeConfig();

const description =
  "2026 与 CodeX 的 117.9 亿 Token 年度报告与完整年度周报（北京时间 UTC+8），涵盖核心话题、表达指纹、昼夜节律、四大趋势拐点与 43 周编年史。";
const canonicalUrl = joinSiteUrl(
  config.public.siteUrl,
  route.path,
  config.app.baseURL,
);
const socialImage = joinSiteUrl(
  config.public.siteUrl,
  "/images/profile/avatar.jpg",
  config.app.baseURL,
);

useHead({
  link: canonicalUrl
    ? [
        {
          rel: "canonical",
          href: canonicalUrl,
        },
      ]
    : [],
});

useSeoMeta({
  title: "2026 CodeX 年度报告",
  description,
  ogTitle: `2026 CodeX 年度报告 | ${config.public.siteName}`,
  ogDescription: description,
  ogType: "article",
  ogUrl: canonicalUrl || undefined,
  ogImage: socialImage || undefined,
  twitterTitle: `2026 CodeX 年度报告 | ${config.public.siteName}`,
  twitterDescription: description,
  twitterImage: socialImage || undefined,
});
</script>

<template>
  <CodexBlogView />
</template>
