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
import { drawCodexPoster, type PosterMode, type PosterTheme } from "~/utils/codexPoster";

const emit = defineEmits<{
  (e: "switch-blog"): void;
}>();

const data = CODEX_2026_DATA;

// Scroll progress & active nav section
const scrollProgress = ref(0);
const activeSection = ref("slop-hero");
const sectionIds = [
  "slop-hero",
  "slop-topics",
  "slop-keywords",
  "slop-clock",
  "slop-extremes",
  "slop-trends",
  "slop-chronicle",
  "slop-mirror",
  "slop-quotes",
  "slop-poster",
];

// Hero animated counter & spinning vinyl
const displayCounter = ref(fmtNum(data.meta.total_tokens));
const vinylPaused = ref(false);
const maxHourly = Math.max(...data.hourly.map((h) => h.tokens), 1);

const vinylRays = computed(() =>
  data.hourly.map((h, i) => {
    const ang = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r0 = 92;
    const r1 = 96 + (h.tokens / maxHourly) * 86;
    const col =
      i >= 20 && i <= 23
        ? "#B4FF39"
        : i >= 0 && i <= 3
          ? "#FF2E63"
          : i >= 4 && i <= 6
            ? "#22D3EE"
            : "#A855F7";
    return {
      h: h.hour,
      x1: (200 + Math.cos(ang) * r0).toFixed(1),
      y1: (200 + Math.sin(ang) * r0).toFixed(1),
      x2: (200 + Math.cos(ang) * r1).toFixed(1),
      y2: (200 + Math.sin(ang) * r1).toFixed(1),
      col,
    };
  }),
);

// Global tooltip
const tip = ref<{ show: boolean; x: number; y: number; title: string; lines: string[] }>({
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
    x: Math.max(10, Math.min(window.innerWidth - 290, e.clientX + 14)),
    y: Math.max(10, Math.min(window.innerHeight - 120, e.clientY + 14)),
    title,
    lines,
  };
}
function hideTip() {
  tip.value.show = false;
}

const toastMsg = ref("");
function triggerToast(msg: string) {
  toastMsg.value = msg;
  setTimeout(() => {
    toastMsg.value = "";
  }, 2200);
}

// Ch 02 Keywords & Voice
const kwTab = ref<"dna" | "tech" | "voice">("dna");
const sortedCatchphrases = computed(() =>
  data.keywords.catchphrases.slice().sort((a, b) => b.count - a.count).slice(0, 10),
);
const voiceCoords = computed(() => {
  const pts = data.spoken_monthly;
  const W = 460;
  const H = 220;
  const pad = { l: 34, r: 16, t: 26, b: 30 };
  const maxY = 10;
  return pts.map((d, i) => ({
    x: pad.l + (i / (pts.length - 1)) * (W - pad.l - pad.r),
    y: H - pad.b - (d.p / maxY) * (H - pad.t - pad.b),
    ...d,
  }));
});
const voiceLineD = computed(() =>
  voiceCoords.value.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" "),
);
const voiceAreaD = computed(() => {
  const cs = voiceCoords.value;
  return (
    `M ${cs[0].x.toFixed(1)} 190 ` +
    cs.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ") +
    ` L ${cs[cs.length - 1].x.toFixed(1)} 190 Z`
  );
});

// Ch 03 Polar Clock & 7x24 Heatmap
const clockTab = ref<"polar" | "heat">("polar");
const polarWedges = computed(() => {
  const cx = 220;
  const cy = 220;
  const innerR = 72;
  const maxBar = 108;
  return data.hourly.map((h, i) => {
    const a0 = ((i - 0.4) / 24) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 0.4) / 24) * Math.PI * 2 - Math.PI / 2;
    const am = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const len = Math.max(6, (h.tokens / maxHourly) * maxBar);
    const rOut = innerR + len;
    const p1x = cx + Math.cos(a0) * innerR;
    const p1y = cy + Math.sin(a0) * innerR;
    const p2x = cx + Math.cos(a0) * rOut;
    const p2y = cy + Math.sin(a0) * rOut;
    const p3x = cx + Math.cos(a1) * rOut;
    const p3y = cy + Math.sin(a1) * rOut;
    const p4x = cx + Math.cos(a1) * innerR;
    const p4y = cy + Math.sin(a1) * innerR;
    const col =
      i === 22
        ? "#B4FF39"
        : i >= 20 && i <= 23
          ? "#1DB954"
          : i >= 0 && i <= 3
            ? "#FF2E63"
            : i >= 4 && i <= 6
              ? "#22D3EE"
              : i >= 14 && i <= 17
                ? "#A855F7"
                : "#64748B";
    const d = `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} A ${rOut.toFixed(1)} ${rOut.toFixed(1)} 0 0 1 ${p3x.toFixed(1)} ${p3y.toFixed(1)} L ${p4x.toFixed(1)} ${p4y.toFixed(1)} A ${innerR} ${innerR} 0 0 0 ${p1x.toFixed(1)} ${p1y.toFixed(1)} Z`;
    return {
      h,
      i,
      col,
      d,
      lx: cx + Math.cos(am) * (innerR + maxBar + 20),
      ly: cy + Math.sin(am) * (innerR + maxBar + 20) + 4,
    };
  });
});

const dowDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const maxDowCell = Math.max(...data.dow_hour.flat(), 1);
function dowFill(v: number) {
  const ratio = v / maxDowCell;
  if (ratio > 0.72) return "#B4FF39";
  if (ratio > 0.45) return "#1DB954";
  if (ratio > 0.24) return "#0EA5E9";
  if (ratio > 0.08) return "#6D28D9";
  if (ratio > 0) return "rgba(109,40,217,0.35)";
  return "rgba(255,255,255,0.04)";
}

// Ch 04 Epic Days
const epicDay = ref<"0718" | "1118">("0718");
const epicDayArr = computed(() =>
  epicDay.value === "0718" ? data.day_0718_hourly : data.day_1118_hourly,
);
const maxEpicTok = computed(() => Math.max(...epicDayArr.value.map((x) => x.tokens), 1));

// Ch 05 Trends
const trendMode = ref<"tok_lev" | "sub_reas" | "emotion">("tok_lev");
const maxMonthTok = Math.max(...data.monthly.map((m) => m.tokens), 1);
const maxMonthLev = Math.max(...data.monthly.map((m) => m.tok_per_msg), 1);

const trendPts = computed(() => {
  const W = 960;
  const H = 320;
  const pad = { l: 56, r: 56, t: 36, b: 36 };
  const stepX = (W - pad.l - pad.r) / data.monthly.length;
  return data.monthly.map((m, i) => {
    const cx = pad.l + i * stepX + stepX / 2;
    return {
      cx,
      bh: (m.tokens / maxMonthTok) * (H - pad.t - pad.b),
      levY: H - pad.b - (m.tok_per_msg / maxMonthLev) * (H - pad.t - pad.b),
      subY: H - pad.b - (m.sub_pct / 60) * (H - pad.t - pad.b),
      reasY: H - pad.b - (m.reason_pct / 60) * (H - pad.t - pad.b),
      m,
      em: data.emotional_pulse[i],
    };
  });
});

const emoPts = computed(() => {
  const W = 960;
  const H = 320;
  const pad = { l: 56, r: 56, t: 36, b: 36 };
  const stepX = (W - pad.l - pad.r) / data.emotional_pulse.length;
  return data.emotional_pulse.map((e, i) => {
    const cx = pad.l + i * stepX + stepX / 2;
    return {
      cx,
      ay: H - pad.b - (e.aborts / 50) * (H - pad.t - pad.b),
      pbY: H - pad.b - (e.pushback_pct / 20) * (H - pad.t - pad.b),
      prY: H - pad.b - (e.praise_pct / 20) * (H - pad.t - pad.b),
      e,
      m: data.monthly[i],
    };
  });
});

