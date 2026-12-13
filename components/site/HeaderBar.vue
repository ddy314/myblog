<script setup lang="ts">
const route = useRoute();
const { zone } = useRouteZone();
const { openPalette } = useCommandPalette();

const links = [
  { label: "首页", to: "/" },
  { label: "文章", to: "/posts" },
  { label: "2026", to: "/codex-2026" },
  { label: "关于", to: "/about" },
];

const normalizedPath = computed(() => normalizeRoutePath(route.path));

function isLinkActive(to: string) {
  if (to === "/") {
    return normalizedPath.value === "/";
  }
  return (
    normalizedPath.value === to ||
    normalizedPath.value.startsWith(`${to}/`)
  );
}
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-outline bg-paper/90 backdrop-blur-md"
  >
    <div
      class="site-shell flex min-h-14 items-center justify-between gap-2.5 py-2 sm:h-14 sm:gap-4 sm:py-0"
    >
      <div class="flex min-w-0 items-center gap-2 sm:gap-3">
        <NuxtLink
          to="/"
          class="whitespace-nowrap text-[0.95rem] font-semibold tracking-tight text-ink no-underline sm:text-lg"
        >
          Natsu's Blog
        </NuxtLink>
        <!-- Station code badge -->
        <span
          class="station-code hidden sm:inline-flex"
          aria-label="当前站点编号"
        >
          {{ zone.code }}
        </span>
      </div>

      <nav
        class="flex shrink-0 items-center gap-3 sm:gap-6"
        aria-label="主导航"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="nav-link"
          :class="{ 'nav-link-active': isLinkActive(link.to) }"
          :aria-current="isLinkActive(link.to) ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>

        <button
          type="button"
          class="ml-0.5 inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-2 py-1 font-mono text-[0.7rem] text-ink-subtle hover:border-[color:var(--zone-color)] hover:text-ink sm:ml-1"
          aria-label="打开全站快速搜索 (快捷键 ⌘K)"
          title="快速搜索与站点跳转 (⌘K 或 /)"
          @click="openPalette"
        >
          <svg
            class="h-3.5 w-3.5 shrink-0"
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
          <span class="hidden sm:inline">⌘K</span>
        </button>
      </nav>
    </div>
  </header>
</template>
