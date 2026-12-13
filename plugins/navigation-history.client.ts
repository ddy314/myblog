export default defineNuxtPlugin(() => {
  const router = useRouter();
  const previousRoute = usePreviousRouteState();
  const activePostIndex = useActivePostIndexState();

  router.afterEach((to, from) => {
    if (from.matched.length > 0 && from.fullPath !== to.fullPath) {
      previousRoute.value = {
        path: normalizeRoutePath(from.path),
        fullPath: from.fullPath,
      };
    }

    if (!normalizeRoutePath(to.path).startsWith("/posts/")) {
      activePostIndex.value = null;
    }
  });
});
