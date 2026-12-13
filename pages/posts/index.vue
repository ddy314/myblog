<script setup lang="ts">
import type { PostItem, PostSort } from "~/utils/posts";
import { sortPosts, withSpecialPosts } from "~/utils/posts";
import { joinSiteUrl } from "~/utils/seo";

const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();

const validSorts: PostSort[] = [
  "date-desc",
  "date-asc",
  "title-asc",
  "title-desc",
];

function readQueryString(v: unknown): string {
  return typeof v === "string"
    ? v
    : Array.isArray(v) && typeof v[0] === "string"
      ? v[0]
      : "";
}

const initialTag = readQueryString(route.query.tag) || "all";
const initialQ = readQueryString(route.query.q);
const rawSort = readQueryString(route.query.sort) as PostSort;
const initialSort: PostSort = validSorts.includes(rawSort)
  ? rawSort
  : "date-desc";

const searchQuery = ref(initialQ);
const selectedTag = ref(initialTag);
const sortBy = ref<PostSort>(initialSort);

const canonicalUrl = computed(() =>
  joinSiteUrl(config.public.siteUrl, route.path, config.app.baseURL),
);
const description = "按时间整理的全部文章列表，包含技术、课程笔记和随想。";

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
  title: "全部文章",
  description,
  ogTitle: `全部文章 | ${config.public.siteName}`,
  ogDescription: description,
  ogType: "website",
  ogUrl: () => canonicalUrl.value || undefined,
  twitterTitle: `全部文章 | ${config.public.siteName}`,
  twitterDescription: description,
});

const { data: postsData } = await useAsyncData("posts-list", async () => {
  const result = await queryCollection("posts")
    .select(
      "title",
      "description",
      "date",
      "tags",
      "cover",
      "coverAlt",
      "featured",
      "path",
    )
    .all();
  return withSpecialPosts((result ?? []) as PostItem[]);
});

const posts = computed(() => postsData.value ?? []);

const allTagSet = computed(() => {
  const s = new Set<string>();
  for (const post of posts.value) {
    for (const tag of post.tags || []) {
      s.add(tag);
    }
  }
  return s;
});

const tags = computed(() => {
  const counter = new Map<string, number>();
  for (const post of posts.value) {
    for (const tag of post.tags || []) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }
  const top = Array.from(counter.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], "zh-CN");
    })
    .slice(0, 7)
    .map(([tag]) => tag);

  // Preserve an active deep-linked tag even if it falls outside the top 7
  if (
    selectedTag.value !== "all" &&
    allTagSet.value.has(selectedTag.value) &&
    !top.includes(selectedTag.value)
  ) {
    return [...top, selectedTag.value];
  }
  return top;
});

watch(allTagSet, (set) => {
  if (selectedTag.value !== "all" && !set.has(selectedTag.value)) {
    selectedTag.value = "all";
  }
});

// React when user clicks a #tag link that navigates within /posts
watch(
  () => route.query,
  (q) => {
    const nextTag = readQueryString(q.tag) || "all";
    const nextSearch = readQueryString(q.q);
    const qSort = readQueryString(q.sort) as PostSort;
    const nextSort: PostSort = validSorts.includes(qSort) ? qSort : "date-desc";

    if (nextTag !== selectedTag.value) {
      selectedTag.value =
        nextTag === "all" || allTagSet.value.has(nextTag) ? nextTag : "all";
    }
    if (nextSearch !== searchQuery.value) {
      searchQuery.value = nextSearch;
    }
    if (nextSort !== sortBy.value) {
      sortBy.value = nextSort;
    }
  },
);

// Keep URL query synchronized so Browser Back & Smart Back preserve filter state
watch([searchQuery, selectedTag, sortBy], ([q, tag, sort]) => {
  if (!import.meta.client) return;
  const nextQuery: Record<string, string> = {};
  if (tag && tag !== "all") nextQuery.tag = tag;
  if (q.trim()) nextQuery.q = q.trim();
  if (sort && sort !== "date-desc") nextQuery.sort = sort;

  const curTag = readQueryString(route.query.tag);
  const curQ = readQueryString(route.query.q);
  const curSort = readQueryString(route.query.sort);
  if (
    (nextQuery.tag ?? "") === curTag &&
    (nextQuery.q ?? "") === curQ &&
    (nextQuery.sort ?? "") === curSort
  ) {
    return;
  }

  router.replace({ query: nextQuery });
});

function resetFilters() {
  searchQuery.value = "";
  selectedTag.value = "all";
  sortBy.value = "date-desc";
}

const normalizedSearch = computed(() => searchQuery.value.trim().toLowerCase());

const filteredAndSortedPosts = computed(() => {
  const filtered = posts.value.filter((post) => {
    const matchedTag =
      selectedTag.value === "all" ||
      (Array.isArray(post.tags) && post.tags.includes(selectedTag.value));
    if (!matchedTag) return false;
    if (!normalizedSearch.value) return true;
    const searchPool = [post.title, post.description, ...(post.tags || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return searchPool.includes(normalizedSearch.value);
  });
  return sortPosts(filtered, sortBy.value);
});
</script>

<template>
  <section class="mx-auto w-full max-w-layout">
    <PostsListSection
      :posts="filteredAndSortedPosts"
      :total-count="posts.length"
      :tags="tags"
      :search-query="searchQuery"
      :selected-tag="selectedTag"
      :sort-by="sortBy"
      @update:search-query="searchQuery = $event"
      @update:selected-tag="selectedTag = $event"
      @update:sort-by="sortBy = $event"
      @reset="resetFilters"
    />
  </section>
</template>
