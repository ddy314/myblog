<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  code?: string;
  language?: string;
  filename?: string;
}>();

const { showToast } = useToast();
const preRef = ref<HTMLPreElement | null>(null);
const copied = ref(false);

const displayLanguage = computed(() => {
  if (!props.language) {
    return "";
  }
  return props.language.replace(/[-_]/g, " ").trim();
});

const displayMeta = computed(
  () => props.filename || displayLanguage.value || "code",
);

const showRightLanguage = computed(
  () => Boolean(props.filename && displayLanguage.value),
);

async function copyCode() {
  if (!import.meta.client) return;
  const text = props.code || preRef.value?.textContent || "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    showToast("代码已复制到剪贴板", "accent");
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    showToast("复制失败，请手动选中复制");
  }
}
</script>

<template>
  <div class="prose-code-frame not-prose group">
    <div v-if="displayMeta || showRightLanguage" class="prose-code-frame__header">
      <div class="flex min-w-0 items-center gap-2.5">
        <span class="prose-code-frame__meta">
          {{ displayMeta }}
        </span>
        <span v-if="showRightLanguage" class="prose-code-frame__lang">
          {{ displayLanguage }}
        </span>
      </div>

      <button
        type="button"
        class="shrink-0 rounded border border-outline bg-surface px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-ink-subtle transition-colors hover:border-[color:var(--zone-color)] hover:text-ink"
        aria-label="复制代码"
        @click="copyCode"
      >
        {{ copied ? "已复制 ✓" : "复制" }}
      </button>
    </div>

    <pre ref="preRef" v-bind="$attrs" class="prose-code-frame__body"><slot>{{ code }}</slot></pre>
  </div>
</template>
