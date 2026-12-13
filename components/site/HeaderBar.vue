<script setup lang="ts">
const { zone } = useRouteZone();

const links = [
  { label: "首页", to: "/" },
  { label: "文章", to: "/posts" },
  { label: "2026", to: "/codex-2026" },
  { label: "关于", to: "/about" },
];
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-outline bg-paper/90 backdrop-blur-md"
  >
    <div
      class="site-shell flex min-h-14 items-center justify-between gap-3 py-2 sm:h-14 sm:py-0"
    >
      <div class="flex min-w-0 items-center gap-2 sm:gap-3">
        <NuxtLink
          to="/"
          class="whitespace-nowrap text-base font-semibold tracking-tight text-ink no-underline sm:text-lg"
        >
          Natsu's Blog
        </NuxtLink>
        <!-- Station code badge -->
        <span class="station-code hidden sm:inline-flex" aria-label="当前位置">
          {{ zone.code }}
        </span>
      </div>

      <nav
        class="flex shrink-0 items-center gap-4 sm:gap-7"
        aria-label="主导航"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="nav-link"
          active-class="nav-link-active"
          exact-active-class="nav-link-active"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>