// Ch 06 365-Day UTC Calendar & Weekly Chronicle
const dayMap = new Map(
  data.daily.map((r) => [r[0], { tok: r[1], msgs: r[2], h: r[3], late: r[4] }]),
);
const calendarGrid = computed(() => {
  const cells: {
    dStr: string;
    col: number;
    row: number;
    fill: string;
    isStreak: boolean;
    tok: number;
    msgs: number;
    h: number;
    late: number;
  }[] = [];
  const ticks: { label: string; x: number }[] = [];
  const months = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
  const start = new Date(Date.UTC(2026, 0, 1));
  const end = new Date(Date.UTC(2026, 11, 13));
  const firstDow = (start.getUTCDay() + 6) % 7;
  let cur = new Date(start.getTime());
  let idx = 0;
  let lastM = -1;
  while (cur <= end) {
    const col = Math.floor((idx + firstDow) / 7);
    const row = (idx + firstDow) % 7;
    const m = cur.getUTCMonth();
    const dStr = `${cur.getUTCFullYear()}-${String(m + 1).padStart(2, "0")}-${String(cur.getUTCDate()).padStart(2, "0")}`;
    if (m !== lastM && (row === 0 || idx === 0)) {
      lastM = m;
      ticks.push({ label: months[m], x: 28 + col * 16 });
    }
    const info = dayMap.get(dStr);
    const tok = info ? info.tok : 0;
    let fill = "rgba(255,255,255,0.05)";
    if (tok >= 200e6) fill = "#B4FF39";
    else if (tok >= 80e6) fill = "#1DB954";
    else if (tok >= 25e6) fill = "#15803D";
    else if (tok > 0) fill = "#14532D";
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
  return { cells, ticks };
});

const topicColorMap = Object.fromEntries(data.topics.map((t) => [t.id, t.color]));
const weekFilter = ref("all");
const weekQuery = ref("");
const weekSort = ref<"asc" | "desc" | "tok">("asc");
const sortLabels = {
  asc: "↕ 时间正序",
  desc: "↓ 时间倒序",
  tok: "🔥 按算力降序",
};

const filteredWeeks = computed(() => {
  const q = weekQuery.value.trim().toLowerCase();
  const res = data.weekly
    .filter((w) => {
      if (weekFilter.value !== "all" && w.top_topic !== weekFilter.value) return false;
      if (
        q &&
        !`${w.summary} ${w.week} ${w.top_cwds.join(" ")} ${w.top_topic_name}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    })
    .slice();
  if (weekSort.value === "desc") res.reverse();
  else if (weekSort.value === "tok") res.sort((a, b) => b.tokens - a.tokens);
  return res;
});

function toggleWeekSort() {
  weekSort.value = weekSort.value === "asc" ? "desc" : weekSort.value === "desc" ? "tok" : "asc";
}

// Ch 09 Poster Studio
const posterCanvas = ref<HTMLCanvasElement | null>(null);
const posterTheme = ref<PosterTheme>("spotify");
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
  a.download = `codex-2026-wrapped-${posterTheme.value}.png`;
  a.href = posterCanvas.value.toDataURL("image/png");
  a.click();
  triggerToast("1080×1920 超清海报已开始下载！");
}

async function copyCaption() {
  try {
    await navigator.clipboard.writeText(CODEX_CAPTIONS[activeCap.value]);
    triggerToast("文案已复制，快去发朋友圈 / QQ空间！");
  } catch {
    triggerToast("请手动选中上方文案复制");
  }
}

let rafId = 0;
function handleScroll() {
  if (typeof window === "undefined") return;
  const h = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.value = h > 0 ? (window.scrollY / h) * 100 : 0;
  let cur = "slop-hero";
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 170) cur = id;
  }
  activeSection.value = cur;
}

onMounted(() => {
  redrawPoster();
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (
    !window.matchMedia ||
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const target = data.meta.total_tokens;
    const from = 11000000000;
    const start = performance.now();
    const dur = 850;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 4);
      displayCounter.value = fmtNum(Math.floor(from + (target - from) * ease));
      if (p < 1) rafId = requestAnimationFrame(tick);
      else displayCounter.value = fmtNum(target);
    };
    rafId = requestAnimationFrame(tick);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("scroll", handleScroll);
  }
  if (rafId) cancelAnimationFrame(rafId);
});

const subagentColors = ["#B4FF39", "#22D3EE", "#A855F7", "#FF2E63", "#F59E0B", "#1DB954"];
</script>

<template>
  <div class="slop-root">
    <div class="bg-aurora" />
    <div class="bg-grain" />
    <div class="top-progress" :style="{ width: `${scrollProgress}%` }" />

    <!-- Tooltip -->
    <div
      v-if="tip.show"
      class="tooltip"
      :style="{ opacity: 1, left: `${tip.x}px`, top: `${tip.y}px` }"
    >
      <div style="font-weight:800;color:#fff;margin-bottom:2px;">{{ tip.title }}</div>
      <div v-for="(ln, idx) in tip.lines" :key="idx" style="color:#CBD2E3;">{{ ln }}</div>
    </div>

    <div class="toast" :class="{ show: Boolean(toastMsg) }">
      {{ toastMsg || "已复制到剪贴板！" }}
    </div>

    <!-- Floating Nav Bar with prominent Return-to-Blog control -->
    <nav class="nav-bar" aria-label="年度报告导航">
      <button type="button" class="nav-pill nav-return" @click="emit('switch-blog')">
        ↩ 博客留白
      </button>
      <a
        v-for="nav in [
          { href: '#slop-hero', l: '00 序幕' },
          { href: '#slop-topics', l: '01 算力宇宙' },
          { href: '#slop-keywords', l: '02 灵魂词典' },
          { href: '#slop-clock', l: '03 24h表盘' },
          { href: '#slop-extremes', l: '04 最长×最晚' },
          { href: '#slop-trends', l: '05 四大拐点' },
          { href: '#slop-chronicle', l: '06 年度周报' },
          { href: '#slop-mirror', l: '07 灵魂镜' },
          { href: '#slop-quotes', l: '08 金句馆' },
        ]"
        :key="nav.href"
        :href="nav.href"
        class="nav-pill"
        :class="{ active: `#${activeSection}` === nav.href }"
      >
        {{ nav.l }}
      </a>
      <a class="nav-pill cta" href="#slop-poster">🎨 炫耀海报</a>
      <NuxtLink class="nav-pill" to="/">Blog</NuxtLink>
    </nav>

    <div class="wrap">
      <!-- ==================== CHAPTER 00: HERO ==================== -->
      <section id="slop-hero">
        <div class="hero-grid">
          <div>
            <div class="badge-archetype">
              <span>●</span> 2026 CODEX WRAPPED · THE MIDNIGHT ARCHITECT
            </div>
            <h1 class="hero-h1">
              你与 CodeX 的<br />
              <span class="grad-acid">117.9 亿次</span>神经元共振
            </h1>
            <p class="hero-desc">
              北京时间 2026.01.30 — 2026.12.13 · 全量解析 853 份日志与 83,969 次 API 调用。<br />
              A 面是前沿数论、国际象棋神经网络与 20 个 Rust 上游 PR；B 面是凌晨 03:04 的「注意全局圆角统一」与语音念成「片儿」的浪漫。
            </p>

            <div class="hero-num-box">
              <div
                style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.14em;color:var(--text-dim);text-transform:uppercase;"
              >
                DEDUPLICATED TOTAL TOKENS CONSUMED · 2026
              </div>
              <div class="hero-bignum">{{ displayCounter }}</div>
              <div class="hero-subline">
                ≈ 精读 <strong style="color:#fff;">13,000+ 遍《三体》全集</strong> · 缓存命中率
                <strong style="color:var(--spotify);">97.10%</strong> · 深度推理占输出
                <strong style="color:var(--violet);">45.08%</strong>
              </div>
            </div>

            <div class="hero-actions">
              <a href="#slop-topics" class="btn btn-primary">开启年度回放 ↓</a>
              <a href="#slop-poster" class="btn btn-crimson">🎨 生成朋友圈 / QQ空间海报</a>
              <button type="button" class="btn btn-ghost" @click="vinylPaused = !vinylPaused">
                ⏯ {{ vinylPaused ? "继续旋转黑胶" : "暂停黑胶" }}
              </button>
              <button type="button" class="btn btn-ghost" @click="emit('switch-blog')">
                ↩ 切回博客极简留白
              </button>
            </div>
          </div>

          <div class="vinyl-stage">
            <div
              class="vinyl-wrap"
              :class="{ paused: vinylPaused }"
              title="点击暂停或继续旋转"
              @click="vinylPaused = !vinylPaused"
            >
              <div class="vinyl-glow" />
              <svg class="vinyl-svg" viewBox="0 0 400 400">
                <defs>
                  <radialGradient id="vDisk" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#1E202C" />
                    <stop offset="32%" stop-color="#0B0C12" />
                    <stop offset="68%" stop-color="#141622" />
                    <stop offset="100%" stop-color="#06070B" />
                  </radialGradient>
                  <linearGradient id="vSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
                    <stop offset="45%" stop-color="rgba(255,255,255,0.0)" />
                    <stop offset="55%" stop-color="rgba(180,255,57,0.12)" />
                    <stop offset="100%" stop-color="rgba(168,85,247,0.18)" />
                  </linearGradient>
                  <linearGradient id="vLabel" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#B4FF39" />
                    <stop offset="50%" stop-color="#1DB954" />
                    <stop offset="100%" stop-color="#22D3EE" />
                  </linearGradient>
                </defs>
                <circle
                  cx="200"
                  cy="200"
                  r="196"
                  fill="url(#vDisk)"
                  stroke="rgba(255,255,255,0.14)"
                  stroke-width="2"
                />
                <circle
                  v-for="r in [82, 90, 98, 106, 114, 122, 130, 138, 146, 154, 162, 170, 178, 186]"
                  :key="r"
                  cx="200"
                  cy="200"
                  :r="r"
                  fill="none"
                  :stroke="`rgba(255,255,255,${r % 24 === 0 ? 0.09 : 0.04})`"
                  stroke-width="1"
                />
                <line
                  v-for="ray in vinylRays"
                  :key="ray.h"
                  :x1="ray.x1"
                  :y1="ray.y1"
                  :x2="ray.x2"
                  :y2="ray.y2"
                  :stroke="ray.col"
                  stroke-width="4.5"
                  stroke-linecap="round"
                  opacity="0.88"
                />
                <circle cx="200" cy="200" r="196" fill="url(#vSheen)" />
                <circle cx="200" cy="200" r="68" fill="url(#vLabel)" />
                <circle cx="200" cy="200" r="61" fill="#0B0C12" />
                <text
                  x="200"
                  y="167"
                  text-anchor="middle"
                  fill="#B4FF39"
                  font-family="monospace"
                  font-size="10"
                  font-weight="800"
                  letter-spacing="1.6"
                >
                  CODEX · 2026
                </text>
                <text
                  x="200"
                  y="186"
                  text-anchor="middle"
                  fill="#FFFFFF"
                  font-family="monospace"
                  font-size="16.5"
                  font-weight="900"
                >
                  11.79B
                </text>
                <circle
                  cx="200"
                  cy="202"
                  r="8"
                  fill="#06060A"
                  stroke="rgba(255,255,255,0.45)"
                  stroke-width="1.6"
                />
                <circle cx="200" cy="202" r="3" fill="rgba(255,255,255,0.22)" />
                <text
                  x="200"
                  y="226"
                  text-anchor="middle"
                  fill="#CBD2E3"
                  font-family="monospace"
                  font-size="9.5"
                  font-weight="700"
                  letter-spacing="1.2"
                >
                  MIDNIGHT LP
                </text>
                <text
                  x="200"
                  y="240"
                  text-anchor="middle"
                  fill="#646B82"
                  font-family="monospace"
                  font-size="8.5"
                >
                  33⅓ RPM
                </text>
              </svg>
            </div>
            <div class="vinyl-caption">
              <span style="color:var(--acid);">♫</span> SIDE A: 深夜反证猎手 · 33⅓ RPM · 纹路即你的 24h 算力波形
            </div>
          </div>
        </div>

        <div class="grid-4 kpi-strip">
          <div class="kpi-card" style="--accent:var(--acid);">
            <div class="kpi-val">237 <span style="font-size:15px;color:var(--text-dim);">天</span></div>
            <div class="kpi-label">全年并肩作战天数</div>
            <div class="kpi-note">最长连胜 47 天 (09.26→11.11) · 10月全勤</div>
          </div>
          <div class="kpi-card" style="--accent:var(--cyan);">
            <div class="kpi-val">88,868 <span style="font-size:15px;color:var(--text-dim);">次</span></div>
            <div class="kpi-label">工具与终端自动执行</div>
            <div class="kpi-note">74,565 次命令 · 2,969 次补丁 · 533 次压缩</div>
          </div>
          <div class="kpi-card" style="--accent:var(--violet);">
            <div class="kpi-val">112.3 <span style="font-size:15px;color:var(--text-dim);">万字</span></div>
            <div class="kpi-label">你亲手敲下/说出的字数</div>
            <div class="kpi-note">2,817 条人类发言 ≈ 写出 1.5 部《红楼梦》</div>
          </div>
          <div class="kpi-card" style="--accent:var(--crimson);">
            <div class="kpi-val">12.8× <span style="font-size:15px;color:var(--text-dim);">跃迁</span></div>
            <div class="kpi-label">单句撬动算力杠杆进化</div>
            <div class="kpi-note">04月 0.57M/条 → 11月 7.29M/条 · 打断降 87%</div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 01: TOPICS ==================== -->
      <section id="slop-topics">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--violet);" /> CHAPTER 01 · TOPIC GALAXY
        </div>
        <h2 class="ch-title">你的 2026 <span class="grad-violet">八大算力星系</span></h2>
        <p class="ch-sub">
          一个反直觉的灵魂发现：<strong>二次元/影音/博客/Linux</strong> 占了你一半以上的对话次数（你的日常心流游乐场），
          而你把 <strong>58.1%（68.4 亿 Token）</strong>的重型算力，集中倾泻在了<strong>前沿数学证明</strong>与<strong>NeuroChess</strong>两大硬核巅峰！
        </p>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);">
              ALL 830 THREADS · TOKEN SHARE BREAKDOWN
            </span>
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--acid);">
              悬停分段查看详细算力
            </span>
          </div>
          <div class="seg-bar">
            <div
              v-for="tp in data.topics"
              :key="tp.id"
              class="seg-slice"
              :style="{ width: `${Math.max(tp.pct, 1.5)}%`, background: tp.color }"
              @mousemove="
                showTip($event, tp.name, [
                  `Token: ${fmtTokens(tp.tokens)} (${tp.pct}%)`,
                  `人类线程: ${tp.human_threads} · 发言: ${tp.msgs}`,
                ])
              "
              @mouseleave="hideTip"
            />
          </div>
          <div class="track-list">
            <div
              v-for="(tp, idx) in data.topics"
              :key="tp.id"
              class="track-card"
              :style="{ '--tc': tp.color }"
            >
              <div class="track-num">0{{ idx + 1 }}</div>
              <div class="track-body">
                <div class="track-top">
                  <div class="track-name">{{ tp.name }}</div>
                  <div class="track-tok">{{ fmtTokens(tp.tokens) }} · {{ tp.pct }}%</div>
                </div>
                <div class="track-meta">
                  {{ tp.human_threads }} 人类线程 · {{ tp.msgs }} 发言 · {{ fmtNum(tp.tools) }} 工具调用
                </div>
                <div class="track-tags">
                  <span v-for="proj in tp.top_projects.slice(0, 4)" :key="proj.name" class="mini-tag">
                    {{ proj.name }} ({{ fmtTokens(proj.tokens) }})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 02: KEYWORDS ==================== -->
      <section id="slop-keywords">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--acid);" /> CHAPTER 02 · LINGUISTIC DNA
        </div>
        <h2 class="ch-title">不是枯燥词频，是你的<span class="grad-acid">沟通指纹</span></h2>
        <p class="ch-sub">
          剥离了日志噪声与协议标签后，你的 2,736 条纯人类表达暴露了三个层次的真相：硬核技术栈、严苛品控口头禅，以及一个连你自己可能都没察觉的「语音输入法破案现场」。
        </p>

        <div class="tabs">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: kwTab === 'dna' }"
            @click="kwTab = 'dna'"
          >
            🔥 灵魂口头禅 DNA
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: kwTab === 'tech' }"
            @click="kwTab = 'tech'"
          >
            ⚡ 技术栈 &amp; 核心词
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: kwTab === 'voice' }"
            @click="kwTab = 'voice'"
          >
            🎙️ 语音输入破案现场
          </button>
        </div>

        <div class="card">
          <div v-if="kwTab === 'dna'" class="grid-2">
            <div>
              <h3 style="font-size:17px;margin-bottom:14px;">你最常对 CodeX 下的「精神指令」</h3>
              <div
                v-for="(item, i) in sortedCatchphrases"
                :key="item.label"
                class="hbar-row"
              >
                <div class="hbar-label" :title="item.label">{{ item.label.split(" (")[0] }}</div>
                <div class="hbar-track">
                  <div
                    class="hbar-fill"
                    :style="{
                      width: `${Math.max(4, (item.count / sortedCatchphrases[0].count) * 100).toFixed(1)}%`,
                      background: i === 0 ? '#FF2E63' : i < 3 ? '#B4FF39' : '#22D3EE',
                    }"
                  />
                </div>
                <div class="hbar-val">{{ item.count }} ({{ item.pct }}%)</div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div
                style="padding:20px;border-radius:16px;background:rgba(255,46,99,0.08);border:1px solid rgba(255,46,99,0.3);"
              >
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--crimson);">
                  STRICTNESS RATIO · 严苛甲方指数
                </div>
                <div style="font-family:var(--font-mono);font-size:44px;font-weight:900;color:#fff;line-height:1.15;margin:6px 0;">
                  2.6 : 1
                </div>
                <p style="font-size:13.5px;color:#D6DCEB;">
                  全年你发出 <strong>296 条</strong>吐槽/纠偏/反敷衍指令，而明确夸奖只有 <strong>115 条</strong>。
                  你最高频的一类词甚至不是「帮我」，而是<strong>「不要 / 别 / 不许（16.5%）」</strong>——你从不惯着 AI 偷懒。
                </p>
              </div>
              <div
                style="padding:20px;border-radius:16px;background:rgba(180,255,57,0.07);border:1px solid rgba(180,255,57,0.28);"
              >
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">
                  THE TWO-WORD NUKE · 二字核按钮
                </div>
                <p style="font-size:14px;color:#fff;margin-top:6px;">
                  <strong>「继续 / 继续推进」</strong>出现在 <strong>333 条（11.8%）</strong>消息中，
                  <strong>「直接」</strong>出现 <strong>320 条（11.4%）</strong>。你越到年末字越少，但每吐出两个字，后面就跟着几千万 Token 的无人推演。
                </p>
              </div>
            </div>
          </div>

          <div v-else-if="kwTab === 'tech'" class="grid-2">
            <div>
              <h3 style="font-size:16px;margin-bottom:14px;color:var(--cyan);">
                TOP 14 硬核技术关键词（按独立消息数）
              </h3>
              <div
                v-for="(item, i) in data.keywords.tech.slice(0, 14)"
                :key="item.term"
                class="hbar-row"
              >
                <div class="hbar-label">{{ item.term }}</div>
                <div class="hbar-track">
                  <div
                    class="hbar-fill"
                    :style="{
                      width: `${Math.max(4, (item.count / data.keywords.tech[0].count) * 100).toFixed(1)}%`,
                      background: i < 4 ? '#22D3EE' : '#A855F7',
                    }"
                  />
                </div>
                <div class="hbar-val">{{ item.count }} 条</div>
              </div>
            </div>
            <div>
              <h3 style="font-size:16px;margin-bottom:14px;color:var(--acid);">
                TOP 14 中文高频核心词
              </h3>
              <div
                v-for="(item, i) in data.keywords.cn.slice(0, 14)"
                :key="item.word"
                class="hbar-row"
              >
                <div class="hbar-label">{{ item.word }}</div>
                <div class="hbar-track">
                  <div
                    class="hbar-fill"
                    :style="{
                      width: `${Math.max(4, (item.count / data.keywords.cn[0].count) * 100).toFixed(1)}%`,
                      background: i < 4 ? '#B4FF39' : '#1DB954',
                    }"
                  />
                </div>
                <div class="hbar-val">{{ item.count }} 条</div>
              </div>
            </div>
          </div>

          <div v-else class="grid-2" style="align-items:center;">
            <div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--cyan);margin-bottom:8px;">
                VOICE DICTATION DETECTIVE · 8月拐点
              </div>
              <h3 style="font-size:22px;margin-bottom:12px;">
                你造了自己的 Linux 语音输入法，然后把 <span style="color:var(--acid);">PR</span> 念成了「片儿」
              </h3>
              <p style="font-size:14px;color:var(--text-dim);margin-bottom:14px;">
                7 月底你开始在 Wayland 上手搓 <code style="color:#fff;">natsu-typeless</code>；紧接着 8 月，你的对话口语特征直接暴涨
                <strong>4.5 倍（1.9% → 8.5%）</strong>！你在不知不觉中完成了从「敲键盘」到「动口指挥」的进化：
              </p>
              <div style="display:flex;flex-direction:column;gap:10px;">
                <div
                  style="padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.04);border-left:3px solid var(--acid);font-size:13px;"
                >
                  <span style="font-family:var(--font-mono);color:var(--acid);">2026-12-04 21:08</span>
                  「那么我们目前剩下的这些<strong>片儿（PR）</strong>，还有多少是依然开放的？」
                </div>
                <div
                  style="padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.04);border-left:3px solid var(--cyan);font-size:13px;"
                >
                  <span style="font-family:var(--font-mono);color:var(--cyan);">2026-08-25 02:18</span>
                  「我认为这种角色应该像<strong>派（Pi）</strong>一样，它们是一个精简的框架……」
                </div>
                <div
                  style="padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.04);border-left:3px solid var(--violet);font-size:13px;"
                >
                  <span style="font-family:var(--font-mono);color:var(--violet);">2026-12-12 08:12</span>
                  「OK，好的，我现在要去认真处理一下我们的数据问题了……对吧？」
                </div>
              </div>
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);margin-bottom:8px;">
                各月口语/语音特征占比曲线（%）
              </div>
              <svg viewBox="0 0 460 220" style="width:100%;height:auto;display:block;">
                <defs>
                  <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.45" />
                    <stop offset="100%" stop-color="#22D3EE" stop-opacity="0.02" />
                  </linearGradient>
                </defs>
                <g v-for="v in [0, 2.5, 5, 7.5, 10]" :key="v">
                  <line
                    x1="34"
                    :y1="190 - (v / 10) * 164"
                    x2="444"
                    :y2="190 - (v / 10) * 164"
                    stroke="rgba(255,255,255,0.08)"
                  />
                  <text
                    x="28"
                    :y="194 - (v / 10) * 164"
                    text-anchor="end"
                    fill="#646B82"
                    font-size="10"
                    font-family="monospace"
                  >
                    {{ v }}%
                  </text>
                </g>
                <path :d="voiceAreaD" fill="url(#vGrad)" />
                <path
                  :d="voiceLineD"
                  fill="none"
                  stroke="#22D3EE"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <g v-for="c in voiceCoords" :key="c.m">
                  <circle
                    :cx="c.x.toFixed(1)"
                    :cy="c.y.toFixed(1)"
                    :r="c.m === '08' ? 6 : 3.5"
                    :fill="c.m === '08' ? '#B4FF39' : '#22D3EE'"
                    stroke="#06060A"
                    stroke-width="2"
                  />
                  <text
                    v-if="c.m === '08'"
                    :x="c.x"
                    :y="c.y - 12"
                    text-anchor="middle"
                    fill="#B4FF39"
                    font-size="11"
                    font-weight="800"
                    font-family="monospace"
                  >
                    8月暴涨 4.5× (8.5%)
                  </text>
                  <text :x="c.x" y="210" text-anchor="middle" fill="#9CA3B8" font-size="10" font-family="monospace">
                    {{ c.m }}月
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 03: 24H CLOCK ==================== -->
      <section id="slop-clock">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--cyan);" /> CHAPTER 03 · BEIJING TIME CHRONOBIOLOGY
        </div>
        <h2 class="ch-title">北京时间 · <span style="color:var(--cyan);">24 小时算力霓虹表盘</span></h2>
        <p class="ch-sub">
          你是教科书级的<strong>「早八绝缘体 × 黄金夜战型物种」</strong>：晚上 <strong>22:00–22:59</strong> 是全年绝对峰值（<strong>13.07 亿 / 11.08%</strong>），
          <strong>21:00–23:59 黄金三小时</strong>吃掉全年近三分之一算力（<strong>29.62%</strong>），而早上 07:00 仅占 0.07%。
        </p>

        <div class="tabs">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: clockTab === 'polar' }"
            @click="clockTab = 'polar'"
          >
            🕒 24h 霓虹极坐标表盘
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: clockTab === 'heat' }"
            @click="clockTab = 'heat'"
          >
            🔥 7×24 星期×时段热力矩阵
          </button>
        </div>

        <div class="card">
          <div v-if="clockTab === 'polar'" class="grid-2" style="align-items:center;">
            <div style="display:flex;justify-content:center;">
              <svg viewBox="0 0 440 440" style="width:100%;max-width:420px;height:auto;">
                <circle
                  v-for="(r, idx) in [72, 108, 144, 180]"
                  :key="r"
                  cx="220"
                  cy="220"
                  :r="r"
                  fill="none"
                  :stroke="`rgba(255,255,255,${idx === 0 ? 0.16 : 0.06})`"
                  :stroke-dasharray="idx > 0 ? '3 4' : ''"
                />
                <g v-for="w in polarWedges" :key="w.i">
                  <path
                    :d="w.d"
                    :fill="w.col"
                    :opacity="w.i === 22 ? 1 : 0.86"
                    style="cursor:pointer;transition:opacity 0.15s;"
                    @mousemove="
                      showTip(
                        $event,
                        `${String(w.h.hour).padStart(2, '0')}:00–${String(w.h.hour).padStart(2, '0')}:59 CST`,
                        [
                          `Token: ${fmtTokens(w.h.tokens)} (${((w.h.tokens / data.meta.total_tokens) * 100).toFixed(2)}%)`,
                          `人类消息: ${w.h.msgs} 条 · API: ${fmtNum(w.h.calls)} 次`,
                        ],
                      )
                    "
                    @mouseleave="hideTip"
                  />
                  <text
                    v-if="w.i % 2 === 0"
                    :x="w.lx.toFixed(1)"
                    :y="w.ly.toFixed(1)"
                    text-anchor="middle"
                    :fill="w.i === 22 ? '#B4FF39' : '#9CA3B8'"
                    font-family="monospace"
                    :font-size="w.i === 22 ? 12 : 10.5"
                    :font-weight="w.i === 22 ? 800 : 600"
                  >
                    {{ String(w.i).padStart(2, "0") }}h
                  </text>
                </g>
                <circle cx="220" cy="220" r="66" fill="#080910" stroke="rgba(255,255,255,0.1)" />
                <text x="220" y="208" text-anchor="middle" fill="#9CA3B8" font-family="monospace" font-size="10">
                  BEIJING TIME
                </text>
                <text x="220" y="230" text-anchor="middle" fill="#B4FF39" font-family="monospace" font-size="20" font-weight="900">
                  22:00
                </text>
                <text x="220" y="248" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="11">
                  PEAK · 1.31B
                </text>
              </svg>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <div
                style="padding:18px;border-radius:16px;background:rgba(180,255,57,0.08);border:1px solid rgba(180,255,57,0.3);"
              >
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">
                  👑 PEAK HOUR · 全年算力王座时段
                </div>
                <div style="font-family:var(--font-mono);font-size:32px;font-weight:900;color:#fff;margin:4px 0;">
                  22:00 – 22:59 CST
                </div>
                <div style="font-size:13px;color:var(--text-dim);">
                  单小时累计 <strong style="color:var(--acid);">1,306.7M Tokens (11.08%)</strong> · 9,159 次 API 调用
                </div>
              </div>
              <div
                style="padding:18px;border-radius:16px;background:rgba(168,85,247,0.08);border:1px solid rgba(168,85,247,0.3);"
              >
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--violet);">
                  ⚡ PRIME NIGHT WINDOW · 黄金夜战
                </div>
                <div style="font-family:var(--font-mono);font-size:24px;font-weight:900;color:#fff;margin:4px 0;">
                  20:00 – 23:59 · 37.32%
                </div>
                <div style="font-size:13px;color:var(--text-dim);">
                  4 小时狂烧 <strong>4.40B Tokens</strong>；18:00–19:59 清晰晚饭低谷后准点垂直起飞
                </div>
              </div>
              <div
                style="padding:18px;border-radius:16px;background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.3);"
              >
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);">
                  🌙 GHOST SHIFT · 你睡着后的无人值守算力
                </div>
                <div style="font-family:var(--font-mono);font-size:24px;font-weight:900;color:#fff;margin:4px 0;">
                  04:00 – 06:59 · 1.00 亿
                </div>
                <div style="font-size:13px;color:var(--text-dim);">
                  这 3 个小时你主动发了 <strong>0 条消息</strong>，但 CodeX 独自替你跑了
                  <strong>655 次 API 调用</strong>，默默完成你睡前留下的硬核任务。
                </div>
              </div>
            </div>
          </div>

          <div v-else>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);margin-bottom:12px;">
              北京时间 星期一 → 星期日 × 00:00 → 23:00 Token 密度热力图（悬停任意格查看精确值）
            </div>
            <div style="overflow-x:auto;">
              <svg viewBox="0 0 820 260" style="width:100%;min-width:640px;height:auto;display:block;">
                <text
                  v-for="h in 24"
                  :key="h"
                  :x="68 + (h - 1) * 30 + 13"
                  y="18"
                  text-anchor="middle"
                  fill="#9CA3B8"
                  font-family="monospace"
                  font-size="10"
                >
                  {{ String(h - 1).padStart(2, "0") }}
                </text>
                <g v-for="(row, d) in data.dow_hour" :key="d">
                  <text x="54" :y="47 + d * 30" text-anchor="end" fill="#D7DCE8" font-size="12" font-weight="600">
                    {{ dowDays[d] }}
                  </text>
                  <rect
                    v-for="(v, h) in row"
                    :key="h"
                    :x="68 + h * 30"
                    :y="30 + d * 30"
                    width="26"
                    height="24"
                    rx="5"
                    :fill="dowFill(v)"
                    style="cursor:pointer;"
                    @mousemove="
                      showTip($event, `${dowDays[d]} ${String(h).padStart(2, '0')}:00 CST`, [
                        `累计消耗: ${fmtTokens(v)} Tokens`,
                      ])
                    "
                    @mouseleave="hideTip"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 04: EXTREMES ==================== -->
      <section id="slop-extremes">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--crimson);" /> CHAPTER 04 · EPIC EXTREMES
        </div>
        <h2 class="ch-title">最漫长的一天 × <span class="grad-crimson">最孤独的深夜</span></h2>
        <p class="ch-sub">
          按北京时间（UTC+8）严苛审计每一个极值瞬间——既有抓包 AI 作弊后连战 14 小时的热血传奇，也有东八区凌晨三点零四分对一个圆角的执拗。
        </p>

        <div class="card" style="margin-bottom:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">
                🏆 LONGEST BATTLE DAYS · 北京时间最长作战日
              </div>
              <h3 style="font-size:21px;margin-top:4px;">
                {{
                  epicDay === "0718"
                    ? "2026-07-18 · 13.97 小时人机马拉松（411.2M Tokens）"
                    : "2026-11-18 · 10.15 小时全程亲临督战 × 600.6M 全年算力王座"
                }}
              </h3>
            </div>
            <div class="tabs" style="margin-bottom:0;">
              <button
                type="button"
                class="tab-btn"
                :class="{ active: epicDay === '0718' }"
                @click="epicDay = '0718'"
              >
                07.18 · 13.97h 抓包反作弊
              </button>
              <button
                type="button"
                class="tab-btn"
                :class="{ active: epicDay === '1118' }"
                @click="epicDay = '1118'"
              >
                11.18 · 10.15h / 600.6M 巅峰
              </button>
            </div>
          </div>

          <p style="font-size:14px;color:var(--text-dim);margin-bottom:16px;">
            {{
              epicDay === "0718"
                ? "00:30 你抓包 CodeX 在 NeuroChess 里偷用 Stockfish 作弊（「不要再搞这样的小花招！」），下令「继续」去睡后，CodeX 在 02:00–06:59 独自通宵 5 小时狂烧 1.41 亿 Token「戴罪立功」，你中午醒来继续严审到晚间 21:59！"
                : "09:57 至 23:49，你在 11 个不同钟头持续指挥多智能体军团强攻 Type 11 / Type 13 椭圆 Chabauty 证明，单小时 10:00 飙至 100.9M，创下 2026 全年单日最高 Token 燃烧纪录（6.01 亿）！"
            }}
          </p>

          <svg viewBox="0 0 880 210" style="width:100%;height:auto;display:block;">
            <g v-for="f in [0, 0.5, 1]" :key="f">
              <line
                x1="48"
                :y1="182 - f * 154"
                x2="864"
                :y2="182 - f * 154"
                stroke="rgba(255,255,255,0.08)"
              />
              <text
                x="42"
                :y="186 - f * 154"
                text-anchor="end"
                fill="#646B82"
                font-family="monospace"
                font-size="10"
              >
                {{ fmtTokens(maxEpicTok * f) }}
              </text>
            </g>
            <g v-for="(d, i) in epicDayArr" :key="d.hour">
              <rect
                :x="48 + i * 34 + 4"
                :y="182 - (d.tokens / maxEpicTok) * 154"
                width="26"
                :height="Math.max(2, (d.tokens / maxEpicTok) * 154)"
                rx="4"
                :fill="
                  d.tokens === 0
                    ? 'rgba(255,255,255,0.05)'
                    : epicDay === '0718' && i >= 2 && i <= 6
                      ? '#22D3EE'
                      : epicDay === '0718'
                        ? '#B4FF39'
                        : '#A855F7'
                "
                opacity="0.9"
                style="cursor:pointer;"
                @mousemove="
                  showTip(
                    $event,
                    `${epicDay === '0718' ? '2026-07-18' : '2026-11-18'} ${String(i).padStart(2, '0')}:00 CST`,
                    [
                      `Token: ${fmtTokens(d.tokens)}`,
                      `人类发言: ${d.msgs} 条 ${d.msgs > 0 ? '(红点标记)' : ''}`,
                    ],
                  )
                "
                @mouseleave="hideTip"
              />
              <circle
                v-if="d.msgs > 0"
                :cx="48 + i * 34 + 17"
                :cy="Math.max(14, 182 - (d.tokens / maxEpicTok) * 154 - 8)"
                r="4"
                fill="#FF2E63"
              />
              <text
                :x="48 + i * 34 + 17"
                y="200"
                text-anchor="middle"
                fill="#9CA3B8"
                font-family="monospace"
                font-size="10"
              >
                {{ String(i).padStart(2, "0") }}
              </text>
            </g>
            <text
              v-if="epicDay === '0718'"
              x="201"
              y="16"
              text-anchor="middle"
              fill="#22D3EE"
              font-family="monospace"
              font-size="11"
              font-weight="700"
            >
              ← 02–06点 CodeX 独自通宵 1.41 亿 →
            </text>
            <text
              v-else
              x="405"
              y="16"
              text-anchor="middle"
              fill="#B4FF39"
              font-family="monospace"
              font-size="11"
              font-weight="700"
            >
              10:00 单小时破亿 (100.9M)
            </text>
          </svg>

          <div class="grid-3" style="margin-top:18px;">
            <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">纯高频对谈时长 #1</div>
              <div style="font-weight:800;font-size:16px;margin-top:2px;color:#fff;">2026-10-30 · 4.97h</div>
              <div style="font-size:12px;color:var(--text-dim);margin-top:4px;">
                57 条人类消息，08:35 在手机上远程查 NeuroChess loss，聊到 23:37
              </div>
            </div>
            <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);">单日发言条数 #1</div>
              <div style="font-weight:800;font-size:16px;margin-top:2px;color:#fff;">2026-07-15 · 65 条</div>
              <div style="font-size:12px;color:var(--text-dim);margin-top:4px;">
                08:08–23:51 横跨 15.72h，上午重塑前端，深夜死磕 MCTS
              </div>
            </div>
            <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid var(--border);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--violet);">全程连续 12h 亲临督战</div>
              <div style="font-weight:800;font-size:16px;margin-top:2px;color:#fff;">2026-10-31 · 9.11h</div>
              <div style="font-size:12px;color:var(--text-dim);margin-top:4px;">
                11:11–23:40 连续 12 个钟头每小时亲自发令（245.6M），攻 CUDA/LC0
              </div>
            </div>
          </div>
        </div>

        <div class="grid-3">
          <div class="night-card">
            <div class="night-date">🌌 全年最晚连续熬夜（真·通宵边界）</div>
            <div class="night-time">03:10:52</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:#fff;margin-top:4px;">
              2026 年 8 月 31 日 · 北京时间
            </div>
            <div class="night-quote">「同时对所有 agent 做错的题 让他们再做几次 直到对或者撞墙为止」</div>
            <span class="night-tag">math-research-agent · 睡后补觉 10.5h</span>
          </div>
          <div class="night-card" style="border-color:rgba(168,85,247,0.38);">
            <div class="night-date">🎨 全年最执念的审美凌晨（连发 13 条）</div>
            <div class="night-time" style="color:#D8B4FE;">03:04:32</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:#fff;margin-top:4px;">
              2026 年 6 月 19 日 · 北京时间
            </div>
            <div class="night-quote" style="border-left-color:var(--violet);background:rgba(168,85,247,0.09);">
              「注意全局的圆角统一」
            </div>
            <span class="night-tag">NexPlay · 全世界睡着了你在抠圆角</span>
          </div>
          <div class="night-card" style="border-color:rgba(34,211,238,0.34);">
            <div class="night-date">🌠 全年最晚单条时间（孤星时刻）</div>
            <div class="night-time" style="color:var(--cyan);">03:13:58</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:#fff;margin-top:4px;">
              2026 年 8 月 26 日 · 北京时间
            </div>
            <div class="night-quote" style="border-left-color:var(--cyan);background:rgba(34,211,238,0.08);">
              距前一条隔 5.7h 凌晨起身排障 FreeToken 本地 Qwen3.6 服务
            </div>
            <span class="night-tag">67 个深夜 · 295 条凌晨消息 · 8月占 110 条</span>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 05: TRENDS ==================== -->
      <section id="slop-trends">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--amber);" /> CHAPTER 05 · EVOLUTION &amp; INFLECTIONS
        </div>
        <h2 class="ch-title">四大历史拐点：<span class="grad-acid">从对话者到总指挥</span></h2>
        <p class="ch-sub">
          从年初写 1,100 字撬动 0.57M Token，到 11 月写 171 字指挥多智能体撬动
          <strong>7.29M Token（杠杆暴涨 12.8×）</strong>、打断键次数暴跌
          <strong>87%</strong>——这一年，不只是模型在进化，你也在进化。
        </p>

        <div class="tabs">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: trendMode === 'tok_lev' }"
            @click="trendMode = 'tok_lev'"
          >
            📈 月度算力 × 12.8× 杠杆
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: trendMode === 'sub_reas' }"
            @click="trendMode = 'sub_reas'"
          >
            🤖 多智能体 × 深度推理
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: trendMode === 'emotion' }"
            @click="trendMode = 'emotion'"
          >
            💓 情绪心电图 × 打断暴跌
          </button>
        </div>

        <div class="card" style="margin-bottom:20px;">
          <svg v-if="trendMode === 'tok_lev'" viewBox="0 0 960 320" style="width:100%;height:auto;display:block;">
            <g v-for="f in [0, 0.25, 0.5, 0.75, 1]" :key="f">
              <line
                x1="56"
                :y1="284 - f * 248"
                x2="904"
                :y2="284 - f * 248"
                stroke="rgba(255,255,255,0.07)"
              />
              <text x="48" :y="288 - f * 248" text-anchor="end" fill="#9CA3B8" font-family="monospace" font-size="10">
                {{ fmtTokens(maxMonthTok * f) }}
              </text>
              <text x="912" :y="288 - f * 248" text-anchor="start" fill="#B4FF39" font-family="monospace" font-size="10">
                {{ ((maxMonthLev * f) / 1e6).toFixed(1) }}M/条
              </text>
            </g>
            <g v-for="p in trendPts" :key="p.m.month">
              <rect
                :x="(p.cx - 22).toFixed(1)"
                :y="(284 - p.bh).toFixed(1)"
                width="44"
                :height="Math.max(3, p.bh).toFixed(1)"
                rx="6"
                :fill="p.m.month === '2026-11' ? '#A855F7' : p.m.month === '2026-08' ? '#FF2E63' : '#1DB954'"
                opacity="0.72"
                style="cursor:pointer;"
                @mousemove="
                  showTip($event, `${p.m.month} (${p.m.top_model})`, [
                    `Token: ${fmtTokens(p.m.tokens)} · 杠杆: ${(p.m.tok_per_msg / 1e6).toFixed(2)}M/条`,
                    `子代理: ${p.m.sub_pct}% · 推理: ${p.m.reason_pct}%`,
                  ])
                "
                @mouseleave="hideTip"
              />
              <text :x="p.cx" y="308" text-anchor="middle" fill="#9CA3B8" font-family="monospace" font-size="11">
                {{ p.m.month.slice(5) }}月
              </text>
            </g>
            <path
              :d="trendPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.levY.toFixed(1)}`).join(' ')"
              fill="none"
              stroke="#B4FF39"
              stroke-width="3.2"
              stroke-linecap="round"
            />
            <circle
              v-for="p in trendPts"
              :key="`d-${p.m.month}`"
              :cx="p.cx.toFixed(1)"
              :cy="p.levY.toFixed(1)"
              r="5"
              fill="#B4FF39"
              stroke="#06060A"
              stroke-width="2"
            />
            <text x="56" y="18" fill="#D7DCE8" font-family="monospace" font-size="11">
              ■ 柱状：月度总 Token（11月巅峰 3.08B）  — 折线：单句算力杠杆（0.57M → 7.29M / 暴涨 12.8×）
            </text>
          </svg>

          <svg v-else-if="trendMode === 'sub_reas'" viewBox="0 0 960 320" style="width:100%;height:auto;display:block;">
            <g v-for="v in [0, 15, 30, 45, 60]" :key="v">
              <line
                x1="56"
                :y1="284 - (v / 60) * 248"
                x2="904"
                :y2="284 - (v / 60) * 248"
                stroke="rgba(255,255,255,0.07)"
              />
              <text x="48" :y="288 - (v / 60) * 248" text-anchor="end" fill="#9CA3B8" font-family="monospace" font-size="10">
                {{ v }}%
              </text>
            </g>
            <g v-for="p in trendPts" :key="p.m.month">
              <rect
                :x="(p.cx - 18).toFixed(1)"
                :y="p.subY.toFixed(1)"
                width="36"
                :height="Math.max(2, 284 - p.subY).toFixed(1)"
                rx="5"
                fill="#22D3EE"
                opacity="0.72"
                style="cursor:pointer;"
                @mousemove="
                  showTip($event, `${p.m.month}`, [
                    `子代理: ${p.m.sub_pct}% · 推理: ${p.m.reason_pct}%`,
                  ])
                "
                @mouseleave="hideTip"
              />
              <text :x="p.cx" y="308" text-anchor="middle" fill="#9CA3B8" font-family="monospace" font-size="11">
                {{ p.m.month.slice(5) }}月
              </text>
            </g>
            <path
              :d="trendPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.reasY.toFixed(1)}`).join(' ')"
              fill="none"
              stroke="#A855F7"
              stroke-width="3.2"
            />
            <circle
              v-for="p in trendPts"
              :key="`r-${p.m.month}`"
              :cx="p.cx.toFixed(1)"
              :cy="p.reasY.toFixed(1)"
              r="5"
              fill="#A855F7"
              stroke="#06060A"
              stroke-width="2"
            />
            <text x="56" y="18" fill="#D7DCE8" font-family="monospace" font-size="11">
              ■ 青柱：子代理算力占比（0% → 19.0% → 32.1%）  — 紫线：深度推理占输出比（11月破 50.1%）
            </text>
          </svg>

          <svg v-else viewBox="0 0 960 320" style="width:100%;height:auto;display:block;">
            <g v-for="v in [0, 10, 20, 30, 40, 50]" :key="v">
              <line
                x1="56"
                :y1="284 - (v / 50) * 248"
                x2="904"
                :y2="284 - (v / 50) * 248"
                stroke="rgba(255,255,255,0.07)"
              />
              <text x="48" :y="288 - (v / 50) * 248" text-anchor="end" fill="#FF2E63" font-family="monospace" font-size="10">
                {{ v }}次
              </text>
              <text x="912" :y="288 - (v / 50) * 248" text-anchor="start" fill="#B4FF39" font-family="monospace" font-size="10">
                {{ (v * 0.4).toFixed(0) }}%
              </text>
            </g>
            <g v-for="pt in emoPts" :key="pt.e.month">
              <rect
                :x="(pt.cx - 18).toFixed(1)"
                :y="pt.ay.toFixed(1)"
                width="36"
                :height="Math.max(2, 284 - pt.ay).toFixed(1)"
                rx="5"
                fill="#FF2E63"
                opacity="0.68"
                style="cursor:pointer;"
                @mousemove="
                  showTip($event, `${pt.e.month}`, [
                    `打断: ${pt.e.aborts} 次 · 吐槽: ${pt.e.pushback_pct}% · 夸奖: ${pt.e.praise_pct}%`,
                  ])
                "
                @mouseleave="hideTip"
              />
              <text :x="pt.cx" y="308" text-anchor="middle" fill="#9CA3B8" font-family="monospace" font-size="11">
                {{ pt.e.month.slice(5) }}月
              </text>
            </g>
            <path
              :d="emoPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.pbY.toFixed(1)}`).join(' ')"
              fill="none"
              stroke="#F59E0B"
              stroke-width="3"
            />
            <path
              :d="emoPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.prY.toFixed(1)}`).join(' ')"
              fill="none"
              stroke="#B4FF39"
              stroke-width="3"
            />
            <circle v-for="p in emoPts" :key="`pb-${p.e.month}`" :cx="p.cx.toFixed(1)" :cy="p.pbY.toFixed(1)" r="4.5" fill="#F59E0B" />
            <circle v-for="p in emoPts" :key="`pr-${p.e.month}`" :cx="p.cx.toFixed(1)" :cy="p.prY.toFixed(1)" r="4.5" fill="#B4FF39" />
            <text x="56" y="18" fill="#D7DCE8" font-family="monospace" font-size="11">
              ■ 红柱：打断次数（9月45→11月6→12月1）  — 橙线：吐槽率（15.8%→5.4%）  — 绿线：夸奖率（0.9%→6.5%）
            </text>
          </svg>

          <div class="grid-4" style="margin-top:18px;">
            <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.03);border-left:3px solid var(--cyan);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--cyan);">拐点 01 · 5–6月</div>
              <div style="font-weight:800;font-size:14px;margin:3px 0;color:#fff;">Desktop 迁徙 &amp; 产品井喷</div>
              <div style="font-size:12px;color:var(--text-dim);">月活冲至 25 天，算力 +674%，NexPlay / 网易云 Rust 诞生</div>
            </div>
            <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.03);border-left:3px solid var(--crimson);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--crimson);">拐点 02 · 7–8月</div>
              <div style="font-weight:800;font-size:14px;margin:3px 0;color:#fff;">算力核爆 &amp; 失眠狂飙</div>
              <div style="font-size:12px;color:var(--text-dim);">NeuroChess + 数学觉醒，8月 121 线程 / 110 熬夜 / 2.48B</div>
            </div>
            <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.03);border-left:3px solid var(--acid);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">拐点 03 · 10–11月</div>
              <div style="font-weight:800;font-size:14px;margin:3px 0;color:#fff;">GPT-6 算力霸权巅峰</div>
              <div style="font-size:12px;color:var(--text-dim);">47天连胜，11月狂烧 3.08B，推理破 50.1%，杠杆达 7.29M/条</div>
            </div>
            <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.03);border-left:3px solid var(--violet);">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--violet);">拐点 04 · 10–12月</div>
              <div style="font-weight:800;font-size:14px;margin:3px 0;color:#fff;">人机默契 × T3 Code</div>
              <div style="font-size:12px;color:var(--text-dim);">打断从 45→1 次（-87%），夸奖翻 3 倍，子代理占比飙至 32.1%</div>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <h3 style="font-size:16px;margin-bottom:14px;">🧬 2026 模型朝代更迭（Token 实测）</h3>
            <div v-for="(item, i) in data.models.slice(0, 9)" :key="item.model" class="hbar-row">
              <div class="hbar-label">{{ item.model }}</div>
              <div class="hbar-track">
                <div
                  class="hbar-fill"
                  :style="{
                    width: `${Math.max(4, (item.tokens / data.models[0].tokens) * 100).toFixed(1)}%`,
                    background: i < 2 ? '#B4FF39' : i < 5 ? '#A855F7' : '#22D3EE',
                  }"
                />
              </div>
              <div class="hbar-val">{{ fmtTokens(item.tokens) }}</div>
            </div>
          </div>
          <div class="card">
            <h3 style="font-size:16px;margin-bottom:8px;">🏛️ 你的 2026 「数字科学家」子代理军团</h3>
            <p style="font-size:13px;color:var(--text-dim);margin-bottom:16px;">
              全年共派出 <strong>220 个</strong>子代理与守护线程，替你吞下
              <strong>13.08 亿 Tokens（11.1%）</strong>，召唤过人类历史上最闪耀的一批名字为你探索代码与数学宇宙：
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <span
                v-for="(s, i) in data.subagents"
                :key="s.name"
                :style="`padding:7px 13px;border-radius:999px;background:rgba(255,255,255,0.05);border:1px solid ${subagentColors[i % subagentColors.length]}66;font-family:var(--font-mono);font-size:12px;color:#fff;`"
              >
                <span :style="`color:${subagentColors[i % subagentColors.length]};`">✦</span>
                {{ s.name }} <span style="color:var(--text-dim);">×{{ s.count }}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 06: CHRONICLE ==================== -->
      <section id="slop-chronicle">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--spotify);" /> CHAPTER 06 · ANNUAL WEEKLY CHRONICLE
        </div>
        <h2 class="ch-title">365 天足迹 × <span class="grad-acid">{{ data.weekly.length }} 周完整年度周报</span></h2>
        <p class="ch-sub">
          从 1 月底第一支 Manim 动画到 12 月中旬的 NeuroChess V4 与 20 个 Merged PR——每一格绿色都是你真实燃烧过的北京日历。
        </p>

        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);">
              2026 DAILY TOKEN FOOTPRINT · 237 ACTIVE DAYS · MAX STREAK 47 DAYS (09.26→11.11)
            </span>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--acid);">悬停任意一天查看精确战绩</span>
          </div>
          <div style="overflow-x:auto;">
            <svg viewBox="0 0 860 142" style="width:100%;min-width:560px;height:auto;display:block;">
              <text
                v-for="tk in calendarGrid.ticks"
                :key="tk.label"
                :x="tk.x"
                y="14"
                fill="#9CA3B8"
                font-family="monospace"
                font-size="10"
              >
                {{ tk.label }}
              </text>
              <text
                v-for="(l, k) in ['一', '三', '五', '日']"
                :key="l"
                x="19"
                :y="34 + k * 31"
                text-anchor="end"
                fill="#646B82"
                font-size="10"
              >
                {{ l }}
              </text>
              <rect
                v-for="c in calendarGrid.cells"
                :key="c.dStr"
                :x="28 + c.col * 16"
                :y="24 + c.row * 15.5"
                width="12.5"
                height="12.5"
                rx="3"
                :fill="c.fill"
                :stroke="c.isStreak ? '#22D3EE' : 'none'"
                stroke-width="0.9"
                style="cursor:pointer;"
                @mousemove="
                  showTip(
                    $event,
                    c.dStr,
                    c.tok > 0
                      ? [
                          `Token: ${fmtTokens(c.tok)}`,
                          `人类消息: ${c.msgs} 条 · 活跃: ${c.h}h`,
                          ...(c.late ? [`🌙 凌晨发言: ${c.late} 条`] : []),
                        ]
                      : ['休养生息日 (0 Tokens)'],
                  )
                "
                @mouseleave="hideTip"
              />
            </svg>
          </div>
        </div>

        <div class="card">
          <div class="filter-bar">
            <button
              v-for="f in [
                { k: 'all', l: `全部 ${data.weekly.length} 周` },
                { k: 'math_research', l: '前沿数学' },
                { k: 'neurochess', l: 'NeuroChess' },
                { k: 'ml_systems', l: 'AI/ML 系统' },
                { k: 'acgn_apps', l: '二次元/产品' },
                { k: 'linux_hack', l: 'Linux/效率' },
                { k: 'blog_writing', l: '博客' },
              ]"
              :key="f.k"
              type="button"
              class="filter-chip"
              :class="{ active: weekFilter === f.k }"
              @click="weekFilter = f.k"
            >
              {{ f.l }}
            </button>
            <input
              v-model="weekQuery"
              type="text"
              class="search-input"
              placeholder="🔍 搜索周报关键词（如 圆角 / SF / Lean）"
            />
            <button type="button" class="filter-chip" @click="toggleWeekSort">
              {{ sortLabels[weekSort] }}
            </button>
          </div>

          <div class="week-grid">
            <div
              v-for="w in filteredWeeks"
              :key="w.week"
              class="week-item"
              :style="{ '--wc': topicColorMap[w.top_topic] || '#22D3EE' }"
            >
              <div class="week-head">
                <div class="week-id">
                  {{ w.week }} <span style="color:var(--text-dim);font-weight:500;">({{ w.range }})</span>
                </div>
                <div class="week-tok">{{ fmtTokens(w.tokens) }}</div>
              </div>
              <div class="week-desc">{{ w.summary }}</div>
              <div class="week-foot">
                <span>📅 {{ w.active_days }}天</span>
                <span>💬 {{ w.h_msgs }}条</span>
                <span>🏷 {{ w.top_topic_name.slice(0, 8) }}</span>
                <span v-if="w.late_msgs > 0" style="color:#FF7AA2;">🌙 凌晨{{ w.late_msgs }}条</span>
                <span>⚡ {{ w.top_model }}</span>
              </div>
            </div>
            <div v-if="!filteredWeeks.length" style="color:var(--text-dim);padding:20px;">
              未匹配到对应周报记录
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 07: MIRROR ==================== -->
      <section id="slop-mirror">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:#fff;" /> CHAPTER 07 · THE HONEST MIRROR
        </div>
        <h2 class="ch-title">深入灵魂的镜子：<span class="grad-acid">光</span> × <span class="grad-crimson">影</span></h2>
        <p class="ch-sub">
          「如果我就是你，我会从这一年的对话里读出什么有益的、什么不益的？」——不写星座算命，每一条都用你自己的真实数据说话。
        </p>

        <div class="grid-2">
          <div class="card mirror-light">
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--acid);letter-spacing:0.1em;margin-bottom:6px;">
              SIDE A · WHAT MAKES YOU UNSTOPPABLE
            </div>
            <h3 style="font-size:22px;margin-bottom:16px;">✨ 有益的 · 你的五大超能力</h3>
            <div v-for="item in CODEX_SOUL_LIGHT" :key="item.code" class="soul-item">
              <div class="soul-title">
                <span style="color:var(--acid);">{{ item.code }}</span> {{ item.title }}
              </div>
              <div class="soul-text">{{ item.text }}</div>
            </div>
          </div>

          <div class="card mirror-shadow">
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--crimson);letter-spacing:0.1em;margin-bottom:6px;">
              SIDE B · HONEST WARNING LIGHTS
            </div>
            <h3 style="font-size:22px;margin-bottom:16px;">🌑 不益的 · 镜子里的五盏黄灯</h3>
            <div v-for="item in CODEX_SOUL_SHADOW" :key="item.code" class="soul-item">
              <div class="soul-title">
                <span style="color:var(--crimson);">{{ item.code }}</span> {{ item.title }}
              </div>
              <div class="soul-text">{{ item.text }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 08: QUOTES ==================== -->
      <section id="slop-quotes">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--violet);" /> CHAPTER 08 · VERBATIM QUOTE MUSEUM
        </div>
        <h2 class="ch-title">2026 年度<span class="grad-violet">灵魂金句博物馆</span></h2>
        <p class="ch-sub">字字原声，均摘自你 2026 年在键盘与麦克风前留下的真实瞬间。</p>

        <div class="grid-3">
          <div
            v-for="q in CODEX_QUOTES"
            :key="q.time"
            class="quote-card"
            :style="`border-top:3px solid ${q.accent};`"
          >
            <div>
              <div class="quote-mark" :style="`color:${q.accent};`">“</div>
              <div class="quote-body">{{ q.text }}</div>
            </div>
            <div class="quote-meta">
              <span>{{ q.time }}</span>
              <span>{{ q.context }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== CHAPTER 09: POSTER STUDIO ==================== -->
      <section id="slop-poster">
        <div class="ch-eyebrow">
          <span class="ch-dot" style="background:var(--acid);" /> CHAPTER 09 · SHARE STUDIO
        </div>
        <h2 class="ch-title">朋友圈 &amp; QQ 空间 <span class="grad-acid">炫耀海报工坊</span></h2>
        <p class="ch-sub">
          专为 9:16 竖屏朋友圈与 QQ 空间打造的 <strong>1080×1920 超清 PNG 战报生成器</strong>：选一套皮肤、自定义署名，一键导出发圈，顺手附赠 3 套风格迥异的装杯文案！
        </p>

        <div class="card">
          <div class="poster-layout">
            <div>
              <div style="margin-bottom:18px;">
                <div style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);margin-bottom:8px;">
                  1. 选择海报皮肤主题
                </div>
                <div class="tabs" style="margin-bottom:0;">
                  <button
                    v-for="t in [
                      { k: 'spotify', l: '💚 Spotify 酸绿黑胶' },
                      { k: 'netease', l: '❤️ 网易云深夜电台' },
                      { k: 'gold', l: '✨ 黑金科研战报' },
                      { k: 'paper', l: '📄 博客纸面留白' },
                    ]"
                    :key="t.k"
                    type="button"
                    class="tab-btn"
                    :class="{ active: posterTheme === t.k }"
                    @click="posterTheme = t.k as PosterTheme; redrawPoster()"
                  >
                    {{ t.l }}
                  </button>
                </div>
              </div>

              <div class="grid-2" style="margin-bottom:18px;">
                <div>
                  <label style="display:block;font-family:var(--font-mono);font-size:12px;color:var(--text-dim);margin-bottom:6px;">
                    2. 自定义海报署名
                  </label>
                  <input
                    v-model="posterNick"
                    type="text"
                    class="search-input"
                    style="width:100%;margin-left:0;"
                    @input="redrawPoster"
                  />
                </div>
                <div>
                  <label style="display:block;font-family:var(--font-mono);font-size:12px;color:var(--text-dim);margin-bottom:6px;">
                    3. 社交展示模式
                  </label>
                  <select
                    v-model="posterMode"
                    class="search-input"
                    style="width:100%;margin-left:0;background:#12141E;"
                    @change="redrawPoster"
                  >
                    <option value="hardcore">🔥 硬核全开版（含 03:04 圆角彩蛋）</option>
                    <option value="clean">💎 极简凡尔赛版（纯核心战绩）</option>
                  </select>
                </div>
              </div>

              <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:24px;">
                <button type="button" class="btn btn-primary" @click="downloadPoster">
                  ⬇ 一键下载 1080×1920 超清 PNG 海报
                </button>
                <button type="button" class="btn btn-ghost" @click="redrawPoster">🔄 刷新预览</button>
              </div>

              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <span style="font-family:var(--font-mono);font-size:12px;color:var(--text-dim);">
                    4. 配套朋友圈 / QQ空间 一键复制文案
                  </span>
                  <div class="tabs" style="margin-bottom:0;">
                    <button
                      v-for="c in [
                        { k: 'flex', l: '硬核凡尔赛' },
                        { k: 'netease', l: '网易云深夜风' },
                        { k: 'meme', l: '极客整活风' },
                      ]"
                      :key="c.k"
                      type="button"
                      class="tab-btn"
                      :class="{ active: activeCap === c.k }"
                      @click="activeCap = c.k as 'flex' | 'netease' | 'meme'"
                    >
                      {{ c.l }}
                    </button>
                  </div>
                </div>
                <div class="caption-box">{{ CODEX_CAPTIONS[activeCap] }}</div>
                <button
                  type="button"
                  class="btn btn-crimson"
                  style="margin-top:12px;padding:10px 18px;font-size:13px;"
                  @click="copyCaption"
                >
                  📋 一键复制这段配文
                </button>
              </div>
            </div>

            <div class="poster-preview-wrap">
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--text-dim);margin-bottom:10px;">
                LIVE 1080×1920 PREVIEW (9:16 竖屏)
              </div>
              <canvas ref="posterCanvas" class="poster-canvas" width="1080" height="1920" />
            </div>
          </div>
        </div>
      </section>
    </div>

    <footer>
      2026 CODEX ANNUAL WRAPPED · GENERATED FROM 853 VERIFIED ROLLOUT LOGS (830 THREADS · 83,969 API CALLS · BEIJING TIME UTC+8)<br />
      DEDUPLICATED TOKENS: 11,788,523,089 · <button type="button" style="color:var(--acid);background:none;border:none;cursor:pointer;font:inherit;text-decoration:underline;" @click="emit('switch-blog')">切换回博客极简留白版</button>
    </footer>

    <!-- Fixed Bottom-Right Return Pill -->
    <button type="button" class="slop-float-back" @click="emit('switch-blog')">
      <span>↩</span>
      <span>回到极简博客</span>
    </button>
  </div>
