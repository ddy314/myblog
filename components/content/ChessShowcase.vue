<script setup lang="ts">
import { computed, ref } from "vue";

export interface ShowcaseMove {
  san: string;
  uci: string;
  annotation?: string;
  brilliant?: boolean;
  note?: string;
}

export interface ShowcaseCandidate {
  san: string;
  badge?: string;
  prior?: number;
  q?: number;
  sfEval?: string;
  highlight?: "best" | "trap" | "neutral";
  note?: string;
}

const props = withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    badge?: string;
    summary?: string;
    fen: string;
    orientation?: "white" | "black";
    initialStep?: number;
    moves: ShowcaseMove[];
    candidates?: ShowcaseCandidate[];
    sourceLabel?: string;
    sourceUrl?: string;
  }>(),
  {
    eyebrow: "",
    badge: "",
    summary: "",
    orientation: "white",
    initialStep: 0,
    candidates: () => [],
    sourceLabel: "",
    sourceUrl: "",
  },
);

interface BoardState {
  grid: string[][];
  from?: [number, number];
  to?: [number, number];
}

function parseFen(fen: string): string[][] {
  const boardPart = fen.trim().split(/\s+/)[0] || "";
  const ranks = boardPart.split("/");
  return ranks.map((rank) => {
    const row: string[] = [];
    for (const ch of rank) {
      if (ch >= "1" && ch <= "8") {
        const count = Number(ch);
        for (let i = 0; i < count; i++) row.push("");
      } else {
        row.push(ch);
      }
    }
    while (row.length < 8) row.push("");
    return row.slice(0, 8);
  });
}

function squareToRC(sq: string): [number, number] {
  const file = sq.charCodeAt(0) - 97;
  const rank = 8 - Number(sq[1]);
  return [rank, file];
}

function cloneGrid(grid: string[][]): string[][] {
  return grid.map((r) => [...r]);
}

function applyUci(grid: string[][], uci: string): BoardState {
  const next = cloneGrid(grid);
  const clean = uci.trim().toLowerCase();
  if (clean.length < 4) return { grid: next };

  const [fr, fc] = squareToRC(clean.slice(0, 2));
  const [tr, tc] = squareToRC(clean.slice(2, 4));
  const promo = clean.length >= 5 ? clean[4] : "";
  const piece = next[fr]?.[fc] ?? "";
  if (!piece) return { grid: next };

  const isWhite = piece === piece.toUpperCase();

  // En passant capture detection
  if ((piece === "P" || piece === "p") && fc !== tc && next[tr][tc] === "") {
    next[fr][tc] = "";
  }

  // Castling rook relocation
  if (piece === "K" && fr === 7 && fc === 4) {
    if (tc === 6) {
      next[7][5] = "R";
      next[7][7] = "";
    } else if (tc === 2) {
      next[7][3] = "R";
      next[7][0] = "";
    }
  } else if (piece === "k" && fr === 0 && fc === 4) {
    if (tc === 6) {
      next[0][5] = "r";
      next[0][7] = "";
    } else if (tc === 2) {
      next[0][3] = "r";
      next[0][0] = "";
    }
  }

  next[fr][fc] = "";
  next[tr][tc] = promo ? (isWhite ? promo.toUpperCase() : promo) : piece;
  return { grid: next, from: [fr, fc], to: [tr, tc] };
}

const states = computed<BoardState[]>(() => {
  const startGrid = parseFen(props.fen);
  const list: BoardState[] = [{ grid: startGrid }];
  let cur = startGrid;
  for (const mv of props.moves) {
    const applied = applyUci(cur, mv.uci);
    list.push(applied);
    cur = applied.grid;
  }
  return list;
});

const step = ref(
  Math.min(Math.max(props.initialStep, 0), props.moves.length),
);
const currentState = computed(() => states.value[step.value] ?? states.value[0]);
const currentMove = computed(() =>
  step.value > 0 ? props.moves[step.value - 1] : null,
);

const isFlipped = computed(() => props.orientation === "black");
const displayRanks = computed(() =>
  isFlipped.value ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7],
);
const displayFiles = computed(() =>
  isFlipped.value ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7],
);

function rcToDisplay(r: number, c: number): [number, number] {
  return isFlipped.value ? [7 - r, 7 - c] : [r, c];
}

function isLastSquare(r: number, c: number): boolean {
  const st = currentState.value;
  return (
    (st.from !== undefined && st.from[0] === r && st.from[1] === c) ||
    (st.to !== undefined && st.to[0] === r && st.to[1] === c)
  );
}

