<script setup lang="ts">
import type { PostItem } from "~/utils/posts";
import { resolvePostPath, sortPosts } from "~/utils/posts";

const route = useRoute();
const activePostIndex = useActivePostIndexState();

const layoutPostIndex = computed(() => {
  const path = normalizeRoutePath(route.path);
  if (!path.startsWith("/posts/") || !allPosts.value) return 1;
  const idx = allPosts.value.findIndex(
    (p) => normalizeRoutePath(resolvePostPath(p)) === path,
  );
  return idx >= 0 ? idx + 1 : 1;
});

const { zone } = useRouteZone(layoutPostIndex);

const { data: allPosts } = await useAsyncData("all-posts-nav", async () => {
  const result = await queryCollection("posts")
    .select("title", "description", "date", "tags", "cover", "coverThumbnail", "coverAlt", "featured", "path")
    .all();
  return sortPosts((result ?? []) as PostItem[]);
});

function syncPostIndex() {
  const path = normalizeRoutePath(route.path);
  activePostIndex.value = path.startsWith("/posts/")
    ? layoutPostIndex.value
    : null;
}

syncPostIndex();

watch(
  () => [route.path, allPosts.value],
  () => {
    syncPostIndex();
  },
);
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
