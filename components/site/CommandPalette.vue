<script setup lang="ts">
import type { PostItem } from "~/utils/posts";
import { formatPostDate, resolvePostPath, sortPosts } from "~/utils/posts";

const { isOpen, closePalette, openPalette } = useCommandPalette();
const router = useRouter();

const query = ref("");
const activeIdx = ref(0);
const inputRef = ref<HTMLInputElement | null>(null);
const modalRef = ref<HTMLElement | null>(null);

const { data: allPostsData } = useLazyAsyncData(
  "site-search-posts",
  async () => {
    try {
      const res = await queryCollection("posts")
        .select("title", "description", "date", "tags", "path")
        .all();
      return sortPosts((res ?? []) as PostItem[]);
    } catch {
      return [] as PostItem[];
    }
  },
  {
    default: () => [] as PostItem[],
  },
);

interface CommandEntry {
  kind: "route" | "post";
  code: string;
  title: string;
  subtitle?: string;
  to: string;
  color: string;
}

const stationRoutes: CommandEntry[] = [
  { kind: "route", code: "H—01", title: "首页", subtitle: "站点总览与近期文章", to: "/", color: "#a23b2a" },
  { kind: "route", code: "P—00", title: "全部文章", subtitle: "按标签与时间检索文章归档", to: "/posts", color: "#3f6474" },
  { kind: "route", code: "Y—26", title: "2026 CodeX 年度报告", subtitle: "117.9 亿 Token 年度洞察与 43 周编年史", to: "/codex-2026", color: "#475d52" },
  { kind: "route", code: "A—01", title: "关于", subtitle: "作者介绍与联系方式", to: "/about", color: "#6d5c4c" },
];

const results = computed<CommandEntry[]>(() => {
  const q = query.value.trim().toLowerCase();
  const posts = (allPostsData.value ?? []).map((p, idx) => ({
    kind: "post" as const,
    code: `P—${String(idx + 1).padStart(2, "0")}`,
    title: p.title,
    subtitle: `${formatPostDate(p.date)} · ${(p.tags || []).slice(0, 3).map((t) => `#${t}`).join(" ")}`,
    searchText: `${p.title} ${p.description ?? ""} ${(p.tags ?? []).join(" ")}`.toLowerCase(),
    to: resolvePostPath(p),
    color: "#3f6474",
  }));

  if (!q) {
    return [...stationRoutes, ...posts.slice(0, 6)];
  }

  const matchedRoutes = stationRoutes.filter(
    (r) =>
      r.title.toLowerCase().includes(q) ||
      (r.subtitle ?? "").toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q),
  );
  const matchedPosts = posts.filter(
    (p) => p.searchText.includes(q) || p.code.toLowerCase().includes(q),
  );
  return [...matchedRoutes, ...matchedPosts].slice(0, 12);
});

watch(results, () => {
  activeIdx.value = 0;
});

watch(isOpen, async (open) => {
  if (!import.meta.client) return;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    query.value = "";
    activeIdx.value = 0;
    await nextTick();
    inputRef.value?.focus();
  }
});

function navigateEntry(entry: CommandEntry) {
  closePalette();
  router.push(entry.to);
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (isOpen.value) closePalette();
    else openPalette();
    return;
  }

  if (
    !isOpen.value &&
    e.key === "/" &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey
  ) {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (
      tag !== "INPUT" &&
      tag !== "TEXTAREA" &&
      tag !== "SELECT" &&
      !(e.target as HTMLElement | null)?.isContentEditable
    ) {
      e.preventDefault();
      openPalette();
      return;
    }
  }

  if (!isOpen.value) return;

  if (e.key === "Escape") {
    e.preventDefault();
    closePalette();
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (results.value.length) {
      activeIdx.value = (activeIdx.value + 1) % results.value.length;
    }
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (results.value.length) {
      activeIdx.value =
        (activeIdx.value - 1 + results.value.length) % results.value.length;
    }
  } else if (e.key === "Enter") {
    const target = results.value[activeIdx.value];
    if (target) {
      e.preventDefault();
      navigateEntry(target);
    }
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleGlobalKeydown);
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("keydown", handleGlobalKeydown);
    document.body.style.overflow = "";
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[105] flex items-start justify-center bg-ink/40 px-4 pt-[12vh] backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-label="站内快搜与导视跳转"
        @click.self="closePalette"
      >
        <div
          ref="modalRef"
          class="modal-panel w-full max-w-xl overflow-hidden rounded-lg border border-outline bg-surface shadow-xl"
        >
          <div class="flex items-center gap-3 border-b border-outline bg-paper px-4 py-3">
            <svg
              class="h-4 w-4 shrink-0 text-ink-subtle"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M13.75 13.75L17 17M15.5 9.25A6.25 6.25 0 1 1 3 9.25a6.25 6.25 0 0 1 12.5 0Z"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
              />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="输入文章标题、标签、站点编号（如 Y—26）..."
              class="w-full border-0 bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
              autocomplete="off"
            />
            <button
              type="button"
              class="rounded border border-outline bg-surface px-1.5 py-0.5 font-mono text-[0.65rem] text-ink-subtle hover:text-ink"
              @click="closePalette"
            >
              ESC
            </button>
          </div>

          <div class="max-h-[58vh] divide-y divide-outline overflow-y-auto">
            <button
              v-for="(item, idx) in results"
              :key="item.to"
              type="button"
              class="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors"
              :class="idx === activeIdx ? 'bg-surface-muted' : 'hover:bg-surface-muted/60'"
              @mouseenter="activeIdx = idx"
              @click="navigateEntry(item)"
            >
              <div class="flex min-w-0 items-baseline gap-3">
                <span
                  class="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.7rem]"
                  :style="{ color: item.color }"
                >
                  <span
                    class="inline-block h-2.5 w-[3px] rounded-[1px]"
                    :style="{ backgroundColor: item.color }"
                    aria-hidden="true"
                  />
                  {{ item.code }}
                </span>
                <div class="min-w-0">
                  <div class="truncate text-sm font-medium text-ink">
                    {{ item.title }}
                  </div>
                  <div v-if="item.subtitle" class="truncate font-mono text-[0.7rem] text-ink-subtle">
                    {{ item.subtitle }}
                  </div>
                </div>
              </div>
              <span
                class="shrink-0 font-mono text-xs transition-transform"
                :class="idx === activeIdx ? 'translate-x-0.5 text-ink' : 'text-ink-subtle'"
                aria-hidden="true"
              >
                &rarr;
              </span>
            </button>

            <div v-if="!results.length" class="px-4 py-10 text-center text-sm text-ink-subtle">
              未找到与「{{ query }}」匹配的站点或文章
            </div>
          </div>

          <div
            class="flex items-center justify-between border-t border-outline bg-paper px-4 py-2 font-mono text-[0.65rem] text-ink-subtle"
          >
            <span>↑↓ 选择 · Enter 跳转</span>
            <span>⌘K / / 随时唤醒</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
