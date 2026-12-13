export default defineNuxtPlugin(() => {
  const router = useRouter();

  router.afterEach((to, from) => {
    if (from.matched.length > 0 && from.fullPath !== to.fullPath) {
      recordNavigation({
        path: normalizeRoutePath(from.path),
        fullPath: from.fullPath,
      });
    }

    if (!normalizeRoutePath(to.path).startsWith("/posts/")) {
      setActivePostIndex(null);
    }
  });
});
