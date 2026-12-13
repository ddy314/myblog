<script setup lang="ts">
const attrs = useAttrs();
const { showToast } = useToast();

const headingId = computed(() =>
  typeof attrs.id === "string" ? attrs.id : "",
);

async function copySectionLink() {
  if (!import.meta.client || !headingId.value) return;
  const url = `${window.location.origin}${window.location.pathname}#${headingId.value}`;
  window.history.replaceState(null, "", `#${headingId.value}`);
  try {
    await navigator.clipboard.writeText(url);
    showToast("已复制小节链接", "accent");
  } catch {
    showToast("已定位至该小节");
  }
}
</script>

<template>
  <h3 v-bind="$attrs" class="prose-subsection-heading group">
    <slot mdc-unwrap="p" />
    <button
      v-if="headingId"
      type="button"
      class="ml-1 font-mono text-xs text-ink-subtle opacity-0 transition-opacity duration-150 hover:text-[color:var(--zone-color)] group-hover:opacity-100 focus:opacity-100"
      aria-label="复制当前小节链接"
      title="复制当前小节链接"
      @click="copySectionLink"
    >
      #
    </button>
  </h3>
</template>
