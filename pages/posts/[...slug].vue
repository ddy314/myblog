<script setup lang="ts">
import { formatStationCode } from "~/composables/useRouteZone";
import type { PostItem } from "~/utils/posts";
import {
  estimateReadingTime,
  formatPostDate,
  resolvePostPath,
  sortPosts,
} from "~/utils/posts";
import { joinSiteUrl, normalizeMetaDescription } from "~/utils/seo";

// All composables invoked synchronously BEFORE any top-level await
const route = useRoute();
const assetPath = useAssetPath();
const config = useRuntimeConfig();
const { showToast } = useToast();
const { openLightbox } = useImageLightbox();
const { previousRoute, goBackOrTo } = useNavigationHistory();
const activePostIndex = useActivePostIndexState();

const normalizedPath = computed(() => normalizeRoutePath(route.path));
const allPostsState = ref<PostItem[] | null>(null);
const postState = ref<Record<string, any> | null>(null);

const currentIndex = computed(() => {
  if (!allPostsState.value) return 1;
  const idx = allPostsState.value.findIndex(
    (p) => normalizeRoutePath(resolvePostPath(p)) === normalizedPath.value,
  );
  return idx >= 0 ? idx + 1 : 1;
});

const { zone } = useRouteZone(currentIndex);

const backLabel = computed(() => {
  const prev = previousRoute.value?.path;
  if (prev === "/") return "返回首页";
  return "返回文章";
});

const readingTime = computed(() =>
  estimateReadingTime(postState.value?.body?.value ?? postState.value?.body),
);

const formattedDate = computed(() => formatPostDate(postState.value?.date));

const prevPost = computed(() => {
  if (!allPostsState.value || currentIndex.value <= 1) return null;
  return allPostsState.value[currentIndex.value - 2];
});

const nextPost = computed(() => {
  if (!allPostsState.value || currentIndex.value < 1) return null;
  if (currentIndex.value >= allPostsState.value.length) return null;
  return allPostsState.value[currentIndex.value];
});

const prevCode = computed(() => {
  if (!prevPost.value) return "";
  return formatStationCode("P", currentIndex.value - 1);
});

const nextCode = computed(() => {
  if (!nextPost.value) return "";
  return formatStationCode("P", currentIndex.value + 1);
});

const description = computed(() =>
  normalizeMetaDescription(
    postState.value?.description,
    config.public.siteDescription,
  ),
);

const canonicalUrl = computed(() =>
  joinSiteUrl(config.public.siteUrl, route.path, config.app.baseURL),
);

const socialImage = computed(() =>
  joinSiteUrl(
    config.public.siteUrl,
    postState.value?.cover || "/images/profile/avatar.jpg",
    config.app.baseURL,
  ),
);

useHead(() => ({
  link: canonicalUrl.value
    ? [
        {
          rel: "canonical",
          href: canonicalUrl.value,
        },
      ]
    : [],
}));

useSeoMeta({
  title: () => postState.value?.title,
  description: () => description.value,
  articlePublishedTime: () => postState.value?.date,
  articleTag: () => postState.value?.tags,
  ogTitle: () => postState.value?.title,
  ogDescription: () => description.value,
  ogType: "article",
  ogUrl: () => canonicalUrl.value || undefined,
  ogImage: () => socialImage.value || undefined,
  twitterTitle: () => postState.value?.title,
  twitterDescription: () => description.value,
  twitterImage: () => socialImage.value || undefined,
});

// Reading & TOC state
type TocItem = { id: string; text: string; level: 2 | 3 };
const copied = ref(false);
const articleContent = ref<HTMLElement | null>(null);
const tocItems = ref<TocItem[]>([]);
const activeHeadingId = ref("");
const progress = ref(0);
const progressPercent = computed(() => `${Math.round(progress.value * 100)}%`);
let rafPending = false;

async function copyLink() {
  if (!import.meta.client) return;
  try {
    await navigator.clipboard.writeText(window.location.href);
    copied.value = true;
    showToast("已复制文章链接", "accent");
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    showToast("当前环境不支持自动复制，请从地址栏复制");
  }
}