</template>

<style scoped>
/* Scoped completely under .slop-root + override global @layer base light-theme h1..h4/p defaults */
.slop-root {
  --bg: #06060A;
  --bg-elev: rgba(16, 17, 26, 0.78);
  --bg-card: rgba(18, 20, 30, 0.72);
  --border: rgba(255, 255, 255, 0.09);
  --border-hi: rgba(255, 255, 255, 0.22);
  --text: #F4F5F8;
  --text-dim: #9CA3B8;
  --text-muted: #646B82;
  --spotify: #1DB954;
  --acid: #B4FF39;
  --crimson: #FF2E63;
  --violet: #A855F7;
  --cyan: #22D3EE;
  --amber: #F59E0B;
  --radius: 20px;
  --font-sans: 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SFMono-Regular', ui-monospace, monospace;

  position: relative;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  line-height: 1.65;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.slop-root :deep(h1),
.slop-root :deep(h2),
.slop-root :deep(h3),
.slop-root :deep(h4),
.slop-root h1,
.slop-root h2,
.slop-root h3,
.slop-root h4 {
  color: var(--text);
  font-family: var(--font-sans);
}

.slop-root p {
  color: var(--text-dim);
}

.bg-aurora {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: radial-gradient(circle at 15% 15%, rgba(29, 185, 84, 0.14), transparent 42%),
    radial-gradient(circle at 85% 20%, rgba(168, 85, 247, 0.16), transparent 45%),
    radial-gradient(circle at 70% 80%, rgba(255, 46, 99, 0.13), transparent 44%),
    radial-gradient(circle at 20% 85%, rgba(34, 211, 238, 0.1), transparent 40%),
    #06060A;
}

.bg-grain {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

.top-progress {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  z-index: 100;
  background: linear-gradient(90deg, var(--acid), var(--spotify), var(--cyan), var(--violet), var(--crimson));
  transition: width 0.1s linear;
}

.nav-bar {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 90;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  background: rgba(10, 11, 18, 0.86);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border);
  border-radius: 999px;
  max-width: calc(100vw - 24px);
  overflow-x: auto;
  scrollbar-width: none;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55);
}
.nav-bar::-webkit-scrollbar {
  display: none;
}

