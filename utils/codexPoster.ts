import { CODEX_2026_DATA, TOPIC_SHORT_NAMES, fmtTokens } from "~/data/codex2026";

export type PosterTheme = "paper" | "ink";
export type PosterMode = "hardcore" | "clean";

interface ThemePalette {
  isDark: boolean;
  bg1: string;
  bg2: string;
  dotColor: string;
  accent: string;
  zone: string;
  accent3: string;
  card: string;
  border: string;
  textMain: string;
  textSub: string;
  textMuted: string;
  trackBg: string;
  barPalette: string[];
  tag: string;
}

const THEMES: Record<PosterTheme, ThemePalette> = {
  paper: {
    isDark: false,
    bg1: "#fafafa",
    bg2: "#f5f4f1",
    dotColor: "#dcd8d2",
    accent: "#c53030",
    zone: "#475d52",
    accent3: "#3f6474",
    card: "#ffffff",
    border: "#e5e5e5",
    textMain: "#0c0c0c",
    textSub: "#3d3d3d",
    textMuted: "#8b8b8b",
    trackBg: "#f2f2f2",
    barPalette: ["#0c0c0c", "#475d52", "#3f6474", "#6d5c4c", "#8b8b8b"],
    tag: "Y—26 · WAYFINDING ANNUAL REPORT",
  },
  ink: {
    isDark: true,
    bg1: "#141413",
    bg2: "#181816",
    dotColor: "#262523",
    accent: "#d9534f",
    zone: "#8fa89b",
    accent3: "#7c99a6",
    card: "#1b1b19",
    border: "#2c2b28",
    textMain: "#f4f1ea",
    textSub: "#c8c3b8",
    textMuted: "#8a857b",
    trackBg: "#262523",
    barPalette: ["#f4f1ea", "#8fa89b", "#7c99a6", "#a89886", "#78736a"],
    tag: "Y—26 · MIDNIGHT STUDY EDITION",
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

  // Warm paper / charcoal ground
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, th.bg1);
  bg.addColorStop(1, th.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Restrained architectural dot grid
  ctx.fillStyle = th.dotColor;
  for (let gx = 24; gx < W; gx += 32) {
    for (let gy = 24; gy < H; gy += 32) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  // Wayfinding signal line (top) & zone stripe (left edge)
  ctx.fillStyle = th.zone;
  ctx.fillRect(0, 0, W, 6);
  ctx.fillRect(0, 0, 8, H);

  // Station badge Y—26
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  const pillW = Math.min(620, Math.max(410, ctx.measureText(th.tag).width + 64));
  roundRect(ctx, 72, 74, pillW, 50, 8);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.zone;
  ctx.fillRect(92, 87, 5, 24);
  ctx.fillText(th.tag, 110, 107);

  ctx.textAlign = "right";
  ctx.fillStyle = th.textMuted;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText(nick, W - 72, 107, 300);
  ctx.textAlign = "left";

  // Hero Serif Heading
  ctx.fillStyle = th.textMain;
  ctx.font = '700 66px "Noto Serif SC", "PingFang SC", serif';
  ctx.fillText("2026 · CodeX", 72, 228);

  ctx.fillStyle = th.accent;
  ctx.font = '700 92px "JetBrains Mono", monospace';
  ctx.fillText("117.89 亿", 72, 340);

  ctx.fillStyle = th.textSub;
  ctx.font = '500 28px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillText("TOKENS 真实消耗 · 83,969 次 API 对话", 72, 398, 620);

  // Restrained 24h Radial Rhythm Dial (editorial monochrome + vermilion peak)
  const vx = 876;
  const vy = 290;
  ctx.save();
  ctx.beginPath();
  ctx.arc(vx, vy, 128, 0, Math.PI * 2);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let r = 54; r <= 116; r += 15) {
    ctx.beginPath();
    ctx.arc(vx, vy, r, 0, Math.PI * 2);
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1;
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
    ctx.strokeStyle = i === 22 ? th.accent : i >= 20 && i <= 23 ? th.textMain : th.zone;
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.stroke();
  });

  ctx.beginPath();
  ctx.arc(vx, vy, 40, 0, Math.PI * 2);
  ctx.fillStyle = th.bg1;
  ctx.fill();
  ctx.strokeStyle = th.zone;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.textMain;
  ctx.font = 'bold 19px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText("22:00", vx, vy + 2);
  ctx.fillStyle = th.accent;
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText("PEAK", vx, vy + 20);
  ctx.textAlign = "left";
  ctx.restore();

  // Persona Card
  roundRect(ctx, 72, 448, W - 144, 128, 12);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.zone;
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText("ANNUAL PERSONA · 年度画像", 108, 494);

  ctx.fillStyle = th.textMain;
  ctx.font = '600 42px "Noto Serif SC", "PingFang SC", serif';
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
    roundRect(ctx, x, y, 454, 136, 12);
    ctx.fillStyle = th.card;
    ctx.fill();
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = idx === 2 ? th.accent : idx % 2 === 0 ? th.textMain : th.zone;
    ctx.font = '700 44px "JetBrains Mono", monospace';
    ctx.fillText(k[0], x + 28, y + 66);
    ctx.fillStyle = th.textSub;
    ctx.font = '500 23px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(k[1], x + 28, y + 110);
  });

  // Top 5 Domains Bars
  roundRect(ctx, 72, 948, W - 144, 386, 12);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.textMuted;
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText("TOP 5 BATTLEFIELDS · 核心算力版图", 108, 998);

  const top5 = CODEX_2026_DATA.topics.slice(0, 5);
  top5.forEach((tp, i) => {
    const y = 1044 + i * 56;
    const barCol = th.barPalette[i % th.barPalette.length];
    ctx.fillStyle = th.textMain;
    ctx.font = '600 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(TOPIC_SHORT_NAMES[tp.id] || tp.name, 108, y, 520);
    ctx.fillStyle = barCol;
    ctx.font = 'bold 23px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.fillText(`${fmtTokens(tp.tokens)} (${Number(tp.pct).toFixed(1)}%)`, W - 108, y);
    ctx.textAlign = "left";
    roundRect(ctx, 108, y + 12, W - 216, 12, 6);
    ctx.fillStyle = th.trackBg;
    ctx.fill();
    roundRect(ctx, 108, y + 12, Math.max(24, (W - 216) * (tp.pct / 40)), 12, 6);
    ctx.fillStyle = barCol;
    ctx.fill();
  });

  // Extreme Moments + Quote Box
  roundRect(ctx, 72, 1366, W - 144, 386, 12);
  ctx.fillStyle = th.card;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.accent;
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText("EPIC HIGHLIGHTS · 2026 关键刻度（北京时间）", 108, 1418);

  const lines =
    opts.mode === "hardcore"
      ? [
          ["最长作战日", "07.18 连战 13.97h · 抓包作弊后 CodeX 通宵烧 1.41 亿"],
          ["单日算力王", "11.18 单日 600.6M · 全天强攻椭圆 Chabauty 证明"],
          ["最晚连续夜", "08.31 03:10:52 CST · 04–06点 AI 无人代跑 1.00 亿"],
          ["最执念审美", "06.19 03:04:32 CST · 最后一句「注意全局的圆角统一」"],
          ["硬核大满贯", "20 个 Rust PR Merged · NeuroChess V4 击败 SF8000"],
        ]
      : [
          ["最长作战日", "07.18 协同 13.97h · 11.18 单日巅峰 6.01 亿 Tokens"],
          ["黄金算力段", "21–24点吞掉 29.6% · 22:00 单小时王座 13.1 亿"],
          ["最晚深夜刻", "08.31 凌晨 03:10 CST · 47 天连续打卡不断档"],
          ["多代理军团", "召唤 20+ 数字科学家 · 子代理算力占比飙至 32.1%"],
          ["硬核大满贯", "前沿数论形式化 + 神经象棋引擎 + 20 Merged PR"],
        ];

  lines.forEach((ln, i) => {
    const y = 1474 + i * 54;
    ctx.fillStyle = th.zone;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(ln[0], 108, y, 165);
    ctx.fillStyle = th.textSub;
    ctx.font = '500 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText(ln[1], 292, y, 680);
  });

  // Terminal Footer
  ctx.fillStyle = th.textMuted;
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText(
    "853 ROLLOUT LOGS · 2,817 PROMPTS · 1.12M CHARS ≈ 1.5×《红楼梦》",
    72,
    1824,
    W - 144,
  );
  ctx.fillStyle = th.zone;
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText(
    "Y—26 TERMINAL · Natsu's Blog · BEIJING TIME (UTC+8)",
    72,
    1864,
    W - 144,
  );
}