function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function collectHeadings() {
  if (!articleContent.value) return;

  const headings = Array.from(
    articleContent.value.querySelectorAll(
      ".prose-section-heading, .prose-subsection-heading",
    ),
  ) as HTMLHeadingElement[];

  const seenIds = new Map<string, number>();

  tocItems.value = headings
    .map((heading) => {
      const rawText = heading.textContent?.trim() ?? "";
      if (!rawText) return null;

      const baseId = heading.id || slugifyHeading(rawText) || "section";
      const count = seenIds.get(baseId) ?? 0;
      const nextCount = count + 1;
      seenIds.set(baseId, nextCount);

      const resolvedId = count === 0 ? baseId : `${baseId}-${nextCount}`;
      heading.id = resolvedId;

      return {
        id: resolvedId,
        text: rawText,
        level: heading.tagName === "H2" ? 2 : 3,
      } as const;
    })
    .filter((item): item is TocItem => item !== null);

  activeHeadingId.value = tocItems.value[0]?.id ?? "";
}

function updateReadingStateNow() {
  rafPending = false;
  if (!import.meta.client) return;

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

  if (!tocItems.value.length) return;

  const headingElements = tocItems.value
    .map((item) => document.getElementById(item.id))
    .filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );

  const currentHeading =
    headingElements.findLast(
      (heading) => heading.getBoundingClientRect().top <= 140,
    ) ?? headingElements[0];

  activeHeadingId.value = currentHeading?.id ?? "";
}

function scheduleReadingStateUpdate() {
  if (!import.meta.client || rafPending) return;
  rafPending = true;
  window.requestAnimationFrame(updateReadingStateNow);
}

function jumpToHeading(id: string) {
  if (!import.meta.client) return;

  const element = document.getElementById(id);
  if (!element) return;

  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  element.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

function refreshReadingState() {
  nextTick(() => {
    collectHeadings();
    updateReadingStateNow();
  });
}

function openCoverLightbox() {
  if (!postState.value?.cover) return;
  openLightbox({
    src: assetPath(postState.value.cover),
    alt: postState.value.coverAlt || postState.value.title,
    caption: postState.value.coverAlt || postState.value.title,
  });
}

onMounted(() => {
  refreshReadingState();
  window.addEventListener("scroll", scheduleReadingStateUpdate, {
    passive: true,
  });
  window.addEventListener("resize", scheduleReadingStateUpdate, {
    passive: true,
  });
});

watch(
  postState,
  () => {
    refreshReadingState();
  },
  { flush: "post" },
);

watch(currentIndex, (val) => {
  activePostIndex.value = val;
});

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", scheduleReadingStateUpdate);
    window.removeEventListener("resize", scheduleReadingStateUpdate);
  }
});

// Async data fetching (all composables are already bound above)
const pathKey = normalizedPath.value;
const [{ data: post }, { data: allPosts }] = await Promise.all([
  useAsyncData(`post:${pathKey}`, () =>
    queryCollection("posts").path(pathKey).first(),
  ),
  useAsyncData("all-posts-nav", async () => {
    const result = await queryCollection("posts")
      .select("title", "date", "path")
      .all();
    return sortPosts((result ?? []) as PostItem[]);
  }),
]);

if (!post.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "文章未找到",
  });
}

postState.value = post.value as Record<string, any>;
allPostsState.value = (allPosts.value ?? []) as PostItem[];
activePostIndex.value = currentIndex.value;
</script>

