<script setup lang="ts">
const { current, isOpen, closeLightbox } = useImageLightbox();
const zoomed = ref(false);

watch(current, (next) => {
  zoomed.value = false;
  if (!import.meta.client) return;
  document.body.style.overflow = next ? "hidden" : "";
});

function handleKeydown(e: KeyboardEvent) {
  if (!isOpen.value) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeLightbox();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("keydown", handleKeydown);
    document.body.style.overflow = "";
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen && current"
        class="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-ink/80 p-4 backdrop-blur-sm sm:p-8"
        role="dialog"
        aria-modal="true"
        :aria-label="current.caption || current.alt || '图片预览'"
        @click.self="closeLightbox"
      >
        <div
          class="modal-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-outline bg-surface shadow-lg"
        >
          <div
            class="flex items-center justify-between gap-4 border-b border-outline bg-paper px-4 py-2.5"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="station-code">IMG</span>
              <span class="truncate font-mono text-xs text-ink-soft">
                {{ current.caption || current.alt || "图片预览" }}
              </span>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              <button
                type="button"
                class="rounded border border-outline bg-surface px-2 py-1 font-mono text-[0.7rem] text-ink-soft hover:border-ink hover:text-ink"
                @click="zoomed = !zoomed"
              >
                {{ zoomed ? "1× 适应" : "1.5× 放大" }}
              </button>
              <button
                type="button"
                class="flex h-7 w-7 items-center justify-center rounded border border-outline bg-surface font-mono text-sm text-ink-soft hover:border-accent hover:text-accent"
                aria-label="关闭预览"
                @click="closeLightbox"
              >
                ×
              </button>
            </div>
          </div>

          <div
            class="flex flex-1 items-center justify-center overflow-auto bg-paper/70 p-4 sm:p-6"
            @click.self="closeLightbox"
          >
            <img
              :src="current.src"
              :alt="current.alt || ''"
              class="max-h-[75vh] w-auto max-w-full rounded border border-outline object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              :class="zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'"
              @click="zoomed = !zoomed"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
