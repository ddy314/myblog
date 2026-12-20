<script setup lang="ts">
import { ref } from "vue";
import { useScrollReveal } from "~/composables/useScrollReveal";

export interface BarLegendItem {
  key: string;
  label: string;
  color?: string;
}

export interface BarItem {
  label: string;
  sub?: string;
  highlight?: boolean;
  delta?: string;
  deltaTone?: "sage" | "ochre" | "neutral";
  values: Record<string, number>;
  displayValues?: Record<string, string>;
}

const props = withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    subtitle?: string;
    caption?: string;
    orientation?: "horizontal" | "vertical";
    max?: number;
    unit?: string;
    referenceLine?: number;
    legend: BarLegendItem[];
    items: BarItem[];
  }>(),
  {
    eyebrow: "",
    subtitle: "",
    caption: "",
    orientation: "horizontal",
    max: 100,
    unit: "%",
    referenceLine: undefined,
  },
);

const plotEl = ref<HTMLElement | null>(null);
const { armed, revealed } = useScrollReveal(plotEl, {
  once: true,
  threshold: 0.15,
  rootMargin: "0px 0px -24px 0px",
});
function barDelay(row: number, series: number): string {
  return `${Math.min(row, 8) * 65 + series * 55}ms`;
}

function barWidthPct(val: number): string {
  return `${Math.min(Math.max(val / props.max * 100, 0), 100)}%`;
}
function formatVal(item: BarItem, key: string): string {
  return item.displayValues?.[key] ?? `${(item.values[key] ?? 0).toFixed(1)}${props.unit}`;
}
function defaultColor(index: number): string {
  return index === 0 ? "var(--viz-terracotta)" : "var(--viz-slate-bar)";
}
</script>
<template>
  <figure class="viz-card not-prose chart-scroll-reveal" :class="{ 'is-armed': armed, 'is-revealed': revealed }">
    <h3 class="viz-title">{{ title }}</h3>
    <p v-if="subtitle" class="viz-subtitle">{{ subtitle }}</p>
    <div class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft">
      <span v-for="(leg, i) in legend" :key="leg.key" class="inline-flex items-center gap-2">
        <span class="h-2.5 w-2.5" :style="{ background: leg.color ?? defaultColor(i) }" aria-hidden="true" />
        {{ leg.label }}
      </span>
    </div>
    <div ref="plotEl" class="mt-5 space-y-5">
      <div v-for="(item, rowIdx) in items" :key="item.label" class="bench-row">
        <div class="bench-label">
          <p class="text-sm font-medium text-ink">{{ item.label }}</p>
          <p v-if="item.sub" class="mt-0.5 text-xs text-ink-subtle">{{ item.sub }}</p>
        </div>
        <div class="bench-bars">
          <div v-for="(leg, i) in legend" :key="leg.key" class="bench-series">
            <div class="bench-track">
              <span v-if="typeof referenceLine === 'number'" class="bench-reference" :style="{left: barWidthPct(referenceLine)}" aria-hidden="true" />
              <span class="bench-fill viz-bar-h" :style="{ width: barWidthPct(item.values[leg.key] ?? 0), background: leg.color ?? defaultColor(i), '--stagger-delay': barDelay(rowIdx, i) }" />
            </div>
            <span class="text-right text-xs tabular-nums" :class="i === 0 ? 'font-semibold text-ink' : 'text-ink-soft'">{{ formatVal(item, leg.key) }}</span>
          </div>
        </div>
        <span v-if="item.delta" class="bench-delta text-xs font-medium tabular-nums text-ink-soft">{{ item.delta }}</span>
      </div>
      <div class="bench-row bench-axis" aria-hidden="true">
        <span></span>
        <div class="bench-series">
          <div class="flex justify-between border-t border-outline pt-2 text-[0.68rem] tabular-nums text-ink-subtle">
            <span v-for="tick in [0, 25, 50, 75, 100]" :key="tick">{{ Math.round(tick / 100 * max) }}{{ unit }}</span>
          </div>
          <span></span>
        </div>
      </div>
    </div>
    <figcaption v-if="caption" class="viz-caption">{{ caption }}</figcaption>
  </figure>
</template>
