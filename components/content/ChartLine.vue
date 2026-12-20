<script setup lang="ts">
import { computed, ref } from "vue";
import { useScrollReveal } from "~/composables/useScrollReveal";

export interface LinePoint {
  xIndex: number;
  y: number;
  display?: string;
}

export interface LineSeries {
  id: string;
  name: string;
  color?: string;
  dashed?: boolean;
  hollow?: boolean;
  area?: boolean;
  strokeWidth?: number;
  labelPosition?: "top" | "bottom" | "none";
  points: LinePoint[];
}

export interface LineStat {
  label: string;
  value: string;
  sub?: string;
  tone?: "accent" | "sage" | "ink";
}

export interface LineRef {
  value: number;
  label: string;
  emphasis?: boolean;
}

export interface LineCategory {
  label: string;
  sub?: string;
}

const props = withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    subtitle?: string;
    caption?: string;
    yLabel?: string;
    yMin: number;
    yMax: number;
    yTicks?: number[];
    yFormat?: "elo" | "percent" | "number";
    xCategories: LineCategory[];
    stats?: LineStat[];
    referenceLines?: LineRef[];
    series: LineSeries[];
    callout?: {
      xIndex: number;
      fromY: number;
      toY: number;
      label: string;
      offsetX?: number;
    };
    annotation?: {
      fromXIndex: number;
      toXIndex: number;
      y: number;
      label: string;
    };
  }>(),
  {
    eyebrow: "",
    subtitle: "",
    caption: "",
    yLabel: "",
    yFormat: "number",
    yTicks: () => [],
    stats: () => [],
    referenceLines: () => [],
  },
);

const plotEl = ref<HTMLElement | null>(null);
const { armed, revealed } = useScrollReveal(plotEl, {
  once: true,
  threshold: 0.15,
  rootMargin: "0px 0px -24px 0px",
});
const DRAW_MS = 1250;

// Fixed logical viewBox coordinates tuned for 44rem reading width and mobile scaling
const W = 820;
const H = 408;
const hasRightLabels = computed(() => props.referenceLines.length > 0);
const PX0 = 66;
const PX1 = computed(() => (hasRightLabels.value ? 674 : 784));
const PY0 = 28;
const PY1 = 334;
const INNER_X = 48;

const gradientId = computed(
  () =>
    `viz-area-${props.series.map((s) => s.id).join("-").replace(/[^a-zA-Z0-9-]/g, "") || "line"}`,
);

function tx(index: number): number {
  const span = Math.max(props.xCategories.length - 1, 1);
  return PX0 + INNER_X + (index / span) * (PX1.value - PX0 - 2 * INNER_X);
}

function ty(val: number): number {
  const span = Math.max(props.yMax - props.yMin, 1);
  return PY1 - ((val - props.yMin) / span) * (PY1 - PY0);
}

function formatTick(val: number): string {
  if (props.yFormat === "percent") return `${val}%`;
  if (props.yFormat === "elo") {
    if (val === 0) return "0";
    return val > 0 ? `+${val}` : `−${Math.abs(val)}`;
  }
  return `${val}`;
}

function formatPointValue(pt: LinePoint): string {
  if (pt.display) return pt.display;
  return formatTick(Math.round(pt.y));
}

function seriesPath(s: LineSeries): string {
  return s.points
    .map(
      (pt, i) =>
        `${i === 0 ? "M" : "L"} ${tx(pt.xIndex).toFixed(1)} ${ty(pt.y).toFixed(1)}`,
    )
    .join(" ");
}

function seriesAreaPath(s: LineSeries): string {
  if (s.points.length < 2) return "";
  const baselineVal =
    props.yMin <= 0 && props.yMax >= 0 ? 0 : props.yMin;
  const baseY = ty(baselineVal);
  const first = s.points[0];
  const last = s.points[s.points.length - 1];
  return (
    `M ${tx(first.xIndex).toFixed(1)} ${baseY.toFixed(1)} ` +
    s.points
      .map((pt) => `L ${tx(pt.xIndex).toFixed(1)} ${ty(pt.y).toFixed(1)}`)
      .join(" ") +
    ` L ${tx(last.xIndex).toFixed(1)} ${baseY.toFixed(1)} Z`
  );
}