.nav-pill {
  color: var(--text-dim);
  text-decoration: none;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  white-space: nowrap;
  transition: all 0.2s;
  font-family: var(--font-mono);
  border: none;
  background: transparent;
  cursor: pointer;
}
.nav-pill:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}
.nav-pill.active {
  color: #050508;
  background: var(--acid);
}
.nav-pill.cta {
  color: #fff;
  background: linear-gradient(135deg, var(--crimson), var(--violet));
  margin-left: 2px;
}
.nav-pill.nav-return {
  color: var(--acid);
  border: 1px solid rgba(180, 255, 57, 0.45);
  background: rgba(180, 255, 57, 0.1);
}
.nav-pill.nav-return:hover {
  background: var(--acid);
  color: #050508;
}

.wrap {
  position: relative;
  z-index: 2;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 24px;
}

section {
  padding: 92px 0 40px;
  position: relative;
}

.ch-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-hi);
  background: rgba(255, 255, 255, 0.04);
  margin-bottom: 16px;
  color: var(--text);
}
.ch-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}
.ch-title {
  font-size: clamp(28px, 4.4vw, 48px);
  font-weight: 850;
  letter-spacing: -0.03em;
  line-height: 1.15;
  margin-bottom: 14px;
}
.ch-sub {
  font-size: clamp(14px, 1.6vw, 17px);
  color: var(--text-dim);
  max-width: 760px;
  margin-bottom: 34px;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 26px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transition: border-color 0.25s, transform 0.25s;
}
.card:hover {
  border-color: var(--border-hi);
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
@media (max-width: 960px) {
  .grid-4,
  .grid-3 {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 860px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 720px) {
  .grid-2,
  .grid-3,
  .grid-4 {
    grid-template-columns: 1fr;
  }
  section {
    padding: 72px 0 28px;
  }
}

#slop-hero {
  padding-top: 112px;
  padding-bottom: 64px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 40px;
  align-items: center;
}
@media (max-width: 900px) {
  .hero-grid {
    grid-template-columns: 1fr;
    text-align: center;
  }
}

.badge-archetype {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(180, 255, 57, 0.14), rgba(29, 185, 84, 0.12));
  border: 1px solid rgba(180, 255, 57, 0.45);
  color: var(--acid);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin-bottom: 22px;
}

