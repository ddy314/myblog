<script setup lang="ts">
const config = useRuntimeConfig();
const assetPath = useAssetPath();

useHead({
  htmlAttrs: {
    lang: "zh-CN",
  },
  link: [
    {
      rel: "icon",
      type: "image/svg+xml",
      href: assetPath("/images/avatar.svg"),
    },
  ],
  titleTemplate: (titleChunk) => {
    if (!titleChunk) {
      return config.public.siteName;
    }

    return `${titleChunk} | ${config.public.siteName}`;
  },
});

useSeoMeta({
  applicationName: config.public.siteName,
  ogSiteName: config.public.siteName,
  ogLocale: "zh_CN",
  twitterCard: "summary_large_image",
});
</script>

<template>
  <NuxtLoadingIndicator color="var(--zone-color)" :height="2" :throttle="180" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