function lineDelay(sIdx: number): number {
  return Math.min(sIdx, 5) * 110;
}

function lineStyle(s: LineSeries, sIdx: number): Record<string, string> {
  return { "--stagger-delay": `${lineDelay(sIdx) + (s.dashed ? DRAW_MS * 0.55 : 0)}ms`, "--draw-duration": `${DRAW_MS}ms` };
}

// Match the point reveals to the actual distance travelled by the line.
function dotDelay(s: LineSeries, sIdx: number, pIdx: number): string {
  let total = 0;
  let traversed = 0;
  for (let i = 1; i < s.points.length; i++) {
    const a = s.points[i - 1];
    const b = s.points[i];
    const length = Math.hypot(tx(b.xIndex) - tx(a.xIndex), ty(b.y) - ty(a.y));
    total += length;
    if (i <= pIdx) traversed += length;
  }
  return `${lineDelay(sIdx) + Math.round(DRAW_MS * (total ? traversed / total : 0))}ms`;
}

function statColor(tone?: LineStat["tone"]): string {
  if (tone === "sage") return "#3f6474";
  if (tone === "accent") return "#a23b2a";
  return "#0c0c0c";
}

// Interactive hover tooltip
const activeTip = ref<{
  x: number;
  y: number;
  seriesName: string;
  tier: string;
  value: string;
  color: string;
} | null>(null);

function showTip(s: LineSeries, pt: LinePoint) {
  const cat = props.xCategories[pt.xIndex];
  activeTip.value = {
    x: tx(pt.xIndex),
    y: ty(pt.y),
    seriesName: s.name,
    tier: cat ? (cat.sub ? `${cat.label} · ${cat.sub}` : cat.label) : `${Math.round(250 * 2 ** pt.xIndex)} ms`,
    value: formatPointValue(pt),
    color: s.color ?? "#a23b2a",
  };
}

function clearTip() {
  activeTip.value = null;
}

const calloutGeom = computed(() => {
  if (!props.callout) return null;
  const cx = tx(props.callout.xIndex);
  const yTop = Math.min(ty(props.callout.fromY), ty(props.callout.toY));
  const yBot = Math.max(ty(props.callout.fromY), ty(props.callout.toY));
  const midY = (yTop + yBot) / 2;
  const offsetX = props.callout.offsetX ?? 12;
  const width = Math.max(82, props.callout.label.length * 7.2 + 20);
  return { cx, yTop, yBot, midY, pillX: cx + offsetX, pillY: midY - 11, width };
});
</script>

