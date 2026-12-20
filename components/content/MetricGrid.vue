<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { useScrollReveal } from "~/composables/useScrollReveal";

export interface MetricItem {
  label: string;
  value?: string;
  prefix?: string;
  number?: number;
  suffix?: string;
  decimals?: number;
  detail?: string;
  tone?: "accent" | "sage" | "ink";
}

const props = withDefaults(
  defineProps<{
    eyebrow?: string;
    items: MetricItem[];
    columns?: 2 | 3 | 4;
  }>(),
  {
    eyebrow: "",
    columns: 4,
  },
);

const rootEl = ref<HTMLElement | null>(null);
const { armed, revealed } = useScrollReveal(rootEl, {
  threshold: 0.2,
  rootMargin: "0px 0px -32px 0px",
});

function formatNum(val: number, decimals = 0): string {
  return val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function finalText(item: MetricItem): string {
  if (typeof item.number === "number") {
    return `${item.prefix ?? ""}${formatNum(item.number, item.decimals ?? 0)}${item.suffix ?? ""}`;
  }
  return item.value ?? "";
}

const displayed = ref<string[]>(props.items.map(finalText));
let rafId: number | null = null;

function stopRaf() {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

watch(
  revealed,
  (isShown) => {
    if (!import.meta.client || !isShown) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      displayed.value = props.items.map(finalText);
      return;
    }

    stopRaf();
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      let running = false;
      displayed.value = props.items.map((item, idx) => {
        if (typeof item.number !== "number") return item.value ?? "";
        const delay = idx * 75;
        const localT = Math.min(Math.max((elapsed - delay) / duration, 0), 1);
        if (localT < 1) running = true;
        const eased = 1 - Math.pow(1 - localT, 3);
        const current = item.number * eased;
        return `${item.prefix ?? ""}${formatNum(current, item.decimals ?? 0)}${item.suffix ?? ""}`;
      });

      if (running) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        displayed.value = props.items.map(finalText);
        rafId = null;
      }
    };

    rafId = window.requestAnimationFrame(tick);
  },
  { flush: "post" },
);

onBeforeUnmount(stopRaf);

const gridClass = computed(() => {
  if (props.columns === 2) return "grid-cols-1 sm:grid-cols-2";
  if (props.columns === 3) return "grid-cols-1 sm:grid-cols-3";
  return "grid-cols-2 lg:grid-cols-4";
});

function toneColor(tone?: MetricItem["tone"]): string {
  if (tone === "sage") return "#2d6a56";
  if (tone === "accent") return "#d96b43";
  return "#181817";
}
</script>

<template>
  <section
    ref="rootEl"
    class="not-prose my-10"
    :class="{ 'is-armed': armed, 'is-revealed': revealed }"
  >
    <p v-if="eyebrow" class="viz-eyebrow mb-3">{{ eyebrow }}</p>
    <div class="grid gap-3" :class="gridClass">
      <div
        v-for="(item, idx) in items"
        :key="`${item.label}-${idx}`"
        class="viz-fade-item rounded-xl border border-[#e6e2d8] bg-[#faf9f5] px-4 py-4 sm:px-5"
        :style="{ '--stagger-delay': `${idx * 80}ms` }"
      >
        <p class="text-[0.75rem] leading-[1.4] text-[#6e6a63]">
          {{ item.label }}
        </p>
        <p
          class="mt-2 font-serif text-[1.625rem] font-semibold leading-[1.08] tracking-[-0.03em] tabular-nums sm:text-[1.875rem]"
          :style="{ color: toneColor(item.tone) }"
        >
          {{ displayed[idx] }}
        </p>
        <p
          v-if="item.detail"
          class="mt-2 text-[0.72rem] leading-[1.45] text-[#8a8378]"
        >
          {{ item.detail }}
        </p>
      </div>
    </div>
  </section>
</template>