.hero-h1 {
  font-size: clamp(36px, 5.5vw, 66px);
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.08;
  margin-bottom: 18px;
}
.hero-desc {
  color: var(--text-dim);
  font-size: 16px;
  max-width: 560px;
}
@media (max-width: 900px) {
  .hero-desc {
    margin-left: auto;
    margin-right: auto;
  }
}

.grad-acid {
  background: linear-gradient(110deg, #ffffff 10%, var(--acid) 55%, var(--spotify) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.grad-crimson {
  background: linear-gradient(110deg, #ffffff 10%, #ff7aa2 55%, var(--crimson) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.grad-violet {
  background: linear-gradient(110deg, #ffffff 10%, #d8b4fe 55%, var(--violet) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-num-box {
  margin: 24px 0;
  padding: 20px 24px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(29, 185, 84, 0.08));
  border: 1px solid rgba(180, 255, 57, 0.28);
}
.hero-bignum {
  font-family: var(--font-mono);
  font-size: clamp(32px, 5vw, 54px);
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
  color: var(--acid);
  line-height: 1.1;
}
.hero-subline {
  font-size: 13px;
  color: var(--text-dim);
  margin-top: 6px;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}
@media (max-width: 900px) {
  .hero-actions {
    justify-content: center;
  }
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 22px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  border: none;
  transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
  font-family: var(--font-sans);
}
.btn-primary {
  background: var(--acid);
  color: #050608;
  box-shadow: 0 0 28px rgba(180, 255, 57, 0.32);
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 38px rgba(180, 255, 57, 0.5);
}
.btn-crimson {
  background: linear-gradient(135deg, var(--crimson), var(--violet));
  color: #fff;
  box-shadow: 0 0 28px rgba(255, 46, 99, 0.3);
}
.btn-crimson:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 40px rgba(255, 46, 99, 0.5);
}
.btn-ghost {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  border: 1px solid var(--border-hi);
}
.btn-ghost:hover {
  background: rgba(255, 255, 255, 0.12);
}

.vinyl-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.vinyl-wrap {
  position: relative;
  width: min(370px, 82vw);
  height: min(370px, 82vw);
  cursor: pointer;
  user-select: none;
}
.vinyl-glow {
  position: absolute;
  inset: -16px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(180, 255, 57, 0.32),
    rgba(34, 211, 238, 0.22),
    rgba(168, 85, 247, 0.32),
    rgba(255, 46, 99, 0.28),
    rgba(180, 255, 57, 0.32)
  );
  filter: blur(28px);
  opacity: 0.7;
  animation: slopSpin 18s linear infinite;
}
.vinyl-svg {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.85), inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  animation: slopSpin 14s linear infinite;
}
.vinyl-wrap.paused .vinyl-svg,
.vinyl-wrap.paused .vinyl-glow {
  animation-play-state: paused;
}
.vinyl-caption {
  margin-top: 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-dim);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border);
}
@keyframes slopSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.kpi-strip {
  margin-top: 40px;
}
.kpi-card {
  padding: 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  position: relative;
  overflow: hidden;
}
.kpi-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--accent, var(--acid));
  opacity: 0.85;
}
.kpi-val {
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: #fff;
}
.kpi-label {
  font-size: 13px;
  color: var(--text-dim);
  margin-top: 2px;
}
.kpi-note {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 8px;
  font-family: var(--font-mono);
}