<template>
  <figure
    class="viz-card not-prose chart-scroll-reveal"
    :class="{ 'is-armed': armed, 'is-revealed': revealed }"
  >

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="viz-title">{{ title }}</h3>
        <p v-if="subtitle" class="viz-subtitle">{{ subtitle }}</p>
      </div>

    </div>

    <div
      v-if="stats.length"
      class="mt-4 grid grid-cols-1 divide-y divide-[#e5e5e5] rounded-lg border border-[#e5e5e5] bg-[#f2f2f2] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <div v-for="(st, i) in stats" :key="`${st.label}-${i}`" class="px-4 py-2.5">
        <p class="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-[#727272]">
          {{ st.label }}
        </p>
        <p
          class="mt-0.5 font-sans text-[0.95rem] font-semibold tabular-nums"
          :style="{ color: statColor(st.tone) }"
        >
          {{ st.value }}
        </p>
        <p v-if="st.sub" class="text-[0.6875rem] text-[#666666]">
          {{ st.sub }}
        </p>
      </div>
    </div>

    <div
      class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e5e5e5] pt-3.5 text-[0.75rem] text-[#3d3d3d]"
    >
      <span
        v-for="s in series"
        :key="`leg-${s.id}`"
        class="inline-flex items-center gap-2"
      >
        <svg class="h-3 w-5 shrink-0" viewBox="0 0 22 10" aria-hidden="true">
          <line
            x1="0"
            y1="5"
            x2="22"
            y2="5"
            :stroke="s.color ?? '#a23b2a'"
            :stroke-width="s.dashed ? 1.8 : 2.5"
            :stroke-dasharray="s.dashed ? '4 3' : undefined"
            stroke-linecap="round"
          />
          <circle
            v-if="!s.dashed"
            cx="11"
            cy="5"
            r="3"
            :fill="s.hollow ? '#fafafa' : s.color ?? '#a23b2a'"
            :stroke="s.color ?? '#a23b2a'"
            stroke-width="1.6"
          />
        </svg>
        <span :class="s.dashed ? 'text-[#555555]' : 'font-medium text-[#0c0c0c]'">
          {{ s.name }}
        </span>
      </span>

      <span
        v-if="referenceLines.length"
        class="inline-flex items-center gap-2 text-[#555555]"
      >
        <svg class="h-3 w-5 shrink-0" viewBox="0 0 22 10" aria-hidden="true">
          <line
            x1="0"
            y1="5"
            x2="22"
            y2="5"
            stroke="#aaaaaa"
            stroke-width="1.4"
            stroke-dasharray="4 3"
          />
        </svg>
        <span>参考基线</span>
      </span>
    </div>

    <div ref="plotEl" class="mt-3 overflow-x-auto">
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        class="h-auto w-full min-w-[600px] select-none"
        role="img"
        :aria-label="title"
        @mouseleave="clearTip"
      >
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#a23b2a" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#a23b2a" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Y grid ticks -->
        <g v-for="tick in yTicks" :key="`yt-${tick}`">
          <line
            v-if="tick !== 0 || !referenceLines.some((r) => r.value === 0)"
            :x1="PX0"
            :y1="ty(tick)"
            :x2="PX1"
            :y2="ty(tick)"
            stroke="#e5e5e5"
            stroke-width="1"
            opacity="0.7"
          />
          <text
            :x="PX0 - 11"
            :y="ty(tick) + 4"
            text-anchor="end"
            font-size="11.5"
            :font-weight="tick === 0 ? 600 : 400"
            fill="#666666"
            font-family="JetBrains Mono, ui-monospace, monospace"
          >
            {{ formatTick(tick) }}
          </text>
        </g>

        <text
          v-if="yLabel"
          :x="16"
          :y="(PY0 + PY1) / 2"
          text-anchor="middle"
          font-size="11"
          fill="#555555"
          :transform="`rotate(-90 16 ${(PY0 + PY1) / 2})`"
        >
          {{ yLabel }}
        </text>

        <!-- Horizontal reference lines -->
        <g v-for="(refLine, rIdx) in referenceLines" :key="`ref-${rIdx}`">
          <line
            :x1="PX0"
            :y1="ty(refLine.value)"
            :x2="PX1"
            :y2="ty(refLine.value)"
            :stroke="refLine.emphasis ? '#777777' : '#aaaaaa'"
            :stroke-width="refLine.emphasis ? 1.4 : 1.1"
            :stroke-dasharray="refLine.emphasis ? '5 4' : '4 4'"
          />
          <text
            :x="PX1 + 10"
            :y="ty(refLine.value) + 4"
            font-size="11"
            :font-weight="refLine.emphasis ? 600 : 400"
            :fill="refLine.emphasis ? '#0c0c0c' : '#555555'"
            font-family="JetBrains Mono, ui-monospace, monospace"
          >
            {{ refLine.label }}
          </text>
        </g>

        <!-- Baseline & X categories -->
        <line
          :x1="PX0"
          :y1="PY1"
          :x2="PX1"
          :y2="PY1"
          stroke="#c0c0c0"
          stroke-width="1"
        />
        <g v-for="(cat, idx) in xCategories" :key="`xc-${idx}`">
          <line
            :x1="tx(idx)"
            :y1="PY1"
            :x2="tx(idx)"
            :y2="PY1 + 5"
            stroke="#c0c0c0"
            stroke-width="1"
          />
          <text
            :x="tx(idx)"
            :y="PY1 + 24"
            text-anchor="middle"
            font-size="12.5"
            font-weight="600"
            fill="#0c0c0c"
          >
            {{ cat.label }}
          </text>
          <text
            v-if="cat.sub"
            :x="tx(idx)"
            :y="PY1 + 41"
            text-anchor="middle"
            font-size="10.5"
            fill="#727272"
            font-family="JetBrains Mono, ui-monospace, monospace"
          >
            {{ cat.sub }}
          </text>
        </g>

        <!-- Area fill for marked series -->
        <path
          v-for="(s, sIdx) in series.filter((x) => x.area)"
          :key="`area-${s.id}`"
          :d="seriesAreaPath(s)"
          :fill="`url(#${gradientId})`"
          class="viz-area-fade"
          :style="{ '--stagger-delay': `${sIdx * 190 + 280}ms` }"
        />

        <!-- Optional horizontal comparison annotation -->
        <g
          v-if="annotation"
          class="viz-label-pop"
          :style="{ '--stagger-delay': '650ms' }"
        >
          <line
            :x1="tx(annotation.fromXIndex) + 8"
            :y1="ty(annotation.y)"
            :x2="tx(annotation.toXIndex) - 8"
            :y2="ty(annotation.y)"
            stroke="#777777"
            stroke-width="1"
            stroke-dasharray="2.5 3"
            opacity="0.6"
          />
          <rect
            :x="(tx(annotation.fromXIndex) + tx(annotation.toXIndex)) / 2 - 80"
            :y="ty(annotation.y) - 22"
            width="148"
            height="17"
            rx="4"
            fill="#fafafa"
            opacity="0.95"
          />
          <text
            :x="(tx(annotation.fromXIndex) + tx(annotation.toXIndex)) / 2 - 6"
            :y="ty(annotation.y) - 9.5"
            text-anchor="middle"
            font-size="10"
            font-weight="500"
            fill="#555555"
          >
            {{ annotation.label }}
          </text>
        </g>

        <!-- Vertical callout bracket -->
        <g
          v-if="callout && calloutGeom"
          class="viz-label-pop"
          :style="{ '--stagger-delay': '880ms' }"
        >
          <line
            :x1="calloutGeom.cx"
            :y1="calloutGeom.yTop + 10"
            :x2="calloutGeom.cx"
            :y2="calloutGeom.yBot - 10"
            stroke="#3f6474"
            stroke-width="1.8"
          />
          <polygon
            :points="`${calloutGeom.cx},${calloutGeom.yTop + 8} ${calloutGeom.cx - 3.6},${calloutGeom.yTop + 14.5} ${calloutGeom.cx + 3.6},${calloutGeom.yTop + 14.5}`"
            fill="#3f6474"
          />
          <circle
            :cx="calloutGeom.cx"
            :cy="calloutGeom.yBot - 9"
            r="2.2"
            fill="#3f6474"
          />
          <rect
            :x="calloutGeom.pillX"
            :y="calloutGeom.pillY"
            :width="calloutGeom.width"
            height="22"
            rx="11"
            fill="#edf0f1"
            stroke="#3f6474"
            stroke-width="0.75"
          />
          <text
            :x="calloutGeom.pillX + calloutGeom.width / 2"
            :y="calloutGeom.pillY + 14.8"
            text-anchor="middle"
            font-size="10.5"
            font-weight="600"
            fill="#3f6474"
          >
            {{ callout.label }}
          </text>
        </g>

        <!-- Series lines -->
        <path
          v-for="(s, sIdx) in series"
          :key="`line-${s.id}`"
          :d="seriesPath(s)"
          fill="none"
          :stroke="s.color ?? '#a23b2a'"
          :stroke-width="s.strokeWidth ?? (s.dashed ? 1.8 : 3)"
          :stroke-dasharray="s.dashed ? '5 4' : undefined"
          :pathLength="s.dashed ? undefined : 1"
          stroke-linecap="round"
          stroke-linejoin="round"
          :opacity="s.dashed ? 0.62 : 1"
          :class="s.dashed ? 'viz-label-pop' : 'viz-line-path'"
          :style="lineStyle(s, sIdx)"
        />

        <!-- Series markers & direct labels -->
        <g v-for="(s, sIdx) in series" :key="`pts-${s.id}`">
          <template v-if="!s.dashed">
            <g
              v-for="(pt, pIdx) in s.points"
              :key="`pt-${s.id}-${pIdx}`"
              class="cursor-pointer"
              tabindex="0"
              @mouseenter="showTip(s, pt)"
              @focus="showTip(s, pt)"
              @blur="clearTip"
            >
              <circle
                :cx="tx(pt.xIndex)"
                :cy="ty(pt.y)"
                r="13"
                fill="transparent"
              />
              <circle
                :cx="tx(pt.xIndex)"
                :cy="ty(pt.y)"
                :r="s.hollow ? 5.4 : 5.8"
                :fill="s.hollow ? '#fafafa' : s.color ?? '#a23b2a'"
                :stroke="s.hollow ? s.color ?? '#555555' : '#fafafa'"
                :stroke-width="s.hollow ? 2.4 : 2.3"
                class="viz-dot-pop"
                :style="{
                  '--stagger-delay': dotDelay(s, sIdx, pIdx),
                }"
              />
              <g
                v-if="s.labelPosition !== 'none'"
                class="viz-label-pop"
                :style="{
                  '--stagger-delay': dotDelay(s, sIdx, pIdx),
                }"
              >
                <rect
                  :x="tx(pt.xIndex) - 21"
                  :y="
                    s.labelPosition === 'bottom'
                      ? ty(pt.y) + 10
                      : ty(pt.y) - 28
                  "
                  width="42"
                  height="16"
                  rx="3"
                  fill="#fafafa"
                  opacity="0.94"
                />
                <text
                  :x="tx(pt.xIndex)"
                  :y="
                    s.labelPosition === 'bottom'
                      ? ty(pt.y) + 22
                      : ty(pt.y) - 16
                  "
                  text-anchor="middle"
                  :font-size="s.hollow ? 11.5 : 12.5"
                  :font-weight="s.hollow ? 600 : 700"
                  :fill="s.hollow ? '#555555' : '#a23b2a'"
                  font-family="JetBrains Mono, ui-monospace, monospace"
                >
                  {{ formatPointValue(pt) }}
                </text>
              </g>
            </g>
          </template>
        </g>

        <!-- SVG hover tooltip -->
        <g v-if="activeTip" pointer-events="none">
          <rect
            :x="Math.min(Math.max(activeTip.x - 86, PX0), W - 190)"
            :y="Math.max(activeTip.y - 68, 6)"
            width="172"
            height="46"
            rx="8"
            fill="#0c0c0c"
            opacity="0.94"
          />
          <circle
            :cx="Math.min(Math.max(activeTip.x - 86, PX0), W - 190) + 14"
            :cy="Math.max(activeTip.y - 68, 6) + 16"
            r="3.5"
            :fill="activeTip.color"
          />
          <text
            :x="Math.min(Math.max(activeTip.x - 86, PX0), W - 190) + 24"
            :y="Math.max(activeTip.y - 68, 6) + 20"
            font-size="10.5"
            font-weight="600"
            fill="#fafafa"
          >
            {{ activeTip.seriesName }}
          </text>
          <text
            :x="Math.min(Math.max(activeTip.x - 86, PX0), W - 190) + 14"
            :y="Math.max(activeTip.y - 68, 6) + 37"
            font-size="10.5"
            fill="#dddddd"
            font-family="JetBrains Mono, ui-monospace, monospace"
          >
            {{ activeTip.tier }} · {{ activeTip.value }}
          </text>
        </g>
      </svg>
    </div>

    <figcaption v-if="caption" class="viz-caption">{{ caption }}</figcaption>
  </figure>
</template>
