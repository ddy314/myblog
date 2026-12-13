import { CODEX_2026_DATA, TOPIC_SHORT_NAMES, fmtTokens } from "~/data/codex2026";

export type PosterTheme = "paper" | "spotify" | "netease" | "gold";
export type PosterMode = "hardcore" | "clean";

interface ThemePalette {
  isLight: boolean;
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  accent2: string;
  accent3: string;
  card: string;
  kpiCard: string;
  border: string;
  textMain: string;
  textSub: string;
  textMuted: string;
  trackBg: string;
  tag: string;
}

const THEMES: Record<PosterTheme, ThemePalette> = {
  paper: {
    isLight: true,
    bg1: "#fafafa",
    bg2: "#fafafa",
    bg3: "#f5f5f4",
    accent: "#c53030",
    accent2: "#475d52",
    accent3: "#3f6474",
    card: "#ffffff",
    kpiCard: "#ffffff",
    border: "#e5e5e5",
    textMain: "#0c0c0c",
    textSub: "#3d3d3d",
    textMuted: "#8b8b8b",
    trackBg: "#f2f2f2",
    tag: "Y—26 · WAYFINDING RESEARCH REPORT",
  },
  spotify: {
    isLight: false,
    bg1: "#060908",
    bg2: "#0B1D13",
    bg3: "#05060A",
    accent: "#B4FF39",
    accent2: "#1DB954",
    accent3: "#22D3EE",
    card: "rgba(18, 28, 22, 0.85)",
    kpiCard: "rgba(255, 255, 255, 0.045)",
    border: "rgba(180, 255, 57, 0.34)",
    textMain: "#FFFFFF",
    textSub: "#E5E7EB",
    textMuted: "#9CA3B8",
    trackBg: "rgba(255, 255, 255, 0.08)",
    tag: "SPOTIFY × CODEX WRAPPED 2026",
  },
  netease: {
    isLight: false,
    bg1: "#0B060B",
    bg2: "#230A18",
    bg3: "#05060A",
    accent: "#FF2E63",
    accent2: "#FB7185",
    accent3: "#A855F7",
    card: "rgba(30, 14, 24, 0.86)",
    kpiCard: "rgba(255, 255, 255, 0.045)",
    border: "rgba(255, 46, 99, 0.38)",
    textMain: "#FFFFFF",
    textSub: "#E5E7EB",
    textMuted: "#9CA3B8",
    trackBg: "rgba(255, 255, 255, 0.08)",
    tag: "网易云深夜黑胶 × CODEX 2026",
  },
  gold: {
    isLight: false,
    bg1: "#07080D",
    bg2: "#17130A",
    bg3: "#05060A",
    accent: "#F59E0B",
    accent2: "#FDE047",
    accent3: "#A855F7",
    card: "rgba(24, 20, 14, 0.88)",
    kpiCard: "rgba(255, 255, 255, 0.045)",
    border: "rgba(245, 158, 11, 0.38)",
    textMain: "#FFFFFF",
    textSub: "#E5E7EB",
    textMuted: "#9CA3B8",
    trackBg: "rgba(255, 255, 255, 0.08)",
    tag: "OBSIDIAN RESEARCH WRAPPED 2026",
  },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawCodexPoster(
  canvas: HTMLCanvasElement,
  opts: { theme: PosterTheme; nick: string; mode: PosterMode },
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1080;
  const H = 1920;
  const th = THEMES[opts.theme] ?? THEMES.paper;
  const nick = (opts.nick || "XIA · 2026").trim();

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, th.bg1);
  bg.addColorStop(0.55, th.bg2);
  bg.addColorStop(1, th.bg3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (th.isLight) {
    // Subtle Wayfinding dot grid + top signal line + left zone stripe
    ctx.fillStyle = "#e0e0e0";
    for (let gx = 24; gx < W; gx += 32) {
      for (let gy = 24; gy < H; gy += 32) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }
    ctx.fillStyle = th.accent2;
    ctx.fillRect(0, 0, W, 6);
    ctx.fillRect(0, 0, 8, H);
  } else {
    // Ambient neon blobs
    const g1 = ctx.createRadialGradient(860, 280, 40, 860, 280, 520);
    g1.addColorStop(0, `${th.accent}38`);
    g1.addColorStop(1, "transparent");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(180, 1520, 40, 180, 1520, 540);
    g2.addColorStop(0, `${th.accent3}2E`);
    g2.addColorStop(1, "transparent");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);
  }

  // Top Header Pill (auto-measured width so zero overflow)
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  const tagText = th.isLight ? th.tag : `●  ${th.tag}`;
  const pillW = Math.min(640, Math.max(410, ctx.measureText(tagText).width + 54));
  roundRect(ctx, 72, 74, pillW, 50, th.isLight ? 10 : 25);
  ctx.fillStyle = th.isLight ? "#ffffff" : `${th.accent}22`;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (th.isLight) {
    ctx.fillStyle = th.accent2;
    ctx.fillRect(88, 88, 5, 22);
    ctx.fillStyle = th.accent2;
    ctx.fillText(tagText, 106, 107);
  } else {
    ctx.fillStyle = th.accent;
    ctx.fillText(tagText, 98, 107);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = th.textMuted;
  ctx.font = 'bold 25px "JetBrains Mono", monospace';
  ctx.fillText(nick, W - 72, 108, 300);
  ctx.textAlign = "left";

  // Hero Headline
  ctx.fillStyle = th.textMain;
  ctx.font = th.isLight
    ? '700 68px "Noto Serif SC", "PingFang SC", serif'
    : '900 72px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText("2026 · CodeX", 72, 228);

  ctx.fillStyle = th.accent;
  ctx.font = '900 94px "JetBrains Mono", monospace';
  ctx.fillText("117.89 亿", 72, 340);

  ctx.fillStyle = th.textSub;
  ctx.font = '600 30px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText("TOKENS 真实燃烧 · 83,969 次共振", 72, 398, 630);

  // Mini 24h Dial / Vinyl on top-right
  const vx = 876;
  const vy = 290;
  ctx.save();
  ctx.beginPath();
  ctx.arc(vx, vy, 128, 0, Math.PI * 2);
  ctx.fillStyle = th.isLight ? "#ffffff" : "#0A0B12";
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = th.isLight ? 2.5 : 3;
  ctx.stroke();

  for (let r = 52; r <= 116; r += 13) {
    ctx.beginPath();
    ctx.arc(vx, vy, r, 0, Math.PI * 2);
    ctx.strokeStyle = th.isLight
      ? "rgba(12, 12, 12, 0.07)"
      : "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const maxH = Math.max(...CODEX_2026_DATA.hourly.map((x) => x.tokens));
  CODEX_2026_DATA.hourly.forEach((h, i) => {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r0 = 56;
    const r1 = 58 + (h.tokens / maxH) * 58;
    ctx.beginPath();
    ctx.moveTo(vx + Math.cos(a) * r0, vy + Math.sin(a) * r0);
    ctx.lineTo(vx + Math.cos(a) * r1, vy + Math.sin(a) * r1);
    if (th.isLight) {
      ctx.strokeStyle = i === 22 ? th.accent : i >= 20 && i <= 23 ? "#0c0c0c" : th.accent2;
    } else {
      ctx.strokeStyle = i >= 20 && i <= 23 ? th.accent : th.accent3;
    }
    ctx.lineWidth = 4.8;
    ctx.lineCap = "round";
    ctx.stroke();
  });

  ctx.beginPath();
  ctx.arc(vx, vy, 42, 0, Math.PI * 2);
  ctx.fillStyle = th.isLight ? th.accent2 : th.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(vx, vy, 36, 0, Math.PI * 2);
  ctx.fillStyle = th.isLight ? "#fafafa" : "#090A10";
  ctx.fill();

  ctx.fillStyle = th.textMain;
  ctx.font = 'bold 19px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText("22:00", vx, vy + 2);
  ctx.fillStyle = th.isLight ? th.accent : th.accent;
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText("PEAK", vx, vy + 20);
  ctx.textAlign = "left";
  ctx.restore();

  // Archetype Banner
  roundRect(ctx, 72, 448, W - 144, 128, th.isLight ? 14 : 26);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.isLight ? th.accent2 : th.accent;
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText("ANNUAL PERSONA · 年度灵魂称号", 108, 494);

  ctx.fillStyle = th.textMain;
  ctx.font = th.isLight
    ? '700 42px "Noto Serif SC", "PingFang SC", serif'
    : '900 44px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText("深夜反证猎手 · 算力指挥官", 108, 550);

  // 4 KPI Grid
  const kpis = [
    ["237 天", "全年并肩活跃 · 最长47天连胜"],
    ["88,868 次", "终端与工具自动执行"],
    ["12.8× 跃迁", "单句算力杠杆 (0.57M→7.29M)"],
    ["97.1% / 45%", "缓存命中率 / 深度推理占比"],
  ];
  kpis.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 72 + col * 482;
    const y = 608 + row * 158;
    roundRect(ctx, x, y, 454, 136, th.isLight ? 14 : 22);
    ctx.fillStyle = th.kpiCard;
    ctx.fill();
    ctx.strokeStyle = th.isLight ? th.border : "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle =
      idx % 2 === 0
        ? th.isLight
          ? th.textMain
          : th.accent
        : th.isLight
          ? th.accent2
          : th.accent3;
    ctx.font = '900 46px "JetBrains Mono", monospace';
    ctx.fillText(k[0], x + 28, y + 66);
    ctx.fillStyle = th.textSub;
    ctx.font = '600 23px "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(k[1], x + 28, y + 110);
  });

  // Top 5 Domains Bars
  roundRect(ctx, 72, 948, W - 144, 386, th.isLight ? 14 : 26);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.isLight ? th.border : "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.textMuted;
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText("TOP 5 BATTLEFIELDS · 2026 核心算力版图", 108, 998);

  const paperBarColors = ["#0c0c0c", "#475d52", "#3f6474", "#6d5c4c", "#8b8b8b"];
  const top5 = CODEX_2026_DATA.topics.slice(0, 5);
  top5.forEach((tp, i) => {
    const y = 1044 + i * 56;
    const barCol = th.isLight ? paperBarColors[i % paperBarColors.length] : tp.color;
    ctx.fillStyle = th.textMain;
    ctx.font = '700 24px "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(TOPIC_SHORT_NAMES[tp.id] || tp.name, 108, y, 520);
    ctx.fillStyle = barCol;
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.fillText(`${fmtTokens(tp.tokens)} (${Number(tp.pct).toFixed(1)}%)`, W - 108, y);
    ctx.textAlign = "left";
    roundRect(ctx, 108, y + 12, W - 216, 14, 7);
    ctx.fillStyle = th.trackBg;
    ctx.fill();
    roundRect(ctx, 108, y + 12, Math.max(24, (W - 216) * (tp.pct / 40)), 14, 7);
    ctx.fillStyle = barCol;
    ctx.fill();
  });

  // Extreme Moments + Quote Box
  roundRect(ctx, 72, 1366, W - 144, 386, th.isLight ? 14 : 26);
  ctx.fillStyle = th.isLight ? th.card : "rgba(255,255,255,0.04)";
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.isLight ? th.accent : th.accent;
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText("EPIC HIGHLIGHTS · 2026 传奇刻度（北京时间）", 108, 1418);

  const lines =
    opts.mode === "hardcore"
      ? [
          ["⚡ 最长作战日", "07.18 连战 13.97h · 抓包作弊后 CodeX 通宵烧 1.41 亿"],
          ["🔥 单日算力王", "11.18 单日 600.6M · 全天强攻椭圆 Chabauty 证明"],
          ["🌌 最晚连续夜", "08.31 03:10:52 CST · 04–06点 AI 无人代跑 1.00 亿"],
          ["🎨 最离谱审美", "06.19 03:04:32 CST · 最后一句「注意全局的圆角统一」"],
          ["🏆 硬核大满贯", "20 个 Rust PR Merged · NeuroChess V4 击败 SF8000"],
        ]
      : [
          ["⚡ 最长作战日", "07.18 协同 13.97h · 11.18 单日巅峰 6.01 亿 Tokens"],
          ["🕒 黄金算力段", "21–24点吞掉 29.6% · 22:00 单小时王座 13.1 亿"],
          ["🌌 最晚深夜刻", "08.31 凌晨 03:10 CST · 47 天连续打卡不断档"],
          ["🤖 多代理军团", "召唤 20+ 数字科学家 · 子代理算力占比飙至 32.1%"],
          ["🏆 硬核大满贯", "前沿数论形式化 + 神经象棋引擎 + 20 Merged PR"],
        ];

  lines.forEach((ln, i) => {
    const y = 1474 + i * 54;
    ctx.fillStyle = th.isLight ? th.accent2 : th.accent;
    ctx.font = '800 23px "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(ln[0], 108, y, 185);
    ctx.fillStyle = th.textSub;
    ctx.font = '600 22px "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(ln[1], 304, y, 668);
  });

  // Footer Bar
  ctx.fillStyle = th.textMuted;
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.fillText(
    "853 ROLLOUT LOGS · 2,817 PROMPTS · 1.12M CHARS ≈ 1.5×《红楼梦》",
    72,
    1824,
    W - 144,
  );
  ctx.fillStyle = th.isLight ? th.accent2 : th.accent;
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText(
    "2026 CODEX WRAPPED · BEIJING TIME (UTC+8)",
    72,
    1864,
    W - 144,
  );
}
