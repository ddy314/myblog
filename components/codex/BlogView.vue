<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  CODEX_2026_DATA,
  CODEX_CAPTIONS,
  CODEX_QUOTES,
  CODEX_SOUL_LIGHT,
  CODEX_SOUL_SHADOW,
  TOPIC_SHORT_NAMES,
  fmtNum,
  fmtTokens,
} from "~/data/codex2026";
import {
  drawCodexPoster,
  type PosterMode,
  type PosterTheme,
} from "~/utils/codexPoster";

const data = CODEX_2026_DATA;
const { showToast } = useToast();
const { previousRoute, goBackOrTo } = useNavigationHistory();

const backLabel = computed(() => {
  const prev = previousRoute.value?.path;
  if (!prev || prev === "/") return "返回首页";
  if (prev === "/posts" || prev.startsWith("/posts/")) return "返回阅读线";
  return "返回上一页";
});

// Reading progress bar (throttled with rAF)
const progress = ref(0);
let progressTicking = false;

function updateProgress() {
  progressTicking = false;
  if (!import.meta.client) return;
  const docHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  progress.value =
    docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
}

function onScroll() {
  if (progressTicking) return;
  progressTicking = true;
  window.requestAnimationFrame(updateProgress);
}

onMounted(() => {
  redrawPoster();
  updateProgress();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  }
});

function scrollToSection(id: string) {
  if (!import.meta.client) return;
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  el.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

// Tooltip state (SVG hover across charts)
const tip = ref<{
  show: boolean;
  x: number;
  y: number;
  title: string;
  lines: string[];
}>({
  show: false,
  x: 0,
  y: 0,
  title: "",
  lines: [],
});

function showTip(e: MouseEvent, title: string, lines: string[]) {
  if (typeof window === "undefined") return;
  tip.value = {
    show: true,
    x: Math.max(12, Math.min(window.innerWidth - 260, e.clientX + 14)),
    y: Math.max(12, Math.min(window.innerHeight - 110, e.clientY + 14)),
    title,
    lines,
  };
}

function hideTip() {
  tip.value.show = false;
}

// Y-01 Topics
const selectedTopicId = ref<string | null>(null);
const blogTopicColors = [
  "#0c0c0c",
  "#475d52",
  "#3f6474",
  "#6d5c4c",
  "#8b8b8b",
  "#52525b",
  "#78716c",
  "#a3a3a3",
];

// Y-02 Keywords & Voice
const kwTab = ref<"dna" | "tech" | "voice">("dna");
const sortedCatchphrases = computed(() =>
  data.keywords.catchphrases
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 10),
);
const voiceCoords = computed(() => {
  const pts = data.spoken_monthly;
  const W = 520;
  const H = 190;
  const pad = { l: 38, r: 16, t: 26, b: 28 };
  const maxY = 10;
  return pts.map((d, i) => ({
    x: pad.l + (i / (pts.length - 1)) * (W - pad.l - pad.r),
    y: H - pad.b - (d.p / maxY) * (H - pad.t - pad.b),
    ...d,
  }));
});
const voiceLinePath = computed(() =>
  voiceCoords.value
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" "),
);

// Y-03 24h Rhythm & 7x24 Matrix
const clockTab = ref<"bar" | "heat">("bar");
const maxHourly = Math.max(...data.hourly.map((h) => h.tokens), 1);
const dowLabels = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const maxDowCell = Math.max(...data.dow_hour.flat(), 1);

function hourBarColor(hour: number) {
  if (hour === 22) return "#c53030";
  if (hour >= 20 && hour <= 23) return "#0c0c0c";
  if (hour >= 4 && hour <= 6) return "#3f6474";
  if (hour >= 0 && hour <= 3) return "#475d52";
  return "#d4d4d4";
}

function dowCellFill(val: number) {
  const r = val / maxDowCell;
  if (r > 0.72) return "#c53030";
  if (r > 0.45) return "#0c0c0c";
  if (r > 0.24) return "#475d52";
  if (r > 0.08) return "#8fa89b";
  if (r > 0) return "#dce3df";
  return "#f2f2f2";
}

// Y-04 Longest Days & Latest Nights
const epicDay = ref<"0718" | "1118">("0718");
const epicDayData = computed(() =>
  epicDay.value === "0718" ? data.day_0718_hourly : data.day_1118_hourly,
);
const maxEpicDay = computed(() =>
  Math.max(...epicDayData.value.map((x) => x.tokens), 1),
);

// Y-05 Trends & Inflections
const trendTab = ref<"tok" | "sub" | "emo">("tok");
const maxMonthTok = Math.max(...data.monthly.map((m) => m.tokens), 1);
const maxMonthLev = Math.max(...data.monthly.map((m) => m.tok_per_msg), 1);
const trendPoints = computed(() => {
  const W = 720;
  const H = 230;
  const pad = { l: 48, r: 48, t: 24, b: 30 };
  const n = data.monthly.length;
  const stepX = (W - pad.l - pad.r) / n;
  return data.monthly.map((m, i) => {
    const cx = pad.l + i * stepX + stepX / 2;
    return {
      cx,
      levY: H - pad.b - (m.tok_per_msg / maxMonthLev) * (H - pad.t - pad.b),
      reasY: H - pad.b - (m.reason_pct / 60) * (H - pad.t - pad.b),
      m,
    };
  });
});
const emoPoints = computed(() => {
  const W = 720;
  const H = 230;
  const pad = { l: 48, r: 48, t: 24, b: 30 };
  const n = data.emotional_pulse.length;
  const stepX = (W - pad.l - pad.r) / n;
  return data.emotional_pulse.map((e, i) => {
    const cx = pad.l + i * stepX + stepX / 2;
    return {
      cx,
      pbY: H - pad.b - (e.pushback_pct / 20) * (H - pad.t - pad.b),
      prY: H - pad.b - (e.praise_pct / 20) * (H - pad.t - pad.b),
      e,
    };
  });
});

// Y-06 Pure-UTC 365-Day Calendar Heatmap & 43 Active Weeks Chronicle
interface CalCell {
  dStr: string;
  col: number;
  row: number;
  fill: string;
  isStreak: boolean;
  tok: number;
  msgs: number;
  h: number;
  late: number;
}
interface MonthTick {
  label: string;
  x: number;
}

const dayMap = new Map(
  data.daily.map((r) => [
    r[0],
    { tok: r[1], msgs: r[2], h: r[3], late: r[4] },
  ]),
);

