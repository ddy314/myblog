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

const rootEl = ref<HTMLElement | null>(null);
const { armed, revealed, replay } = useScrollReveal(rootEl, {
  threshold: 0.2,
  rootMargin: "0px 0px -48px 0px",
});

function barWidthPct(val: number): string {
  const pct = Math.min(Math.max((val / props.max) * 100, 0), 100);
  return `${pct.toFixed(2)}%`;
}

function formatVal(item: BarItem, key: string): string {
  if (item.displayValues?.[key]) return item.displayValues[key];
  const raw = item.values[key] ?? 0;
  return `${raw.toFixed(1)}${props.unit}`;
}

function deltaStyle(tone?: BarItem["deltaTone"]): Record<string, string> {
  if (tone === "ochre") {
    return { background: "#f5ecdf", color: "#a86a28" };
  }
  if (tone === "neutral") {
    return { background: "#f2efe8", color: "#5e5a54" };
  }
  return { background: "#e6f0ec", color: "#2d6a56" };
}

function defaultColor(idx: number): string {
  return idx === 0 ? "#d96b43" : "#b5bdc6";
}

const vTicks = [100, 75, 50, 25, 0];
</script>

<template>
  <figure
    ref="rootEl"
    class="viz-card not-prose"
    :class="{ 'is-armed': armed, 'is-revealed': revealed }"
  >
    <span class="viz-accent-rule" aria-hidden="true" />

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <p v-if="eyebrow" class="viz-eyebrow">{{ eyebrow }}</p>
        <h3 class="viz-title">{{ title }}</h3>
        <p v-if="subtitle" class="viz-subtitle">{{ subtitle }}</p>
      </div>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="viz-replay-btn"
          aria-label="重播柱状图动画"
          title="重播动画"
          @click="replay"
        >
          <svg
            class="h-3 w-3"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M13 8a5 5 0 1 1-1.46-3.54M13 3v2.6h-2.6"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          重播
        </button>
      </div>
    </div>

    <!-- Legend -->
    <div
      class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e7e3da] pt-3.5 text-[0.75rem]"
    >
      <span
        v-for="(leg, idx) in legend"
        :key="leg.key"
        class="inline-flex items-center gap-2"
      >
        <span
          class="inline-block h-2.5 w-2.5 rounded-[2.5px]"
          :style="{ background: leg.color ?? defaultColor(idx) }"
          aria-hidden="true"
        />
        <span :class="idx === 0 ? 'font-semibold text-[#181817]' : 'text-[#5e5a54]'">
          {{ leg.label }}
        </span>
      </span>
    </div>

    <!-- Horizontal grouped bars -->
    <div v-if="orientation === 'horizontal'" class="mt-5 space-y-4">
      <div
        v-for="(item, rIdx) in items"
        :key="`${item.label}-${rIdx}`"
        class="viz-fade-item grid grid-cols-1 items-center gap-2 sm:grid-cols-[9.5rem_minmax(0,1fr)_4.1rem] sm:gap-3.5"
        :style="{ '--stagger-delay': `${rIdx * 70}ms` }"
      >
        <div class="sm:text-right">
          <p class="text-[0.8125rem] font-semibold leading-[1.3] text-[#181817]">
            {{ item.label }}
          </p>
          <p
            v-if="item.sub"
            class="mt-0.5 font-mono text-[0.6875rem] text-[#8a8378]"
          >
            {{ item.sub }}
          </p>
        </div>

        <div class="relative pr-14">
          <!-- Reference line aligned strictly to the bar track -->
          <span
            v-if="typeof referenceLine === 'number'"
            class="pointer-events-none absolute inset-y-0 w-px border-l border-dashed border-[#9a948a]/75"
            :style="{ left: barWidthPct(referenceLine) }"
            aria-hidden="true"
          />

          <div class="space-y-1.5 py-0.5">
            <div
              v-for="(leg, lIdx) in legend"
              :key="`${item.label}-${leg.key}`"
              class="relative flex items-center"
            >
              <div
                class="h-3.5 shrink-0 rounded-[3px] viz-bar-h"
                :style="{
                  width: barWidthPct(item.values[leg.key] ?? 0),
                  background: leg.color ?? defaultColor(lIdx),
                  '--stagger-delay': `${rIdx * 75 + lIdx * 90}ms`,
                }"
              />
              <span
                class="viz-label-pop relative z-10 ml-1.5 shrink-0 rounded bg-[#faf9f5]/95 px-1 font-mono text-[0.72rem] tabular-nums"
                :class="lIdx === 0 ? 'font-semibold text-[#181817]' : 'text-[#5c646e]'"
                :style="{ '--stagger-delay': `${rIdx * 75 + lIdx * 90 + 360}ms` }"
              >
                {{ formatVal(item, leg.key) }}
              </span>
            </div>
          </div>
        </div>

        <div class="sm:text-right">
          <span
            v-if="item.delta"
            class="viz-label-pop inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold tabular-nums"
            :style="{
              ...deltaStyle(item.deltaTone),
              '--stagger-delay': `${rIdx * 75 + 420}ms`,
            }"
          >
            {{ item.delta }}
          </span>
        </div>
      </div>

      <!-- Axis scale -->
      <div
        class="hidden grid-cols-[9.5rem_minmax(0,1fr)_4.1rem] gap-3.5 pt-1 sm:grid"
        aria-hidden="true"
      >
        <div />
        <div
          class="flex justify-between border-t border-[#cec9be] pr-14 pt-1.5 font-mono text-[0.6875rem] text-[#8a8378]"
        >
          <span>0{{ unit }}</span>
          <span>{{ Math.round(max * 0.25) }}{{ unit }}</span>
          <span>{{ Math.round(max * 0.5) }}{{ unit }}</span>
          <span>{{ Math.round(max * 0.75) }}{{ unit }}</span>
          <span>{{ max }}{{ unit }}</span>
        </div>
        <div />
      </div>
    </div>

    <!-- Vertical grouped columns -->
    <div v-else class="mt-6">
      <div class="relative pl-10">
        <!-- Y axis gridlines -->
        <div class="pointer-events-none absolute inset-y-0 left-0 right-0 flex flex-col justify-between pb-14">
          <div
            v-for="tick in vTicks"
            :key="`vg-${tick}`"
            class="flex items-center gap-2"
          >
            <span class="w-8 text-right font-mono text-[0.6875rem] text-[#8a8378]">
              {{ Math.round((tick / 100) * max) }}{{ unit }}
            </span>
            <span
              class="h-px flex-1"
              :class="tick === 0 ? 'bg-[#cec9be]' : 'bg-[#e7e3da]'"
            />
          </div>
        </div>

        <div
          class="relative grid gap-2 pt-4 sm:gap-4"
          :style="{
            gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))`,
          }"
        >
          <div
            v-for="(item, cIdx) in items"
            :key="`vc-${item.label}`"
            class="flex flex-col items-center rounded-lg px-1 pt-2 transition-colors"
            :class="item.highlight ? 'bg-[#f2efe8]/75' : ''"
          >
            <!-- Floating delta pill -->
            <div class="mb-2 flex h-5 items-center justify-center">
              <span
                v-if="item.delta"
                class="viz-label-pop inline-flex rounded-full px-2 py-0.5 font-mono text-[0.625rem] font-semibold tabular-nums sm:text-[0.6875rem]"
                :style="{
                  ...deltaStyle(item.deltaTone),
                  '--stagger-delay': `${cIdx * 75 + 420}ms`,
                }"
              >
                {{ item.delta }}
              </span>
            </div>

            <!-- Bar pair container -->
            <div class="flex h-44 w-full items-end justify-center gap-1 sm:h-48 sm:gap-1.5">
              <div
                v-for="(leg, lIdx) in legend"
                :key="`${item.label}-${leg.key}`"
                class="flex h-full w-4 flex-col items-center justify-end sm:w-6"
              >
                <span
                  class="viz-label-pop mb-1 font-mono text-[0.625rem] leading-none tabular-nums sm:text-[0.6875rem]"
                  :class="lIdx === 0 ? 'font-bold text-[#181817]' : 'text-[#5c646e]'"
                  :style="{
                    '--stagger-delay': `${cIdx * 75 + lIdx * 90 + 360}ms`,
                  }"
                >
                  {{ item.displayValues?.[leg.key] ?? (item.values[leg.key] ?? 0).toFixed(1) }}
                </span>
                <div
                  class="w-full rounded-t-[3px] viz-bar-v"
                  :style="{
                    height: barWidthPct(item.values[leg.key] ?? 0),
                    background: leg.color ?? defaultColor(lIdx),
                    '--stagger-delay': `${cIdx * 75 + lIdx * 90}ms`,
                  }"
                />
              </div>
            </div>

            <!-- Category label -->
            <div class="h-14 pt-2.5 text-center">
              <p
                class="text-[0.6875rem] leading-[1.25] sm:text-[0.75rem]"
                :class="item.highlight ? 'font-semibold text-[#181817]' : 'text-[#4e4b45]'"
              >
                {{ item.label }}
              </p>
              <p
                v-if="item.sub"
                class="mt-0.5 font-mono text-[0.6rem] text-[#8a8378] sm:text-[0.65rem]"
              >
                {{ item.sub }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <figcaption v-if="caption" class="viz-caption">{{ caption }}</figcaption>
  </figure>
</template>