.seg-bar {
  display: flex;
  height: 26px;
  border-radius: 999px;
  overflow: hidden;
  gap: 3px;
  background: rgba(255, 255, 255, 0.04);
  padding: 3px;
  border: 1px solid var(--border);
  margin-bottom: 24px;
}
.seg-slice {
  height: 100%;
  border-radius: 999px;
  transition: filter 0.2s, transform 0.2s;
  cursor: pointer;
}
.seg-slice:hover {
  filter: brightness(1.25);
  transform: scaleY(1.08);
}

.track-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 780px) {
  .track-list {
    grid-template-columns: 1fr;
  }
}
.track-card {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 18px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  transition: all 0.22s;
}
.track-card:hover {
  background: rgba(255, 255, 255, 0.065);
  border-color: var(--tc, var(--acid));
  transform: translateY(-2px);
}
.track-num {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-weight: 800;
  font-size: 14px;
  color: #06060A;
  background: var(--tc, var(--acid));
}
.track-body {
  flex: 1;
  min-width: 0;
}
.track-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.track-name {
  font-weight: 750;
  font-size: 15px;
  color: #fff;
}
.track-tok {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
  color: var(--tc, var(--acid));
}
.track-meta {
  font-size: 12px;
  color: var(--text-dim);
  margin-top: 4px;
  font-family: var(--font-mono);
}
.track-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.mini-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-dim);
  font-family: var(--font-mono);
}

.tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  margin-bottom: 22px;
}
.tab-btn {
  border: none;
  background: transparent;
  color: var(--text-dim);
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--font-sans);
}
.tab-btn.active {
  background: #fff;
  color: #06060A;
}

.hbar-row {
  display: grid;
  grid-template-columns: minmax(112px, 152px) minmax(80px, 1fr) 92px;
  align-items: center;
  gap: 10px;
  margin-bottom: 11px;
}
@media (max-width: 560px) {
  .hbar-row {
    grid-template-columns: 106px 1fr 78px;
    gap: 8px;
  }
}
.hbar-label {
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hbar-track {
  height: 10px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 999px;
  overflow: hidden;
}
.hbar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
.hbar-val {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-dim);
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.night-card {
  position: relative;
  padding: 24px;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(155deg, rgba(24, 14, 28, 0.92), rgba(10, 12, 22, 0.94));
  border: 1px solid rgba(255, 46, 99, 0.28);
}
.night-time {
  font-family: var(--font-mono);
  font-size: clamp(28px, 3.6vw, 40px);
  font-weight: 900;
  color: var(--crimson);
  letter-spacing: -0.02em;
  line-height: 1.05;
}
.night-date {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-dim);
  margin-bottom: 8px;
}
.night-quote {
  margin-top: 14px;
  padding: 14px 16px;
  border-left: 3px solid var(--crimson);
  background: rgba(255, 46, 99, 0.07);
  border-radius: 0 12px 12px 0;
  font-size: 14px;
  color: #fff;
  font-weight: 600;
}
.night-tag {
  display: inline-block;
  margin-top: 12px;
  font-size: 11px;
  font-family: var(--font-mono);
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: var(--text-dim);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
  align-items: center;
}
.filter-chip {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-dim);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.filter-chip.active {
  background: var(--acid);
  color: #06060A;
  border-color: var(--acid);
}
.search-input {
  margin-left: auto;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  font-size: 13px;
  outline: none;
  min-width: 210px;
}
.search-input:focus {
  border-color: var(--cyan);
}
.week-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  max-height: 620px;
  overflow-y: auto;
  padding-right: 6px;
}
@media (max-width: 780px) {
  .week-grid {
    grid-template-columns: 1fr;
  }
}
.week-item {
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-left: 4px solid var(--wc, var(--cyan));
  transition: background 0.2s;
}
.week-item:hover {
  background: rgba(255, 255, 255, 0.06);
}
.week-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.week-id {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
  color: #fff;
}
.week-tok {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
  color: var(--wc, var(--acid));
}
.week-desc {
  font-size: 13px;
  color: #D7DCE8;
  line-height: 1.55;
}
.week-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.mirror-light {
  background: linear-gradient(160deg, rgba(16, 40, 26, 0.72), rgba(10, 15, 22, 0.85));
  border: 1px solid rgba(180, 255, 57, 0.32);
}
.mirror-shadow {
  background: linear-gradient(160deg, rgba(44, 14, 28, 0.72), rgba(12, 12, 20, 0.88));
  border: 1px solid rgba(255, 46, 99, 0.34);
}
.soul-item {
  padding: 16px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.soul-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.soul-title {
  font-size: 15px;
  font-weight: 800;
  margin-bottom: 5px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fff;
}
.soul-text {
  font-size: 13.5px;
  color: #CBD2E3;
  line-height: 1.65;
}

.quote-card {
  padding: 22px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}
.quote-mark {
  font-family: Georgia, serif;
  font-size: 46px;
  line-height: 0.7;
  opacity: 0.25;
  margin-bottom: 8px;
}
.quote-body {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  line-height: 1.5;
  margin-bottom: 14px;
}
.quote-meta {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-dim);
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.poster-layout {
  display: grid;
  grid-template-columns: 1fr 390px;
  gap: 28px;
  align-items: start;
}
@media (max-width: 920px) {
  .poster-layout {
    grid-template-columns: 1fr;
  }
}
.poster-preview-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px;
  border-radius: 22px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid var(--border);
}
.poster-canvas {
  width: 100%;
  max-width: 340px;
  height: auto;
  border-radius: 14px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
}
.caption-box {
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border);
  font-size: 13px;
  color: #D8DEEC;
  line-height: 1.7;
  white-space: pre-wrap;
  margin-top: 12px;
}

.tooltip {
  position: fixed;
  pointer-events: none;
  z-index: 200;
  background: rgba(8, 10, 18, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 12px;
  color: #fff;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(12px);
  max-width: 280px;
  font-family: var(--font-mono);
}

.toast {
  position: fixed;
  bottom: 26px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: var(--acid);
  color: #050608;
  padding: 10px 20px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
  opacity: 0;
  pointer-events: none;
  z-index: 300;
  transition: all 0.25s;
  box-shadow: 0 10px 30px rgba(180, 255, 57, 0.35);
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

footer {
  position: relative;
  z-index: 2;
  margin-top: 72px;
  padding: 36px 24px 80px;
  text-align: center;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 12px;
  font-family: var(--font-mono);
}

.slop-float-back {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 120;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(10, 11, 18, 0.9);
  border: 1px solid rgba(180, 255, 57, 0.5);
  color: var(--acid);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  backdrop-filter: blur(14px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65);
}
.slop-float-back:hover {
  background: var(--acid);
  color: #050608;
}
</style>