// Crisp move arrow geometry (from -> to center on 8x8 400x400 SVG grid)
const SQ = 50;
const arrowGeom = computed(() => {
  const st = currentState.value;
  if (!st.from || !st.to) return null;
  const [r1, c1] = rcToDisplay(st.from[0], st.from[1]);
  const [r2, c2] = rcToDisplay(st.to[0], st.to[1]);
  const x1 = c1 * SQ + SQ / 2;
  const y1 = r1 * SQ + SQ / 2;
  const x2 = c2 * SQ + SQ / 2;
  const y2 = r2 * SQ + SQ / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const padStart = 8;
  const padEnd = 19;
  return {
    x1: x1 + (dx / dist) * padStart,
    y1: y1 + (dy / dist) * padStart,
    x2: x2 - (dx / dist) * padEnd,
    y2: y2 - (dy / dist) * padEnd,
    brilliant: Boolean(currentMove.value?.brilliant),
    badgeX: c2 * SQ + SQ - 10,
    badgeY: r2 * SQ + 10,
  };
});

// Clean Staunton vector pieces (cburnett geometry normalized to 45x45 viewBox)
const PIECE_SVGS: Record<string, string> = {
  K: `<g fill="none" fill-rule="evenodd" stroke="#1e1b18" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path fill="#fffdf8" stroke-linecap="butt" stroke-linejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#fffdf8" d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>`,
  Q: `<g fill="#fffdf8" fill-rule="evenodd" stroke="#1e1b18" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z"/><path stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"/></g>`,
  R: `<g fill="#fffdf8" fill-rule="evenodd" stroke="#1e1b18" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path stroke-linecap="butt" d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path stroke-linecap="butt" stroke-linejoin="miter" d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path fill="none" stroke-linejoin="miter" d="M11 14h23"/></g>`,
  B: `<g fill="none" fill-rule="evenodd" stroke="#1e1b18" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><g fill="#fffdf8" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path stroke-linejoin="miter" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g>`,
  N: `<g fill="none" fill-rule="evenodd" stroke="#1e1b18" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path fill="#fffdf8" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#fffdf8" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r=".7" fill="#1e1b18"/><path fill="#1e1b18" d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z"/></g>`,
  P: `<path fill="#fffdf8" stroke="#1e1b18" stroke-linecap="round" stroke-width="1.6" d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>`,
  k: `<g fill="none" fill-rule="evenodd" stroke="#181614" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path fill="#26221f" stroke-linecap="butt" stroke-linejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#26221f" d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path stroke="#f7f2e8" stroke-width="1.2" d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>`,
  q: `<g fill="#26221f" fill-rule="evenodd" stroke="#181614" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z"/><path stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" stroke="#f7f2e8" stroke-width="1.15" d="M11 29a35 35 1 0 1 23 0M11.5 33.5c6-1 15-1 22 0"/></g>`,
  r: `<g fill="#26221f" fill-rule="evenodd" stroke="#181614" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path stroke-linecap="butt" d="M9 39h27v-3H9v3zm3.5-7l1.5-2.5h17l1.5 2.5h-20zm-.5 4v-4h21v4H12z"/><path stroke-linecap="butt" stroke-linejoin="miter" d="M14 29.5v-13h17v13H14z"/><path stroke-linecap="butt" d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path fill="none" stroke="#f7f2e8" stroke-linejoin="miter" stroke-width="1.15" d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23"/></g>`,
  b: `<g fill="none" fill-rule="evenodd" stroke="#181614" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><g fill="#26221f" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path stroke="#f7f2e8" stroke-linejoin="miter" stroke-width="1.2" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g>`,
  n: `<g fill="none" fill-rule="evenodd" stroke="#181614" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path fill="#26221f" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#26221f" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r=".7" fill="#f7f2e8" stroke="#f7f2e8"/><path fill="#f7f2e8" stroke="#f7f2e8" stroke-width=".6" d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z"/><path fill="#f7f2e8" stroke="none" d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z"/></g>`,
  p: `<path fill="#26221f" stroke="#181614" stroke-linecap="round" stroke-width="1.6" d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>`,
};

function candidateTone(highlight?: ShowcaseCandidate["highlight"]) {
  if (highlight === "best") {
    return {
      border: "#a23b2a",
      bg: "#fafafa",
      badgeBg: "#f4ebea",
      badgeColor: "#a23b2a",
      barColor: "#a23b2a",
    };
  }
  if (highlight === "trap") {
    return {
      border: "#e5e5e5",
      bg: "#fafafa",
      badgeBg: "#f2f2f2",
      badgeColor: "#555555",
      barColor: "#b5a088",
    };
  }
  return {
    border: "#e5e5e5",
    bg: "#ffffff",
    badgeBg: "#f2f2f2",
    badgeColor: "#555555",
    barColor: "#a7a7a7",
  };
}

function fileChar(c: number): string {
  return String.fromCharCode(97 + c);
}

function rankChar(r: number): string {
  return String(8 - r);
}

