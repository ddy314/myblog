export interface RouteZone {
  id: string;
  code: string;
  label: string;
  color: string;
}

const ZONES: Record<string, Omit<RouteZone, "code"> & { codePrefix: string }> = {
  home: {
    id: "H",
    codePrefix: "H",
    label: "首页",
    color: "#a23b2a",
  },
  posts: {
    id: "P",
    codePrefix: "P",
    label: "文章",
    color: "#3f6474",
  },
  about: {
    id: "A",
    codePrefix: "A",
    label: "关于",
    color: "#6d5c4c",
  },
  codex: {
    id: "Y",
    codePrefix: "Y",
    label: "2026",
    color: "#475d52",
  },
};

export function normalizeRoutePath(path: string): string {
  if (!path || path === "/") return "/";
  const trimmed = path.replace(/\/+$/, "");
  return trimmed || "/";
}

export function formatStationCode(id: string, index: number) {
  return `${id}—${String(index).padStart(2, "0")}`;
}

export function useActivePostIndexState() {
  return useState<number | null>("route-zone-post-index", () => null);
}

export function setActivePostIndex(index: number | null) {
  const state = useActivePostIndexState();
  state.value = index;
}

export function useRouteZone(postIndex?: Ref<number> | number) {
  const route = useRoute();
  const sharedPostIndex = useActivePostIndexState();

  const zone = computed<RouteZone>(() => {
    const path = normalizeRoutePath(route.path);

    if (path === "/") {
      return { ...ZONES.home, code: formatStationCode("H", 1) };
    }

    if (path === "/about") {
      return { ...ZONES.about, code: formatStationCode("A", 1) };
    }

    if (path === "/codex-2026") {
      return { ...ZONES.codex, code: formatStationCode("Y", 26) };
    }

    if (path === "/posts") {
      return { ...ZONES.posts, code: formatStationCode("P", 0) };
    }

    if (path.startsWith("/posts/")) {
      const explicit =
        typeof postIndex === "number" ? postIndex : postIndex?.value;
      const idx = explicit ?? sharedPostIndex.value ?? 1;
      return {
        ...ZONES.posts,
        code: formatStationCode("P", Math.max(1, idx)),
      };
    }

    return { ...ZONES.home, code: formatStationCode("H", 1) };
  });

  return { zone };
}
