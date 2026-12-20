<script setup lang="ts">
import imageSizes from "~/.generated/image-sizes.json";

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  src?: string;
  alt?: string;
  title?: string;
}>();

const sizes: Record<string, { width: number; height: number }> = imageSizes;
const dimensions = computed(() => sizes[props.src ?? ""]);

const assetPath = useAssetPath();
const { openLightbox } = useImageLightbox();

const resolvedSrc = computed(() => assetPath(props.src));

function openPreview() {
  if (!resolvedSrc.value) return;
  openLightbox({
    src: resolvedSrc.value,
    alt: props.alt || "",
    caption: props.title || props.alt || "",
  });
}
</script>

<template>
  <span class="prose-media block">
    <img
      :width="dimensions?.width"
      :height="dimensions?.height"
      v-bind="$attrs"
      :src="resolvedSrc"
      :alt="props.alt || ''"
      class="prose-media__image cursor-zoom-in transition-[border-color,transform] duration-200 hover:border-outline-strong"
      loading="lazy"
      decoding="async"
      role="button"
      tabindex="0"
      title="点击放大预览"
      @click="openPreview"
      @keydown.enter.prevent="openPreview"
      @keydown.space.prevent="openPreview"
    />
    <span v-if="props.title || props.alt" class="prose-media__caption block">
      {{ props.title || props.alt }}
    </span>
  </span>
</template>