const arrowMarkerId = computed(
  () =>
    `chess-arrow-${props.moves[0]?.uci ?? "mv"}-${props.title.length}`.replace(
      /[^a-zA-Z0-9-]/g,
      "",
    ),
);
</script>

<template>
  <figure class="viz-card not-prose">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="viz-title">{{ title }}</h3>
      <span
        v-if="badge"
        class="inline-flex items-center rounded-full border border-[#e5e5e5] bg-[#f2f2f2] px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-[#555555]"
      >
        {{ badge }}
      </span>
    </div>

    <div
      class="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,19.5rem)_minmax(0,1fr)] md:items-start"
    >
      <!-- Left: Chessboard + playback controls -->
      <div class="viz-fade-item" style="--stagger-delay: 80ms">
        <div
          class="overflow-hidden rounded-lg border border-[#c0c0c0] shadow-[0_2px_10px_rgba(24,24,23,0.06)]"
        >
          <svg
            :viewBox="`0 0 ${SQ * 8} ${SQ * 8}`"
            class="block h-auto w-full select-none"
            role="img"
            :aria-label="`${title} 棋盘展示`"
          >
            <defs>
              <marker
                :id="`${arrowMarkerId}-br`"
                markerWidth="5.5"
                markerHeight="5.5"
                refX="3.5"
                refY="2.75"
                orient="auto"
              >
                <path d="M0,0.4 L4.5,2.75 L0,5.1 Z" fill="#a23b2a" />
              </marker>
              <marker
                :id="`${arrowMarkerId}-std`"
                markerWidth="5.5"
                markerHeight="5.5"
                refX="3.5"
                refY="2.75"
                orient="auto"
              >
                <path d="M0,0.4 L4.5,2.75 L0,5.1 Z" fill="#3f6474" />
              </marker>
            </defs>

            <!-- 64 squares -->
            <template v-for="(r, ri) in displayRanks" :key="`r-${r}`">
              <template v-for="(c, ci) in displayFiles" :key="`sq-${r}-${c}`">
                <rect
                  :x="ci * SQ"
                  :y="ri * SQ"
                  :width="SQ"
                  :height="SQ"
                  :fill="(r + c) % 2 === 0 ? '#ededed' : '#aab9be'"
                />
                <rect
                  v-if="isLastSquare(r, c)"
                  :x="ci * SQ"
                  :y="ri * SQ"
                  :width="SQ"
                  :height="SQ"
                  :fill="currentMove?.brilliant ? '#a23b2a' : '#3f6474'"
                  :opacity="(r + c) % 2 === 0 ? 0.28 : 0.34"
                />
                <!-- Coordinates -->
                <text
                  v-if="ci === 0"
                  :x="ci * SQ + 3.5"
                  :y="ri * SQ + 11.5"
                  font-size="8.5"
                  font-weight="600"
                  :fill="(r + c) % 2 === 0 ? '#566d75' : '#ededed'"
                  font-family="JetBrains Mono, ui-monospace, monospace"
                >
                  {{ rankChar(r) }}
                </text>
                <text
                  v-if="ri === 7"
                  :x="ci * SQ + SQ - 3.5"
                  :y="ri * SQ + SQ - 3.5"
                  text-anchor="end"
                  font-size="8.5"
                  font-weight="600"
                  :fill="(r + c) % 2 === 0 ? '#566d75' : '#ededed'"
                  font-family="JetBrains Mono, ui-monospace, monospace"
                >
                  {{ fileChar(c) }}
                </text>
              </template>
            </template>

            <!-- Pieces -->
            <template v-for="(r, ri) in displayRanks" :key="`pr-${r}`">
              <template v-for="(c, ci) in displayFiles" :key="`pc-${r}-${c}`">
                <g
                  v-if="currentState.grid[r]?.[c] && PIECE_SVGS[currentState.grid[r][c]]"
                  :transform="`translate(${ci * SQ + 2.5}, ${ri * SQ + 2.5}) scale(1)`"
                  v-html="PIECE_SVGS[currentState.grid[r][c]]"
                />
              </template>
            </template>

            <!-- Move arrow -->
            <g v-if="arrowGeom">
              <line
                :x1="arrowGeom.x1"
                :y1="arrowGeom.y1"
                :x2="arrowGeom.x2"
                :y2="arrowGeom.y2"
                :stroke="arrowGeom.brilliant ? '#a23b2a' : '#3f6474'"
                stroke-width="4.2"
                stroke-linecap="round"
                opacity="0.78"
                :marker-end="`url(#${arrowMarkerId}-${arrowGeom.brilliant ? 'br' : 'std'})`"
              />
              <!-- Brilliant badge !! -->
              <g v-if="arrowGeom.brilliant">
                <circle
                  :cx="arrowGeom.badgeX"
                  :cy="arrowGeom.badgeY"
                  r="10.5"
                  fill="#a23b2a"
                  stroke="#fafafa"
                  stroke-width="1.8"
                />
                <text
                  :x="arrowGeom.badgeX"
                  :y="arrowGeom.badgeY + 3.6"
                  text-anchor="middle"
                  font-size="10.5"
                  font-weight="700"
                  fill="#fafafa"
                  font-family="JetBrains Mono, ui-monospace, monospace"
                >
                  !!
                </text>
              </g>
            </g>
          </svg>
        </div>

        <div class="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-2">
          <button
            type="button"
            class="replay-arrow"
            aria-label="上一步"
            :disabled="step === 0"
            @click="step--"
          >
            ←
          </button>
          <div class="flex items-baseline justify-center gap-2" aria-live="polite" aria-atomic="true">
            <span class="font-mono text-sm font-semibold text-ink">
              {{ currentMove ? currentMove.san + (currentMove.annotation ?? "") : "起始局面" }}
            </span>
            <span class="font-mono text-xs tabular-nums text-ink-soft">{{ step }} / {{ moves.length }}</span>
          </div>
          <button
            type="button"
            class="replay-arrow"
            aria-label="下一步"
            :disabled="step >= moves.length"
            @click="step++"
          >
            →
          </button>
        </div>
        <p class="mt-2 min-h-[3.4em] text-sm leading-[1.7] text-ink-soft" aria-live="polite">
          {{ currentMove?.note || summary }}
        </p>
      </div>

      <div v-if="candidates.length" class="min-w-0 space-y-2.5">
        <p class="text-xs font-medium text-ink-soft">
          起始局面 · 模型先验与 Stockfish 18 复核
        </p>
        <div
          v-for="(cand, cIdx) in candidates"
          :key="`${cand.san}-${cIdx}`"
          class="viz-fade-item rounded-lg border px-3.5 py-2.5"
          :style="{
            borderColor: candidateTone(cand.highlight).border,
            background: candidateTone(cand.highlight).bg,
            '--stagger-delay': `${200 + cIdx * 75}ms`,
          }"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-mono text-[0.875rem] font-semibold text-[#0c0c0c]">
                {{ cand.san }}
              </span>
              <span
                v-if="cand.badge"
                class="rounded-full px-2 py-0.5 font-mono text-[0.625rem] font-semibold"
                :style="{
                  background: candidateTone(cand.highlight).badgeBg,
                  color: candidateTone(cand.highlight).badgeColor,
                }"
              >
                {{ cand.badge }}
              </span>
            </div>
            <div class="flex items-center gap-3 font-mono text-[0.6875rem] tabular-nums text-[#555555]">
              <span v-if="typeof cand.q === 'number'">
                Q {{ cand.q >= 0 ? "+" : "" }}{{ cand.q.toFixed(3) }}
              </span>
              <span
                v-if="cand.sfEval"
                class="font-semibold"
                :style="{ color: candidateTone(cand.highlight).badgeColor }"
              >
                SF {{ cand.sfEval }}
              </span>
            </div>
          </div>

          <div
            v-if="typeof cand.prior === 'number'"
            class="mt-2 flex items-center gap-2"
          >
            <span class="w-10 shrink-0 font-mono text-[0.625rem] text-[#727272]">
              先验
            </span>
            <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e5e5e5]">
              <div
                class="h-full rounded-full viz-bar-h"
                :style="{
                  width: `${Math.min(Math.max(cand.prior * 100, 1.5), 100).toFixed(1)}%`,
                  background: candidateTone(cand.highlight).barColor,
                  '--stagger-delay': `${280 + cIdx * 80}ms`,
                }"
              />
            </div>
            <span class="w-11 shrink-0 text-right font-mono text-[0.6875rem] tabular-nums text-[#555555]">
              {{ (cand.prior * 100).toFixed(1) }}%
            </span>
          </div>

          <p v-if="cand.note" class="mt-1.5 text-[0.75rem] leading-[1.55] text-[#666666]">
            {{ cand.note }}
          </p>
        </div>
      </div>
    </div>

    <figcaption v-if="sourceLabel" class="viz-caption flex flex-wrap items-center justify-between gap-2 border-t-0 pt-0">
      <span>{{ sourceLabel }}</span>
      <a
        v-if="sourceUrl"
        :href="sourceUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-[0.6875rem] text-[#a23b2a] underline decoration-[#d5b3ad] underline-offset-2 hover:decoration-[#a23b2a]"
      >
        查看原始棋谱 ↗
      </a>
    </figcaption>
  </figure>
</template>

<style scoped>
.replay-arrow {
  @apply grid h-11 w-11 place-items-center rounded-md border border-outline bg-white text-lg leading-none text-ink transition-colors;
}
.replay-arrow:enabled:hover {
  border-color: var(--zone-color);
  color: var(--zone-color);
}
.replay-arrow:disabled {
  opacity: 0.35;
}
</style>
