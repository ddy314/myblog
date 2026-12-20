<script setup lang="ts">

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

const gridClass = computed(() => {
  if (props.columns === 2) return "grid-cols-1 sm:grid-cols-2";
  if (props.columns === 3) return "grid-cols-1 sm:grid-cols-3";
  return "grid-cols-2 lg:grid-cols-4";
});

function toneColor(tone?: MetricItem["tone"]): string {
  if (tone === "sage") return "rgb(var(--ink-rgb))";
  if (tone === "accent") return "#a23b2a";
  return "rgb(var(--ink-rgb))";
}
</script>

<template>
  <section
    class="not-prose my-10 border-y border-outline py-6"
  >
    <div class="grid gap-5" :class="gridClass">
      <div
        v-for="(item, idx) in items"
        :key="`${item.label}-${idx}`"
        class="min-w-0"
      >
        <p class="text-[0.75rem] leading-[1.4] text-[#666666]">
          {{ item.label }}
        </p>
        <p
          class="mt-2 font-sans text-[1.625rem] font-semibold leading-[1.08] tracking-[-0.03em] tabular-nums sm:text-[1.875rem]"
          :style="{ color: toneColor(item.tone) }"
        >
          {{ finalText(item) }}
        </p>
        <p
          v-if="item.detail"
          class="mt-2 text-[0.72rem] leading-[1.45] text-[#727272]"
        >
          {{ item.detail }}
        </p>
      </div>
    </div>
  </section>
</template>
