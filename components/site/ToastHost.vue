<script setup lang="ts">
const { toasts, dismissToast } = useToast();
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed bottom-6 left-1/2 z-[120] flex -translate-x-1/2 flex-col items-center gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      <TransitionGroup name="toast">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="pointer-events-auto flex items-center gap-2.5 rounded-md border border-outline bg-surface/95 px-3.5 py-2 font-mono text-xs text-ink shadow-soft backdrop-blur-md"
          @click="dismissToast(item.id)"
        >
          <span
            class="h-1.5 w-1.5 shrink-0 rounded-full"
            :style="{
              backgroundColor:
                item.tone === 'accent' ? 'var(--zone-color)' : '#0c0c0c',
            }"
            aria-hidden="true"
          />
          <span>{{ item.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
