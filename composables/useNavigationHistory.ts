export interface RouteHistoryEntry {
  path: string;
  fullPath: string;
}

export function usePreviousRouteState() {
  return useState<RouteHistoryEntry | null>("nav-prev-route", () => null);
}

export function recordNavigation(from: RouteHistoryEntry) {
  const prev = usePreviousRouteState();
  prev.value = from;
}

export function useNavigationHistory() {
  const router = useRouter();
  const previousRoute = usePreviousRouteState();

  const hasHistory = computed(() => previousRoute.value !== null);

  function goBackOrTo(fallback = "/posts") {
    if (
      import.meta.client &&
      previousRoute.value !== null &&
      window.history.length > 1
    ) {
      router.back();
      return;
    }

    return navigateTo(fallback);
  }

  return {
    previousRoute,
    hasHistory,
    goBackOrTo,
  };
}
