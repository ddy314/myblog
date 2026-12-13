<script setup lang="ts">
import type { PostItem } from "~/utils/posts";
import { resolvePostPath, sortPosts } from "~/utils/posts";

const route = useRoute();

const { data: allPosts } = await useAsyncData("all-posts-nav", async () => {
  const result = await queryCollection("posts")
    .select("title", "date", "path")
    .all();
  return sortPosts((result ?? []) as PostItem[]);
});

const layoutPostIndex = computed(() => {
  const path = normalizeRoutePath(route.path);
  if (!path.startsWith("/posts/") || !allPosts.value) return 1;
  const idx = allPosts.value.findIndex(
    (p) => normalizeRoutePath(resolvePostPath(p)) === path,
  );
  return idx >= 0 ? idx + 1 : 1;
});

watchEffect(() => {
  const path = normalizeRoutePath(route.path);
  if (path.startsWith("/posts/")) {
    setActivePostIndex(layoutPostIndex.value);
  } else {
    setActivePostIndex(null);
  }
});

const { zone } = useRouteZone(layoutPostIndex);
</script>

<template>
  <div
    class="min-h-screen bg-paper text-ink"
    :style="{ '--zone-color': zone.color }"
  >
    <div class="signal-line" aria-hidden="true" />
    <SiteHeaderBar />

    <!-- Zone stripe — left edge vertical line -->
    <div class="zone-stripe" aria-hidden="true" />

    <main class="pb-20 pt-10 md:pb-24 md:pt-14">
      <div class="site-shell">
        <slot />
      </div>
    </main>

    <SiteFooterBar />
    <SiteCommandPalette />
    <SiteImageLightbox />
    <SiteBackToTop />
    <SiteToastHost />
  </div>
</template>
