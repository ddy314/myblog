<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { joinSiteUrl } from "~/utils/seo";

definePageMeta({
  layout: "blank",
});

const { zone } = useRouteZone();
const route = useRoute();
const config = useRuntimeConfig();

const mode = ref<"blog" | "slop">("blog");

function applyBodyBackground(next: "blog" | "slop") {
  if (typeof document === "undefined") return;
  if (next === "slop") {
    document.documentElement.style.backgroundColor = "#06060A";
    document.body.style.backgroundColor = "#06060A";
  } else {
    document.documentElement.style.backgroundColor = "";
    document.body.style.backgroundColor = "";
  }
}

function switchMode(next: "blog" | "slop") {
  mode.value = next;
  applyBodyBackground(next);
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

onMounted(() => {
  const q = route.query.mode ?? route.query.style;
  if (q === "slop") {
    mode.value = "slop";
    applyBodyBackground("slop");
  }
});

onBeforeUnmount(() => {
  applyBodyBackground("blog");
});

const description =
  "2026 与 CodeX 的 117.9 亿 Token 年度报告与完整年度周报（北京时间 UTC+8）——支持在博客简洁留白模式与霓虹黑胶 AI-Slop 模式之间一键切换。";
const canonicalUrl = joinSiteUrl(config.public.siteUrl, route.path, config.app.baseURL);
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
  <div v-if="mode === 'blog'" class="min-h-screen bg-paper text-ink" :style="{ '--zone-color': zone.color }">
    <div class="signal-line" aria-hidden="true" />
    <SiteHeaderBar />
    <div class="zone-stripe" aria-hidden="true" />

    <main class="pb-20 pt-10 md:pb-24 md:pt-14">
      <div class="site-shell">
        <CodexBlogView @switch-slop="switchMode('slop')" />
      </div>
    </main>

    <SiteFooterBar />
  </div>

  <CodexSlopView v-else @switch-blog="switchMode('blog')" />
</template>