const calendarData = computed(() => {
  const cells: CalCell[] = [];
  const monthTicks: MonthTick[] = [];
  const months = [
    "1月",
    "2月",
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月",
    "9月",
    "10月",
    "11月",
    "12月",
  ];
  const start = new Date(Date.UTC(2026, 0, 1));
  const end = new Date(Date.UTC(2026, 11, 13));
  const firstDow = (start.getUTCDay() + 6) % 7;
  const cur = new Date(start.getTime());
  let idx = 0;
  let lastM = -1;

  while (cur <= end) {
    const col = Math.floor((idx + firstDow) / 7);
    const row = (idx + firstDow) % 7;
    const m = cur.getUTCMonth();
    const dStr = `${cur.getUTCFullYear()}-${String(m + 1).padStart(2, "0")}-${String(cur.getUTCDate()).padStart(2, "0")}`;
    if (m !== lastM && (row === 0 || idx === 0)) {
      lastM = m;
      monthTicks.push({ label: months[m], x: 26 + col * 15 });
    }
    const info = dayMap.get(dStr);
    const tok = info ? info.tok : 0;
    let fill = "#f2f2f2";
    if (tok >= 200e6) fill = "#0c0c0c";
    else if (tok >= 80e6) fill = "#31493e";
    else if (tok >= 25e6) fill = "#5d7d6d";
    else if (tok > 0) fill = "#b8cac0";

    cells.push({
      dStr,
      col,
      row,
      fill,
      isStreak: dStr >= "2026-09-26" && dStr <= "2026-11-11",
      tok,
      msgs: info?.msgs ?? 0,
      h: info?.h ?? 0,
      late: info?.late ?? 0,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
    idx++;
  }
  return { cells, monthTicks };
});

const weekFilter = ref("all");
const weekQuery = ref("");
const weekSort = ref<"asc" | "desc" | "tok">("asc");
const weekSortLabels = {
  asc: "时间正序",
  desc: "时间倒序",
  tok: "算力降序",
};

const filteredWeeks = computed(() => {
  const q = weekQuery.value.trim().toLowerCase();
  const list = data.weekly.filter((w) => {
    if (weekFilter.value !== "all" && w.top_topic !== weekFilter.value)
      return false;
    if (
      q &&
      !`${w.summary} ${w.week} ${w.top_cwds.join(" ")} ${w.top_topic_name}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });
  const out = list.slice();
  if (weekSort.value === "desc") out.reverse();
  else if (weekSort.value === "tok") out.sort((a, b) => b.tokens - a.tokens);
  return out;
});

function cycleWeekSort() {
  weekSort.value =
    weekSort.value === "asc"
      ? "desc"
      : weekSort.value === "desc"
        ? "tok"
        : "asc";
}

// Y-09 Poster Studio (pure blog editorial editions)
const posterCanvas = ref<HTMLCanvasElement | null>(null);
const posterTheme = ref<PosterTheme>("paper");
const posterNick = ref("XIA · 2026");
const posterMode = ref<PosterMode>("hardcore");
const activeCap = ref<"flex" | "netease" | "meme">("flex");

function redrawPoster() {
  if (!posterCanvas.value) return;
  drawCodexPoster(posterCanvas.value, {
    theme: posterTheme.value,
    nick: posterNick.value,
    mode: posterMode.value,
  });
}

function downloadPoster() {
  if (!posterCanvas.value) return;
  redrawPoster();
  const a = document.createElement("a");
  a.download = `codex-2026-${posterTheme.value}.png`;
  a.href = posterCanvas.value.toDataURL("image/png");
  a.click();
  showToast("已导出 1080×1920 超清战报", "accent");
}

async function copyCaption() {
  try {
    await navigator.clipboard.writeText(CODEX_CAPTIONS[activeCap.value]);
    showToast("配文已复制到剪贴板", "accent");
  } catch {
    showToast("请手动选中上方文案复制");
  }
}

const chapterJumps = [
  { id: "sec-y01", code: "01", label: "话题" },
  { id: "sec-y02", code: "02", label: "词典" },
  { id: "sec-y03", code: "03", label: "节律" },
  { id: "sec-y04", code: "04", label: "极值" },
  { id: "sec-y05", code: "05", label: "拐点" },
  { id: "sec-y06", code: "06", label: "周报" },
  { id: "sec-y07", code: "07", label: "镜像" },
  { id: "sec-y08", code: "08", label: "金句" },
  { id: "sec-y09", code: "09", label: "海报" },
];
</script>

<template>
  <article class="mx-auto w-full max-w-layout">
    <!-- Reading Progress Line -->
    <div
      class="reading-progress"
      :style="{ transform: `scaleX(${progress})` }"
      aria-hidden="true"
    />

    <!-- Tooltip -->
    <div
      v-if="tip.show"
      class="pointer-events-none fixed z-50 max-w-[260px] rounded-md border border-outline bg-surface px-3 py-2 font-mono text-[0.7rem] text-ink shadow-soft"
      :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
    >
      <div class="font-medium text-ink">{{ tip.title }}</div>
      <div
        v-for="(ln, idx) in tip.lines"
        :key="idx"
        class="mt-0.5 text-ink-soft"
      >
        {{ ln }}
      </div>
    </div>

    <!-- Back Navigation -->
    <div class="enter">
      <button
        type="button"
        class="action-link group/back"
        @click="goBackOrTo('/')"
      >
        <svg
          class="h-3.5 w-3.5 transition-transform duration-200 group-hover/back:-translate-x-0.5"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9.5 3.5L5 8L9.5 12.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        {{ backLabel }}
      </button>
    </div>

    <!-- Editorial Header -->
    <header class="enter enter-d1 mt-6 border-b border-outline pb-12">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <span class="station-code">Y—26</span>
          <span class="eyebrow-label"
            >2026 ANNUAL REPORT · BEIJING TIME (UTC+8)</span
          >
        </div>

        <span class="meta-mono">853 日志 · 830 会话</span>
      </div>

      <h1
        class="mt-6 font-serif text-[1.875rem] font-medium leading-[1.2] tracking-tight text-ink sm:text-[2.625rem]"
      >
        2026，与 CodeX 的 117.9 亿次对话
      </h1>

      <p class="mt-5 max-w-[44rem] text-[1rem] leading-[1.9] text-ink-soft">
        无损解析 2026.01.30 — 2026.12.13 全部 <strong>853</strong> 份日志、<strong>830</strong> 个独立会话与
        <strong>83,969</strong> 次 API 调用（已剔除分叉代理继承造成的 12.4 亿重复计数，严格对齐东八区）。
        从话题分布、语言指纹、昼夜节律到 43 个活跃周编年史，完整记录这一年的人机协同轨迹。
      </p>

      <!-- Clean 4-column Hairline Summary Strip -->
      <dl
        class="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-outline py-7 sm:grid-cols-4"
      >
        <div>
          <dt class="meta-mono">去重总 Token</dt>
          <dd
            class="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink sm:text-[1.75rem]"
          >
            11.79B
          </dd>
          <dd class="mt-1 font-mono text-[0.7rem] text-ink-subtle">
            缓存命中 97.1% · 推理 45.1%
          </dd>
        </div>
        <div>
          <dt class="meta-mono">并肩作战天数</dt>
          <dd
            class="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink sm:text-[1.75rem]"
          >
            237 天
          </dd>
          <dd class="mt-1 font-mono text-[0.7rem] text-ink-subtle">
            最长连胜 47 天 (09.26→11.11)
          </dd>
        </div>
        <div>
          <dt class="meta-mono">最长日 / 最晚夜</dt>
          <dd
            class="mt-1.5 font-mono text-2xl font-medium tabular-nums text-accent sm:text-[1.75rem]"
          >
            13.97h
          </dd>
          <dd class="mt-1 font-mono text-[0.7rem] text-ink-subtle">
            07.18 连战 · 最晚 03:10 / 03:13
          </dd>
        </div>
        <div>
          <dt class="meta-mono">单句算力杠杆</dt>
          <dd
            class="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink sm:text-[1.75rem]"
          >
            12.8×
          </dd>
          <dd class="mt-1 font-mono text-[0.7rem] text-ink-subtle">
            04月 0.57M → 11月 7.29M/条
          </dd>
        </div>
      </dl>

      <!-- Wayfinding Station Quick Jump Strip -->
      <nav
        class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2"
        aria-label="章节快速定位"
      >
        <span class="eyebrow-label">线路导览</span>
        <button
          v-for="ch in chapterJumps"
          :key="ch.id"
          type="button"
          class="chip-control"
          @click="scrollToSection(ch.id)"
        >
          {{ ch.code }} {{ ch.label }}
        </button>
      </nav>
    </header>

    <!-- Connected Stations -->
    <div class="connector-line mt-14 space-y-16">
      <!-- Y-01 Topics -->
      <section id="sec-y01" class="scroll-mt-24 enter enter-d1">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—01</span>
            <span class="signage-label">八大核心话题与算力分配</span>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-[0.9375rem] leading-[1.85] text-ink-soft">
          反直觉的一组对照：按会话频次，<strong>二次元与影音产品（149 线程）、Arch Linux 折腾（95 线程）、博客（61 线程）</strong>占了日常的一半；
          但按重型算力，<strong>58.1%（68.4 亿 Token）</strong>倾泻在了<strong>前沿数论证明</strong>与 <strong>NeuroChess</strong> 两座主峰。
        </p>

        <!-- Minimal Segmented Bar -->
        <div class="mt-6 flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            v-for="(tp, idx) in data.topics"
            :key="tp.id"
            class="h-full transition-opacity duration-200 hover:opacity-75"
            :style="{
              width: `${Math.max(tp.pct, 1.2)}%`,
              backgroundColor: blogTopicColors[idx % blogTopicColors.length],
            }"
            @mousemove="
              showTip($event, tp.name, [
                `Token: ${fmtTokens(tp.tokens)} (${tp.pct}%)`,
                `人类线程: ${tp.human_threads} · 发言: ${tp.msgs}`,
              ])
            "
            @mouseleave="hideTip"
          />
        </div>

        <div class="mt-6 divide-y divide-outline border-y border-outline">
          <div
            v-for="(tp, idx) in data.topics"
            :key="tp.id"
            class="cursor-pointer py-4 transition-colors hover:bg-surface/60"
            @click="selectedTopicId = selectedTopicId === tp.id ? null : tp.id"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <div class="flex items-baseline gap-3">
                <span class="index-number index-number-zone">0{{ idx + 1 }}</span>
                <span class="text-[0.95rem] font-medium text-ink">
                  {{ TOPIC_SHORT_NAMES[tp.id] || tp.name }}
                </span>
              </div>
              <div class="flex items-baseline gap-4 font-mono text-xs tabular-nums">
                <span class="text-ink-subtle">{{ tp.human_threads }} 线程 · {{ tp.msgs }} 发言</span>
                <span class="font-medium text-ink">{{ fmtTokens(tp.tokens) }} ({{ tp.pct }}%)</span>
              </div>
            </div>

            <div class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                class="h-full rounded-full"
                :style="{
                  width: `${Math.max(2, (tp.pct / 38) * 100)}%`,
                  backgroundColor: blogTopicColors[idx % blogTopicColors.length],
                }"
              />
            </div>

            <div class="mt-2.5 flex flex-wrap gap-2">
              <span
                v-for="proj in tp.top_projects.slice(0, selectedTopicId === tp.id ? 6 : 4)"
                :key="proj.name"
                class="rounded border border-outline bg-surface px-2 py-0.5 font-mono text-[0.7rem] text-ink-soft"
              >
                {{ proj.name }} · {{ fmtTokens(proj.tokens) }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Y-02 Keywords & Voice -->
      <section id="sec-y02" class="scroll-mt-24 enter enter-d2">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—02</span>
            <span class="signage-label">沟通指纹与语言演化</span>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-[0.9375rem] leading-[1.85] text-ink-soft">
          剥离系统日志与协议噪声后，2,736 条纯人类发言揭示了一个<strong>严苛度 2.6 : 1</strong> 的指挥官轮廓，
          以及 8 月自研语音输入法 <code class="prose-inline-code">natsu-typeless</code> 上线后留下的真实听写破案现场。
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-6 border-b border-outline pb-2.5">
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': kwTab === 'dna' }"
            @click="kwTab = 'dna'"
          >
            精神指令 &amp; 口头禅
          </button>
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': kwTab === 'tech' }"
            @click="kwTab = 'tech'"
          >
            技术栈 &amp; 中文核心词
          </button>
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': kwTab === 'voice' }"
            @click="kwTab = 'voice'"
          >
            语音输入破案现场
          </button>
        </div>

        <Transition name="panel" mode="out-in">
          <!-- Tab 1: Catchphrases -->
          <div v-if="kwTab === 'dna'" key="dna" class="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div class="space-y-3">
              <div
                v-for="(item, idx) in sortedCatchphrases"
                :key="item.label"
                class="grid grid-cols-[minmax(118px,160px)_1fr_84px] items-center gap-3 text-sm"
              >
                <div class="truncate text-ink" :title="item.label">
                  {{ item.label.split(" (")[0] }}
                </div>
                <div class="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    class="h-full rounded-full"
                    :style="{
                      width: `${Math.max(4, (item.count / sortedCatchphrases[0].count) * 100)}%`,
                      backgroundColor: idx === 0 ? '#c53030' : idx < 3 ? '#475d52' : '#8b8b8b',
                    }"
                  />
                </div>
                <div class="text-right font-mono text-xs tabular-nums text-ink-subtle">
                  {{ item.count }} ({{ item.pct }}%)
                </div>
              </div>
            </div>

            <div class="space-y-5">
              <div class="border-l-2 border-accent pl-4">
                <div class="meta-mono">STRICTNESS RATIO · 严苛度</div>
                <div class="mt-1 font-mono text-3xl font-medium text-ink">2.6 : 1</div>
                <p class="mt-2 text-sm leading-relaxed text-ink-soft">
                  全年 <strong>296 条</strong>吐槽/纠偏对比 <strong>115 条</strong>明确夸奖。
                  最高频动词不是「帮我」，而是<strong>「不要 / 别 / 不许（16.5%）」</strong>。
                </p>
              </div>
              <div class="border-l-2 border-outline-strong pl-4">
                <div class="meta-mono">THE TWO-WORD LEVER · 二字核按钮</div>
                <p class="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  <strong>「继续 / 继续推进」（11.8%）</strong> 与 <strong>「直接」（11.4%）</strong>。
                  越到年末字数越短，而每一句「继续」背后都跟着数千万 Token 的自动推演。
                </p>
              </div>
            </div>
          </div>

          <!-- Tab 2: Tech & CN Keywords -->
          <div v-else-if="kwTab === 'tech'" key="tech" class="mt-6 grid gap-10 md:grid-cols-2">
            <div>
              <h3 class="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-ink-subtle">
                TOP 14 技术关键词（独立消息数）
              </h3>
              <div class="space-y-2.5">
                <div
                  v-for="t in data.keywords.tech.slice(0, 14)"
                  :key="t.term"
                  class="grid grid-cols-[120px_1fr_54px] items-center gap-3 text-sm"
                >
                  <span class="truncate font-mono text-xs text-ink">{{ t.term }}</span>
                  <div class="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      class="h-full rounded-full bg-[#3f6474]"
                      :style="{ width: `${Math.max(4, (t.count / data.keywords.tech[0].count) * 100)}%` }"
                    />
                  </div>
                  <span class="text-right font-mono text-xs tabular-nums text-ink-subtle">{{ t.count }}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 class="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-ink-subtle">
                TOP 14 中文高频核心词
              </h3>
              <div class="space-y-2.5">
                <div
                  v-for="c in data.keywords.cn.slice(0, 14)"
                  :key="c.word"
                  class="grid grid-cols-[100px_1fr_54px] items-center gap-3 text-sm"
                >
                  <span class="truncate text-ink">{{ c.word }}</span>
                  <div class="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      class="h-full rounded-full bg-[#475d52]"
                      :style="{ width: `${Math.max(4, (c.count / data.keywords.cn[0].count) * 100)}%` }"
                    />
                  </div>
                  <span class="text-right font-mono text-xs tabular-nums text-ink-subtle">{{ c.count }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 3: Voice Dictation Detective -->
          <div v-else key="voice" class="mt-6 grid items-center gap-8 lg:grid-cols-2">
            <div class="space-y-4">
              <h3 class="font-serif text-xl font-medium text-ink">
                自造 Wayland 语音输入法，然后把 PR 念成了「片儿」
              </h3>
              <p class="text-sm leading-relaxed text-ink-soft">
                7 月底立项自研 <code class="prose-inline-code">natsu-typeless</code> 后，8 月对话中的口语连接词（比如说 / 对吧 / 然后呢）
                从 <strong>1.9% 跃升至 8.5%（4.5×）</strong>，工作方式从「打字」转向「口述指挥」：
              </p>
              <div class="space-y-2.5 border-l-2 border-outline pl-4 text-sm text-ink-soft">
                <p>
                  <span class="font-mono text-xs text-accent">2026-12-04 21:08</span>
                  「那么我们目前剩下的这些<strong>片儿（PR）</strong>，还有多少是依然开放的？」
                </p>
                <p>
                  <span class="font-mono text-xs text-ink-subtle">2026-08-25 02:18</span>
                  「我认为这种角色应该像<strong>派（Pi）</strong>一样，它们是一个精简的框架……」
                </p>
                <p>
                  <span class="font-mono text-xs text-ink-subtle">2026-12-12 08:12</span>
                  「OK，好的，我现在要去认真处理一下我们的数据问题了……对吧？」
                </p>
              </div>
            </div>

            <div class="rounded-lg border border-outline bg-surface p-4">
              <div class="mb-2 font-mono text-[0.7rem] text-ink-subtle">
                各月口语 / 语音输入特征占比（%）
              </div>
              <svg viewBox="0 0 520 190" class="block h-auto w-full">
                <g v-for="v in [0, 5, 10]" :key="v">
                  <line
                    x1="38"
                    :y1="162 - (v / 10) * 136"
                    x2="504"
                    :y2="162 - (v / 10) * 136"
                    stroke="#e5e5e5"
                    stroke-dasharray="2 3"
                  />
                  <text
                    x="32"
                    :y="165 - (v / 10) * 136"
                    text-anchor="end"
                    fill="#8b8b8b"
                    font-family="JetBrains Mono, monospace"
                    font-size="9.5"
                  >
                    {{ v }}%
                  </text>
                </g>
                <path :d="voiceLinePath" fill="none" stroke="#0c0c0c" stroke-width="2" />
                <g v-for="c in voiceCoords" :key="c.m">
                  <circle
                    :cx="c.x"
                    :cy="c.y"
                    :r="c.m === '08' ? 5 : 3"
                    :fill="c.m === '08' ? '#c53030' : '#0c0c0c'"
                  />
                  <text
                    v-if="c.m === '08'"
                    :x="c.x"
                    :y="c.y - 10"
                    text-anchor="middle"
                    fill="#c53030"
                    font-family="JetBrains Mono, monospace"
                    font-size="10"
                    font-weight="600"
                  >
                    8月 8.5% (4.5×)
                  </text>
                  <text
                    :x="c.x"
                    y="180"
                    text-anchor="middle"
                    fill="#8b8b8b"
                    font-family="JetBrains Mono, monospace"
                    font-size="9.5"
                  >
                    {{ c.m }}月
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </Transition>
      </section>

      <!-- Y-03 24h Rhythm -->
      <section id="sec-y03" class="scroll-mt-24 enter enter-d3">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—03</span>
            <span class="signage-label">北京时间 24 小时节律</span>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-[0.9375rem] leading-[1.85] text-ink-soft">
          <strong>22:00–22:59 CST</strong> 是全年算力王座（<strong>13.07 亿 / 11.08%</strong>），
          <strong>21:00–23:59</strong> 吞掉全年 <strong>29.62%</strong>。而 07:00 仅 0.07%；更妙的是 04:00–06:59 你发送了
          <strong>0 条</strong>消息，CodeX 却独自替你跑完了 <strong>655 次 API / 1.00 亿 Token</strong>。
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-6 border-b border-outline pb-2.5">
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': clockTab === 'bar' }"
            @click="clockTab = 'bar'"
          >
            24 小时柱状分布
          </button>
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': clockTab === 'heat' }"
            @click="clockTab = 'heat'"
          >
            7×24 星期热力矩阵
          </button>
        </div>

        <div class="mt-5 rounded-lg border border-outline bg-surface p-5">
          <Transition name="panel" mode="out-in">
            <div v-if="clockTab === 'bar'" key="bar">
              <div class="mb-3 flex flex-wrap gap-4 font-mono text-[0.7rem] text-ink-subtle">
                <span class="inline-flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-sm bg-[#c53030]" /> 22:00 峰值</span>
                <span class="inline-flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-sm bg-[#0c0c0c]" /> 20–23 点夜战</span>
                <span class="inline-flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-sm bg-[#475d52]" /> 00–03 点深夜</span>
                <span class="inline-flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-sm bg-[#3f6474]" /> 04–06 点 AI 代跑</span>
                <span class="inline-flex items-center gap-1.5"><i class="inline-block h-2 w-2 rounded-sm bg-[#d4d4d4]" /> 日间常规</span>
              </div>
              <svg viewBox="0 0 720 200" class="block h-auto w-full">
                <g v-for="f in [0, 0.5, 1]" :key="f">
                  <line
                    x1="46"
                    :y1="170 - f * 142"
                    x2="704"
                    :y2="170 - f * 142"
                    stroke="#e5e5e5"
                    stroke-dasharray="2 3"
                  />
                  <text
                    x="40"
                    :y="173 - f * 142"
                    text-anchor="end"
                    fill="#8b8b8b"
                    font-family="JetBrains Mono, monospace"
                    font-size="9"
                  >
                    {{ fmtTokens(maxHourly * f) }}
                  </text>
                </g>
                <g v-for="(h, i) in data.hourly" :key="h.hour">
                  <rect
                    :x="48 + i * 27.3 + 2.5"
                    :y="170 - Math.max(2, (h.tokens / maxHourly) * 142)"
                    width="22"
                    :height="Math.max(2, (h.tokens / maxHourly) * 142)"
                    rx="2"
                    :fill="hourBarColor(h.hour)"
                    class="cursor-pointer transition-opacity hover:opacity-75"
                    @mousemove="
                      showTip($event, `${String(h.hour).padStart(2, '0')}:00 CST`, [
                        `Token: ${fmtTokens(h.tokens)} (${((h.tokens / data.meta.total_tokens) * 100).toFixed(2)}%)`,
                        `人类消息: ${h.msgs} 条 · API: ${fmtNum(h.calls)}`,
                      ])
                    "
                    @mouseleave="hideTip"
                  />
                  <text
                    v-if="i % 2 === 0"
                    :x="48 + i * 27.3 + 13.5"
                    y="188"
                    text-anchor="middle"
                    fill="#8b8b8b"
                    font-family="JetBrains Mono, monospace"
                    font-size="9"
                  >
                    {{ String(h.hour).padStart(2, "0") }}
                  </text>
                </g>
                <text
                  x="688"
                  y="18"
                  text-anchor="end"
                  fill="#c53030"
                  font-family="JetBrains Mono, monospace"
                  font-size="10"
                  font-weight="600"
                >
                  22:00 峰值 1.31B (11.1%)
                </text>
              </svg>
            </div>

            <div v-else key="heat" class="overflow-x-auto">
              <svg viewBox="0 0 800 245" class="block h-auto min-w-[600px] w-full">
                <text
                  v-for="h in 24"
                  :key="h"
                  :x="62 + (h - 1) * 30 + 13"
                  y="16"
                  text-anchor="middle"
                  fill="#8b8b8b"
                  font-family="JetBrains Mono, monospace"
                  font-size="9.5"
                >
                  {{ String(h - 1).padStart(2, "0") }}
                </text>
                <g v-for="(row, d) in data.dow_hour" :key="d">
                  <text
                    x="48"
                    :y="44 + d * 28"
                    text-anchor="end"
                    fill="#3d3d3d"
                    font-size="11.5"
                  >
                    {{ dowLabels[d] }}
                  </text>
                  <rect
                    v-for="(val, h) in row"
                    :key="h"
                    :x="62 + h * 30"
                    :y="28 + d * 28"
                    width="25"
                    height="22"
                    rx="3"
                    :fill="dowCellFill(val)"
                    class="cursor-pointer transition-opacity hover:opacity-75"
                    @mousemove="
                      showTip($event, `${dowLabels[d]} ${String(h).padStart(2, '0')}:00 CST`, [
                        `累计消耗: ${fmtTokens(val)}`,
                      ])
                    "
                    @mouseleave="hideTip"
                  />
                </g>
              </svg>
            </div>
          </Transition>
        </div>
      </section>

      <!-- Y-04 Extremes -->
      <section id="sec-y04" class="scroll-mt-24 enter enter-d4">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—04</span>
            <span class="signage-label">最漫长的一天与最孤独的深夜</span>
          </div>
        </div>

        <div class="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-2.5">
          <h3 class="font-serif text-xl font-medium text-ink">
            {{
              epicDay === "0718"
                ? "2026-07-18 · 13.97 小时马拉松（411.2M）"
                : "2026-11-18 · 10.15h / 600.6M 全年算力巅峰"
            }}
          </h3>
          <div class="flex items-center gap-5">
            <button
              type="button"
              class="chip-control"
              :class="{ 'chip-control-active': epicDay === '0718' }"
              @click="epicDay = '0718'"
            >
              07.18 抓包反作弊
            </button>
            <button
              type="button"
              class="chip-control"
              :class="{ 'chip-control-active': epicDay === '1118' }"
              @click="epicDay = '1118'"
            >
              11.18 数学巅峰夜
            </button>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-sm leading-relaxed text-ink-soft">
          {{
            epicDay === "0718"
              ? "00:30 你抓包 CodeX 在 NeuroChess 里偷用 Stockfish 作弊（「不要再搞这样的小花招！」），下令「继续」入睡后，它在 02:00–06:59 独自通宵 5 小时烧了 1.41 亿 Token「戴罪立功」，你中午醒来继续严审到 21:59。"
              : "09:57 至 23:49，你在 11 个钟头里连续指挥多智能体军团强攻 Type 11/13 椭圆 Chabauty 证明，单小时 10:00 飙至 100.9M，创 2026 单日最高 Token 纪录。"
          }}
        </p>

        <div class="mt-4 rounded-lg border border-outline bg-surface p-4">
          <svg viewBox="0 0 720 180" class="block h-auto w-full">
            <g v-for="f in [0, 0.5, 1]" :key="f">
              <line
                x1="46"
                :y1="150 - f * 120"
                x2="704"
                :y2="150 - f * 120"
                stroke="#e5e5e5"
                stroke-dasharray="2 3"
              />
              <text
                x="40"
                :y="153 - f * 120"
                text-anchor="end"
                fill="#8b8b8b"
                font-family="JetBrains Mono, monospace"
                font-size="9"
              >
                {{ fmtTokens(maxEpicDay * f) }}
              </text>
            </g>
            <g v-for="(d, i) in epicDayData" :key="d.hour">
              <rect
                :x="48 + i * 27.3 + 3"
                :y="150 - (d.tokens > 0 ? Math.max(2, (d.tokens / maxEpicDay) * 120) : 2)"
                width="21"
                :height="d.tokens > 0 ? Math.max(2, (d.tokens / maxEpicDay) * 120) : 2"
                rx="2"
                :fill="
                  d.tokens === 0
                    ? '#f2f2f2'
                    : epicDay === '0718' && i >= 2 && i <= 6
                      ? '#3f6474'
                      : '#0c0c0c'
                "
                class="cursor-pointer"
                @mousemove="
                  showTip(
                    $event,
                    `${epicDay === '0718' ? '07.18' : '11.18'} ${String(i).padStart(2, '0')}:00 CST`,
                    [`Token: ${fmtTokens(d.tokens)}`, `人类消息: ${d.msgs} 条`],
                  )
                "
                @mouseleave="hideTip"
              />
              <circle
                v-if="d.msgs > 0"
                :cx="48 + i * 27.3 + 13.5"
                :cy="Math.max(12, 150 - (d.tokens / maxEpicDay) * 120 - 7)"
                r="3"
                fill="#c53030"
              />
              <text
                :x="48 + i * 27.3 + 13.5"
                y="168"
                text-anchor="middle"
                fill="#8b8b8b"
                font-family="JetBrains Mono, monospace"
                font-size="8.5"
              >
                {{ String(i).padStart(2, "0") }}
              </text>
            </g>
            <text
              v-if="epicDay === '0718'"
              x="180"
              y="16"
              text-anchor="middle"
              fill="#3f6474"
              font-family="JetBrains Mono, monospace"
              font-size="9.5"
              font-weight="600"
            >
              02–06点 AI 无人通宵 141.1M (1.41亿) · 红点 = 人类发言
            </text>
          </svg>
        </div>

        <!-- 3 Midnight Records -->
        <div class="mt-8 grid gap-6 md:grid-cols-3">
          <div class="border-l-2 border-accent pl-4">
            <div class="meta-mono">最晚连续熬夜</div>
            <div class="mt-1 font-mono text-2xl font-medium text-accent">03:10:52</div>
            <div class="font-mono text-[0.7rem] text-ink-subtle">2026.08.31 CST · math-research-agent</div>
            <p class="mt-2 font-serif text-sm italic text-ink-soft">
              「同时对所有 agent 做错的题 让他们再做几次 直到对或者撞墙为止」
            </p>
          </div>
          <div class="border-l-2 border-[#475d52] pl-4">
            <div class="meta-mono">最执念审美凌晨</div>
            <div class="mt-1 font-mono text-2xl font-medium text-ink">03:04:32</div>
            <div class="font-mono text-[0.7rem] text-ink-subtle">2026.06.19 CST · NexPlay 连发 13 条</div>
            <p class="mt-2 font-serif text-sm italic text-ink-soft">
              「注意全局的圆角统一」
            </p>
          </div>
          <div class="border-l-2 border-outline-strong pl-4">
            <div class="meta-mono">最晚孤立时刻</div>
            <div class="mt-1 font-mono text-2xl font-medium text-ink">03:13:58</div>
            <div class="font-mono text-[0.7rem] text-ink-subtle">2026.08.26 CST · 隔 5.7h 排障 FreeToken</div>
            <p class="mt-2 text-sm text-ink-soft">
              全年 67 个深夜留下 295 条凌晨消息（仅 8 月占 110 条）。
            </p>
          </div>
        </div>
      </section>

      <!-- Y-05 Trends & Models -->
      <section id="sec-y05" class="scroll-mt-24 enter enter-d5">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—05</span>
            <span class="signage-label">四大历史拐点：从对话者到总指挥</span>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-[0.9375rem] leading-[1.85] text-ink-soft">
          单句输入从年初千字缩减至 11 月的 <strong>171 字</strong>，撬动算力却从 <strong>0.57M 跃升至 7.29M/条（12.8×）</strong>；
          9 月至 12 月主动打断次数暴跌 <strong>87%（45 → 1 次）</strong>，吐槽率腰斩而夸奖率翻 3 倍。
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-6 border-b border-outline pb-2.5">
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': trendTab === 'tok' }"
            @click="trendTab = 'tok'"
          >
            月度算力 × 12.8× 杠杆
          </button>
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': trendTab === 'sub' }"
            @click="trendTab = 'sub'"
          >
            多智能体 × 深度推理
          </button>
          <button
            type="button"
            class="chip-control"
            :class="{ 'chip-control-active': trendTab === 'emo' }"
            @click="trendTab = 'emo'"
          >
            打断暴跌 × 吐槽曲线
          </button>
        </div>

        <div class="mt-5 rounded-lg border border-outline bg-surface p-5">
          <Transition name="panel" mode="out-in">
            <svg v-if="trendTab === 'tok'" key="tok" viewBox="0 0 720 230" class="block h-auto w-full">
              <g v-for="f in [0, 0.5, 1]" :key="f">
                <line
                  x1="48"
                  :y1="200 - f * 176"
                  x2="672"
                  :y2="200 - f * 176"
                  stroke="#e5e5e5"
                  stroke-dasharray="2 3"
                />
                <text x="42" :y="203 - f * 176" text-anchor="end" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9">
                  {{ fmtTokens(maxMonthTok * f) }}
                </text>
                <text x="678" :y="203 - f * 176" text-anchor="start" fill="#c53030" font-family="JetBrains Mono, monospace" font-size="9">
                  {{ ((maxMonthLev * f) / 1e6).toFixed(1) }}M
                </text>
              </g>
              <g v-for="p in trendPoints" :key="p.m.month">
                <rect
                  :x="p.cx - 14"
                  :y="200 - Math.max(3, (p.m.tokens / maxMonthTok) * 176)"
                  width="28"
                  :height="Math.max(3, (p.m.tokens / maxMonthTok) * 176)"
                  rx="2"
                  :fill="p.m.month === '2026-11' ? '#0c0c0c' : p.m.month === '2026-08' ? '#475d52' : '#d4d4d4'"
                  class="cursor-pointer"
                  @mousemove="
                    showTip($event, p.m.month, [
                      `Token: ${fmtTokens(p.m.tokens)}`,
                      `杠杆: ${(p.m.tok_per_msg / 1e6).toFixed(2)}M/条`,
                      `主力模型: ${p.m.top_model}`,
                    ])
                  "
                  @mouseleave="hideTip"
                />
                <text :x="p.cx" y="218" text-anchor="middle" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9.5">
                  {{ p.m.month.slice(5) }}月
                </text>
              </g>
              <path
                :d="trendPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.levY.toFixed(1)}`).join(' ')"
                fill="none"
                stroke="#c53030"
                stroke-width="2.2"
              />
              <circle
                v-for="p in trendPoints"
                :key="`c-${p.m.month}`"
                :cx="p.cx"
                :cy="p.levY"
                r="3.2"
                fill="#c53030"
              />
            </svg>

            <svg v-else-if="trendTab === 'sub'" key="sub" viewBox="0 0 720 230" class="block h-auto w-full">
              <g v-for="v in [0, 30, 60]" :key="v">
                <line x1="48" :y1="200 - (v / 60) * 176" x2="672" :y2="200 - (v / 60) * 176" stroke="#e5e5e5" stroke-dasharray="2 3" />
                <text x="42" :y="203 - (v / 60) * 176" text-anchor="end" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9">
                  {{ v }}%
                </text>
              </g>
              <g v-for="p in trendPoints" :key="p.m.month">
                <rect
                  :x="p.cx - 14"
                  :y="200 - Math.max(2, (p.m.sub_pct / 60) * 176)"
                  width="28"
                  :height="Math.max(2, (p.m.sub_pct / 60) * 176)"
                  rx="2"
                  fill="#3f6474"
                  class="cursor-pointer"
                  @mousemove="
                    showTip($event, p.m.month, [
                      `子代理算力占比: ${p.m.sub_pct}%`,
                      `深度推理占输出: ${p.m.reason_pct}%`,
                    ])
                  "
                  @mouseleave="hideTip"
                />
                <text :x="p.cx" y="218" text-anchor="middle" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9.5">
                  {{ p.m.month.slice(5) }}月
                </text>
              </g>
              <path
                :d="trendPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.reasY.toFixed(1)}`).join(' ')"
                fill="none"
                stroke="#0c0c0c"
                stroke-width="2.2"
              />
              <circle v-for="p in trendPoints" :key="`r-${p.m.month}`" :cx="p.cx" :cy="p.reasY" r="3.2" fill="#0c0c0c" />
            </svg>

            <svg v-else key="emo" viewBox="0 0 720 230" class="block h-auto w-full">
              <g v-for="v in [0, 25, 50]" :key="v">
                <line x1="48" :y1="200 - (v / 50) * 176" x2="672" :y2="200 - (v / 50) * 176" stroke="#e5e5e5" stroke-dasharray="2 3" />
                <text x="42" :y="203 - (v / 50) * 176" text-anchor="end" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9">
                  {{ v }}次
                </text>
                <text x="678" :y="203 - (v / 50) * 176" text-anchor="start" fill="#475d52" font-family="JetBrains Mono, monospace" font-size="9">
                  {{ Math.round(v * 0.4) }}%
                </text>
              </g>
              <g v-for="pt in emoPoints" :key="pt.e.month">
                <rect
                  :x="pt.cx - 14"
                  :y="200 - Math.max(2, (pt.e.aborts / 50) * 176)"
                  width="28"
                  :height="Math.max(2, (pt.e.aborts / 50) * 176)"
                  rx="2"
                  fill="#c53030"
                  opacity="0.75"
                  class="cursor-pointer"
                  @mousemove="
                    showTip($event, pt.e.month, [
                      `打断次数: ${pt.e.aborts} 次`,
                      `吐槽率: ${pt.e.pushback_pct}% · 夸奖率: ${pt.e.praise_pct}%`,
                    ])
                  "
                  @mouseleave="hideTip"
                />
                <text :x="pt.cx" y="218" text-anchor="middle" fill="#8b8b8b" font-family="JetBrains Mono, monospace" font-size="9.5">
                  {{ pt.e.month.slice(5) }}月
                </text>
              </g>
              <path
                :d="emoPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.pbY.toFixed(1)}`).join(' ')"
                fill="none"
                stroke="#475d52"
                stroke-width="2"
              />
              <path
                :d="emoPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.prY.toFixed(1)}`).join(' ')"
                fill="none"
                stroke="#0c0c0c"
                stroke-dasharray="4 3"
                stroke-width="2"
              />
            </svg>
          </Transition>

          <!-- Four Milestones -->
          <div class="mt-6 grid gap-5 border-t border-outline pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div class="font-mono text-[0.7rem] text-ink-subtle">01 · 5–6月</div>
              <div class="mt-1 text-sm font-medium text-ink">Desktop 迁徙与产品井喷</div>
              <p class="mt-1 text-xs leading-relaxed text-ink-soft">月活升至 25 天，算力 +674%，NexPlay / 网易云 Rust 诞生。</p>
            </div>
            <div>
              <div class="font-mono text-[0.7rem] text-ink-subtle">02 · 7–8月</div>
              <div class="mt-1 text-sm font-medium text-ink">算力核爆与失眠狂飙</div>
              <p class="mt-1 text-xs leading-relaxed text-ink-soft">NeuroChess + 前沿数学启动，8 月 121 线程 / 110 条深夜发言。</p>
            </div>
            <div>
              <div class="font-mono text-[0.7rem] text-ink-subtle">03 · 10–11月</div>
              <div class="mt-1 text-sm font-medium text-ink">GPT-6 算力霸权巅峰</div>
              <p class="mt-1 text-xs leading-relaxed text-ink-soft">47 天连续打卡，11 月飙至 3.08B，深度推理破 50.1%。</p>
            </div>
            <div>
              <div class="font-mono text-[0.7rem] text-ink-subtle">04 · 10–12月</div>
              <div class="mt-1 text-sm font-medium text-ink">人机默契 × T3 Code</div>
              <p class="mt-1 text-xs leading-relaxed text-ink-soft">打断暴跌 87%，夸奖翻 3 倍，12 月子代理算力占 32.1%。</p>
            </div>
          </div>
        </div>

        <!-- Model Dynasty & Subagents -->
        <div class="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <h3 class="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-ink-subtle">
              模型朝代更迭（TOP 8 Token 实测）
            </h3>
            <div class="space-y-2.5">
              <div
                v-for="m in data.models.slice(0, 8)"
                :key="m.model"
                class="grid grid-cols-[135px_1fr_70px] items-center gap-3 text-sm"
              >
                <span class="truncate font-mono text-xs text-ink">{{ m.model }}</span>
                <div class="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    class="h-full rounded-full bg-ink"
                    :style="{ width: `${Math.max(4, (m.tokens / data.models[0].tokens) * 100)}%` }"
                  />
                </div>
                <span class="text-right font-mono text-xs tabular-nums text-ink-subtle">{{ fmtTokens(m.tokens) }}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 class="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-ink-subtle">
              220 个子代理与数字科学家军团（共吞下 13.08 亿 Token）
            </h3>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="s in data.subagents"
                :key="s.name"
                class="rounded border border-outline bg-surface px-2.5 py-1 font-mono text-xs text-ink-soft"
              >
                {{ s.name }} <span class="text-ink-subtle">×{{ s.count }}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Y-06 365 Heatmap & Weekly Chronicle -->
      <section id="sec-y06" class="scroll-mt-24 enter enter-d6">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—06</span>
            <span class="signage-label">365 天日历足迹与 {{ data.weekly.length }} 周完整周报</span>
          </div>
        </div>

        <div class="mt-5 rounded-lg border border-outline bg-surface p-5">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.7rem] text-ink-subtle">
            <span>2026.01.01 — 2026.12.13 · 红框标示 47 天连胜 (09.26→11.11)</span>
            <span>悬停任意方块查看当日战绩</span>
          </div>
          <div class="overflow-x-auto">
            <svg viewBox="0 0 800 132" class="block h-auto min-w-[540px] w-full">
              <text
                v-for="mt in calendarData.monthTicks"
                :key="mt.label"
                :x="mt.x"
                y="12"
                fill="#8b8b8b"
                font-family="JetBrains Mono, monospace"
                font-size="9.5"
              >
                {{ mt.label }}
              </text>
              <text
                v-for="(lbl, k) in ['一', '三', '五', '日']"
                :key="lbl"
                x="18"
                :y="31 + k * 28"
                text-anchor="end"
                fill="#8b8b8b"
                font-size="9.5"
              >
                {{ lbl }}
              </text>
              <rect
                v-for="cell in calendarData.cells"
                :key="cell.dStr"
                :x="26 + cell.col * 15"
                :y="22 + cell.row * 14"
                width="11.5"
                height="11.5"
                rx="2"
                :fill="cell.fill"
                :stroke="cell.isStreak ? '#c53030' : 'none'"
                stroke-width="0.9"
                class="cursor-pointer"
                @mousemove="
                  showTip(
                    $event,
                    cell.dStr,
                    cell.tok > 0
                      ? [
                          `Token: ${fmtTokens(cell.tok)}`,
                          `发言: ${cell.msgs} 条 · 活跃: ${cell.h}h`,
                          ...(cell.late ? [`凌晨发言: ${cell.late} 条`] : []),
                        ]
                      : ['休养生息日 (0 Tokens)'],
                  )
                "
                @mouseleave="hideTip"
              />
            </svg>
          </div>
        </div>

        <!-- Weekly Filter & Search -->
        <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-3">
          <div class="flex flex-wrap items-center gap-5">
            <button
              v-for="tab in [
                { k: 'all', l: `全部 ${data.weekly.length} 周` },
                { k: 'math_research', l: '前沿数学' },
                { k: 'neurochess', l: 'NeuroChess' },
                { k: 'ml_systems', l: 'AI/ML 系统' },
                { k: 'acgn_apps', l: '二次元/产品' },
                { k: 'linux_hack', l: 'Linux/效率' },
                { k: 'blog_writing', l: '博客' },
              ]"
              :key="tab.k"
              type="button"
              class="chip-control"
              :class="{ 'chip-control-active': weekFilter === tab.k }"
              @click="weekFilter = tab.k"
            >
              {{ tab.l }}
            </button>
          </div>

          <div class="flex items-center gap-2">
            <div class="input-shell max-w-[230px]">
              <input
                v-model="weekQuery"
                type="text"
                placeholder="搜索周报（如 圆角 / SF）"
                class="w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-subtle"
              />
            </div>
            <button
              type="button"
              class="rounded-md border border-outline bg-surface px-3 py-2 font-mono text-xs text-ink-soft hover:border-accent hover:text-ink"
              @click="cycleWeekSort"
            >
              {{ weekSortLabels[weekSort] }}
            </button>
          </div>
        </div>

        <div class="max-h-[540px] divide-y divide-outline overflow-y-auto border-b border-outline pr-1">
          <div
            v-for="w in filteredWeeks"
            :key="w.week"
            class="card-row py-4 transition-colors hover:bg-surface/60"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <div class="font-mono text-xs text-ink">
                <span class="font-medium">{{ w.week }}</span>
                <span class="ml-2 text-ink-subtle">({{ w.range }})</span>
              </div>
              <div class="font-mono text-xs font-medium tabular-nums text-ink">
                {{ fmtTokens(w.tokens) }}
              </div>
            </div>
            <p class="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {{ w.summary }}
            </p>
            <div class="mt-2 flex flex-wrap gap-4 font-mono text-[0.7rem] text-ink-subtle">
              <span>{{ w.active_days }} 天</span>
              <span>{{ w.h_msgs }} 条发言</span>
              <span>{{ w.top_topic_name.slice(0, 10) }}</span>
              <span v-if="w.late_msgs > 0" class="text-accent">凌晨 {{ w.late_msgs }} 条</span>
              <span>{{ w.top_model }}</span>
            </div>
          </div>
          <div v-if="!filteredWeeks.length" class="py-8 text-center text-sm text-ink-subtle">
            未匹配到对应周报记录
          </div>
        </div>
      </section>

      <!-- Y-07 Soul Mirror -->
      <section id="sec-y07" class="scroll-mt-24">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—07</span>
            <span class="signage-label">深入灵魂的镜子：光与影</span>
          </div>
        </div>

        <p class="mt-4 max-w-[44rem] text-[0.9375rem] leading-[1.85] text-ink-soft">
          如果我就是你，我会从这一年的对话里读出什么有益的、什么不益的？——不用星座算命，全由你自己的日志指标回答。
        </p>

        <div class="mt-8 grid gap-10 border-t border-outline pt-8 md:grid-cols-2">
          <div>
            <h3 class="font-serif text-lg font-medium text-ink">光 · 有益的五大底牌</h3>
            <div class="mt-5 space-y-6">
              <div v-for="item in CODEX_SOUL_LIGHT" :key="item.code" class="border-l-2 border-[#475d52] pl-4">
                <div class="font-mono text-xs text-[#475d52]">{{ item.code }}</div>
                <div class="mt-0.5 text-[0.95rem] font-medium text-ink">{{ item.title }}</div>
                <p class="mt-1 text-sm leading-relaxed text-ink-soft">{{ item.text }}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 class="font-serif text-lg font-medium text-ink">影 · 镜子里的五盏黄灯</h3>
            <div class="mt-5 space-y-6">
              <div v-for="item in CODEX_SOUL_SHADOW" :key="item.code" class="border-l-2 border-accent pl-4">
                <div class="font-mono text-xs text-accent">{{ item.code }}</div>
                <div class="mt-0.5 text-[0.95rem] font-medium text-ink">{{ item.title }}</div>
                <p class="mt-1 text-sm leading-relaxed text-ink-soft">{{ item.text }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Y-08 Verbatim Quotes -->
      <section id="sec-y08" class="scroll-mt-24">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—08</span>
            <span class="signage-label">原声金句档案</span>
          </div>
        </div>

        <div class="mt-6 grid gap-6 md:grid-cols-2">
          <blockquote
            v-for="q in CODEX_QUOTES"
            :key="q.time"
            class="flex flex-col justify-between border-l-2 border-outline py-1 pl-5"
          >
            <p class="font-serif text-[1rem] leading-[1.85] text-ink">
              「{{ q.text }}」
            </p>
            <footer class="mt-2.5 flex justify-between gap-3 font-mono text-[0.7rem] text-ink-subtle">
              <span>{{ q.time }}</span>
              <span>{{ q.context }}</span>
            </footer>
          </blockquote>
        </div>
      </section>

      <!-- Y-09 Share Poster Studio -->
      <section id="sec-y09" class="scroll-mt-24">
        <div class="station-node">
          <div class="signage-header">
            <span class="signage-indicator" aria-hidden="true" />
            <span class="signage-code">Y—09</span>
            <span class="signage-label">朋友圈 &amp; QQ 空间 1080×1920 战报工坊</span>
          </div>
        </div>

        <div class="mt-6 grid items-start gap-8 rounded-lg border border-outline bg-surface p-6 lg:grid-cols-[1fr_340px]">
          <div class="space-y-6">
            <div>
              <div class="meta-mono mb-2.5">1. 选择长图版式</div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="t in [
                    { k: 'paper', l: '暖白纸面版' },
                    { k: 'ink', l: '深墨书房版' },
                  ]"
                  :key="t.k"
                  type="button"
                  class="rounded-md border px-3 py-1.5 font-mono text-xs transition-colors"
                  :class="
                    posterTheme === t.k
                      ? 'border-ink bg-ink text-paper'
                      : 'border-outline bg-surface text-ink-soft hover:border-ink'
                  "
                  @click="posterTheme = t.k as PosterTheme; redrawPoster()"
                >
                  {{ t.l }}
                </button>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="field-label mb-1.5 block">2. 海报署名</label>
                <div class="input-shell">
                  <input
                    v-model="posterNick"
                    type="text"
                    class="w-full bg-transparent font-mono text-xs text-ink outline-none"
                    @input="redrawPoster"
                  />
                </div>
              </div>
              <div>
                <label class="field-label mb-1.5 block">3. 内容档位</label>
                <div class="input-shell">
                  <select
                    v-model="posterMode"
                    class="w-full bg-transparent text-xs text-ink outline-none"
                    @change="redrawPoster"
                  >
                    <option value="hardcore">硬核全开版（含 03:04 圆角彩蛋）</option>
                    <option value="clean">极简留白版（纯核心战绩）</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-3">
              <button type="button" class="button-primary" @click="downloadPoster">
                下载 1080×1920 超清 PNG
              </button>
              <button type="button" class="button-secondary" @click="redrawPoster">
                刷新预览
              </button>
            </div>

            <div class="border-t border-outline pt-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="meta-mono">4. 一键复制发圈文案</span>
                <div class="flex gap-4">
                  <button
                    v-for="c in [
                      { k: 'flex', l: '硬核战绩版' },
                      { k: 'netease', l: '深夜电台版' },
                      { k: 'meme', l: '极客幽默版' },
                    ]"
                    :key="c.k"
                    type="button"
                    class="chip-control"
                    :class="{ 'chip-control-active': activeCap === c.k }"
                    @click="activeCap = c.k as 'flex' | 'netease' | 'meme'"
                  >
                    {{ c.l }}
                  </button>
                </div>
              </div>
              <pre
                class="mt-3 whitespace-pre-wrap rounded-md border border-outline bg-surface-muted p-4 font-sans text-xs leading-relaxed text-ink-soft"
              >{{ CODEX_CAPTIONS[activeCap] }}</pre>
              <button type="button" class="button-secondary mt-3" @click="copyCaption">
                复制配文
              </button>
            </div>
          </div>

          <div class="flex flex-col items-center rounded-md border border-outline bg-paper p-4">
            <span class="mb-2 font-mono text-[0.65rem] text-ink-subtle">1080×1920 · 9:16 实时渲染</span>
            <canvas
              ref="posterCanvas"
              width="1080"
              height="1920"
              class="h-auto w-full max-w-[300px] rounded border border-outline shadow-soft"
            />
          </div>
        </div>
      </section>
    </div>
  </article>
</template>
