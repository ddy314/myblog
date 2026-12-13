<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{
  error: NuxtError;
}>();

const { goBackOrTo } = useNavigationHistory();

const statusCode = computed(() => props.error?.statusCode || 404);
const isNotFound = computed(() => statusCode.value === 404);
const headline = computed(() =>
  isNotFound.value ? "此站点暂未接入当前线路" : "线路运行遇到了一点异常",
);

function goHome() {
  clearError({ redirect: "/" });
}

function goPosts() {
  clearError({ redirect: "/posts" });
}
</script>

<template>
  <div
    class="min-h-screen bg-paper text-ink"
    style="--zone-color: #a23b2a"
  >
    <div class="signal-line" aria-hidden="true" />
    <div class="zone-stripe" aria-hidden="true" />

    <header class="border-b border-outline bg-paper/90">
      <div class="site-shell flex h-14 items-center justify-between">
        <NuxtLink
          to="/"
          class="text-base font-semibold tracking-tight text-ink no-underline sm:text-lg"
        >
          Natsu's Blog
        </NuxtLink>
        <span class="station-code">E—{{ statusCode }}</span>
      </div>
    </header>

    <main class="site-shell py-20 sm:py-28">
      <div class="mx-auto max-w-reading">
        <div class="flex items-center gap-3">
          <span class="station-code">E—{{ statusCode }}</span>
          <span class="eyebrow-label">ERROR TERMINAL</span>
        </div>

        <h1 class="mt-6 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          {{ headline }}
        </h1>

        <p class="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">
          {{
            isNotFound
              ? "你访问的路径可能已经迁移或拼写有误，可以从下方的常规枢纽站点重新出发。"
              : error?.statusMessage || "请求处理失败，请稍后重试或返回首页。"
          }}
        </p>

        <div class="mt-9 flex flex-wrap items-center gap-3">
          <button type="button" class="button-primary" @click="goHome">
            返回首页
          </button>
          <button type="button" class="button-secondary" @click="goPosts">
            浏览全部文章
          </button>
          <button
            type="button"
            class="action-link ml-2"
            @click="goBackOrTo('/')"
          >
            &larr; 返回上一页
          </button>
        </div>
      </div>
    </main>
  </div>
</template>