<template>
  <article class="mx-auto w-full max-w-layout">
    <!-- Reading progress bar -->
    <div
      class="reading-progress"
      :style="{ transform: `scaleX(${progress})` }"
      aria-hidden="true"
    />

    <div class="enter">
      <button
        type="button"
        class="action-link group/back"
        @click="goBackOrTo('/posts')"
      >
        <svg
          class="h-3.5 w-3.5 transition-transform duration-200 group-hover/back:-translate-x-0.5"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9.5 3.5L5 8L9.5 12.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        {{ backLabel }}
      </button>
    </div>

    <!-- Title block -->
    <header class="enter enter-d1 mt-8 border-b border-outline pb-8">
      <div class="mb-4">
        <span class="station-code">{{ zone.code }}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <NuxtLink
          v-for="tag in postState?.tags"
          :key="tag"
          :to="{ path: '/posts', query: { tag } }"
          class="tag-label transition-colors hover:text-accent"
        >
          #{{ tag }}
        </NuxtLink>
      </div>

      <h1
        class="mt-4 w-full break-words font-serif text-[2.125rem] font-medium leading-[1.16] tracking-[-0.03em] text-ink sm:text-[3.25rem]"
      >
        {{ postState?.title }}
      </h1>

      <div v-if="postState?.description" class="post-dek mt-10 max-w-[42rem]">
        <p class="text-[1rem] leading-[1.95] text-ink-soft sm:text-[1.0625rem]">
          {{ postState.description }}
        </p>
      </div>

      <!-- Meta row -->
      <div class="mt-8 flex flex-wrap items-center gap-4">
        <span class="meta-mono">{{ formattedDate }}</span>
        <span class="h-3 w-[1px] bg-outline" aria-hidden="true" />
        <span class="meta-mono">{{ readingTime }}</span>
        <span class="h-3 w-[1px] bg-outline" aria-hidden="true" />
        <button
          type="button"
          class="meta-mono cursor-pointer hover:text-accent"
          @click="copyLink"
        >
          {{ copied ? "已复制" : "复制链接" }}
        </button>
      </div>
    </header>

    <!-- Cover (clickable for lightbox) -->
    <figure
      v-if="postState?.cover"
      class="enter enter-d2 group mt-8 overflow-hidden rounded-lg border border-outline bg-surface-muted transition-colors hover:border-outline-strong"
    >
      <img
        :src="assetPath(postState.cover)"
        :alt="postState.coverAlt || ''"
        class="aspect-[16/9] w-full cursor-zoom-in object-cover transition-transform duration-500 ease-out group-hover:scale-[1.01]"
        role="button"
        tabindex="0"
        title="点击放大查看封面图"
        @click="openCoverLightbox"
        @keydown.enter.prevent="openCoverLightbox"
        @keydown.space.prevent="openCoverLightbox"
      />
    </figure>

    <!-- Content -->
    <div class="enter enter-d3 mx-auto mt-10 max-w-layout">
      <div
        class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[14.75rem_minmax(0,44rem)] xl:items-start xl:gap-12"
      >
        <aside class="order-1 min-w-0 xl:sticky xl:top-[6.5rem]">
          <PostsReadingBookmark
            :progress="progress"
            :progress-percent="progressPercent"
            :items="tocItems"
            :active-id="activeHeadingId"
            @jump="jumpToHeading"
          />
        </aside>

        <div
          ref="articleContent"
          class="order-2 mx-auto min-w-0 w-full max-w-reading xl:max-w-none"
        >
          <div class="article-prose">
            <ContentRenderer v-if="postState" :value="postState" />
          </div>
        </div>
      </div>
    </div>

    <!-- Prev / Next — platform-style navigation -->
    <nav v-if="prevPost || nextPost" class="mx-auto mt-16 max-w-reading">
      <!-- Geometric separator -->
      <div class="geo-sep mb-6">
        <span class="eyebrow-label">继续阅读</span>
      </div>

      <div class="platform-nav grid gap-px sm:grid-cols-2">
        <NuxtLink
          v-if="prevPost"
          :to="resolvePostPath(prevPost)"
          class="platform-nav-item group"
        >
          <div class="flex items-center gap-2">
            <span class="platform-nav-arrow" aria-hidden="true">&larr;</span>
            <span class="platform-nav-code">{{ prevCode }}</span>
          </div>
          <span class="eyebrow-label">上一篇</span>
          <span class="platform-nav-title text-[0.875rem] font-medium text-ink">
            {{ prevPost.title }}
          </span>
        </NuxtLink>
        <div v-else class="platform-nav-empty" />

        <NuxtLink
          v-if="nextPost"
          :to="resolvePostPath(nextPost)"
          class="platform-nav-item group text-right"
        >
          <div class="flex items-center justify-end gap-2">
            <span class="platform-nav-code">{{ nextCode }}</span>
            <span class="platform-nav-arrow" aria-hidden="true">&rarr;</span>
          </div>
          <span class="eyebrow-label">下一篇</span>
          <span class="platform-nav-title text-[0.875rem] font-medium text-ink">
            {{ nextPost.title }}
          </span>
        </NuxtLink>
        <div v-else class="platform-nav-empty" />
      </div>
    </nav>
  </article>
</template>
