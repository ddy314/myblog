<script setup lang="ts">
const visible = ref(false);
const ratio = ref(0);
let ticking = false;

function updateScroll() {
  ticking = false;
  if (!import.meta.client) return;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  visible.value = y > 420;
  ratio.value = max > 0 ? Math.min(1, y / max) : 0;
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(updateScroll);
}

function scrollToTop() {
  if (!import.meta.client) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: 0,
    behavior: reduced ? "auto" : "smooth",
  });
}

onMounted(() => {
  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", onScroll);
  }
});

const circumference = 2 * Math.PI * 16;
const dashOffset = computed(() => circumference * (1 - ratio.value));
</script>

<template>
  <Transition name="float-up">
    <button
      v-if="visible"
      type="button"
      class="group fixed bottom-6 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-outline bg-surface/95 text-ink-soft shadow-soft backdrop-blur-md hover:border-[color:var(--zone-color)] hover:text-[color:var(--zone-color)] sm:right-8"
      aria-label="回到顶部"
      title="回到顶部"
      @click="scrollToTop"
    >
      <svg
        class="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          stroke="currentColor"
          stroke-opacity="0.1"
          stroke-width="1.5"
        />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          stroke="var(--zone-color)"
          stroke-width="1.5"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
          stroke-linecap="round"
        />
      </svg>

      <svg
        class="relative h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 12.5V3.5M4.5 7L8 3.5L11.5 7"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </Transition>
</template>
