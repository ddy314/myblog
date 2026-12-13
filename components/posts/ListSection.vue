<script setup lang="ts">
import type { PostItem, PostSort } from "~/utils/posts";
import { resolvePostPath } from "~/utils/posts";

const props = defineProps<{
  posts: PostItem[];
  totalCount?: number;
  tags: string[];
  searchQuery: string;
  selectedTag: string;
  sortBy: PostSort;
}>();

const emit = defineEmits<{
  "update:searchQuery": [value: string];
  "update:selectedTag": [value: string];
  "update:sortBy": [value: PostSort];
  reset: [];
}>();

const { zone } = useRouteZone();
const hasActiveFilter = computed(
  () => props.selectedTag !== "all" || props.searchQuery.trim().length > 0,
);
</script>

<template>
  <section
    class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10"
    aria-label="文章列表"
  >
    <aside class="enter min-w-0 lg:sticky lg:top-24 lg:self-start">
      <div
        class="mb-4 h-[3px] w-12 rounded-sm"
        style="background: var(--zone-color)"
        aria-hidden="true"
      />
      <PostsFilterBar
        :tags="tags"
        :selected-tag="selectedTag"
        :sort-by="sortBy"
        @update:selected-tag="emit('update:selectedTag', $event)"
        @update:sort-by="emit('update:sortBy', $event)"
      />
    </aside>

    <div class="min-w-0">
      <div
        class="enter enter-d1 flex min-w-0 flex-col items-stretch gap-4 border-b border-outline pb-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex min-w-0 items-center gap-3">
          <span class="station-code">{{ zone.code }}</span>
          <h1 class="text-xl font-semibold tracking-tight text-ink">
            全部文章
          </h1>
          <span v-if="totalCount" class="meta-mono">
            {{
              hasActiveFilter
                ? `${posts.length} / ${totalCount}`
                : `${posts.length} 篇`
            }}
          </span>
        </div>
        <div class="w-full sm:max-w-[16rem]">
          <PostsSearchField
            :model-value="searchQuery"
            @update:model-value="emit('update:searchQuery', $event)"
          />
        </div>
      </div>

      <div
        v-if="hasActiveFilter"
        class="flex flex-wrap items-center justify-between gap-2 border-b border-outline py-2.5 font-mono text-xs text-ink-subtle"
      >
        <span>
          当前筛选：
          <template v-if="selectedTag !== 'all'">#{{ selectedTag }}</template>
          <template v-if="selectedTag !== 'all' && searchQuery.trim()"> · </template>
          <template v-if="searchQuery.trim()">「{{ searchQuery.trim() }}」</template>
        </span>
        <button
          type="button"
          class="text-accent underline-offset-2 hover:underline"
          @click="emit('reset')"
        >
          重置筛选
        </button>
      </div>

      <div v-if="posts.length">
        <PostsCard
          v-for="(post, i) in posts"
          :key="resolvePostPath(post)"
          :post="post"
          :index="i + 1"
          variant="list"
          class="enter"
          :class="`enter-d${Math.min(i + 2, 6)}`"
        />
      </div>

      <div v-else class="py-14 text-center">
        <p class="text-sm text-ink-subtle">没有找到匹配的文章。</p>
        <button
          v-if="hasActiveFilter"
          type="button"
          class="button-secondary mt-4"
          @click="emit('reset')"
        >
          查看全部文章
        </button>
      </div>
    </div>
  </section>
</template>
