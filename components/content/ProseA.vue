<script setup lang="ts">
const props = defineProps<{
  href?: string;
  target?: string;
  rel?: string;
}>();

const isExternal = computed(() =>
  Boolean(props.href && /^(https?:)?\/\//.test(props.href)),
);

const assetPath = useAssetPath();
const isAttachment = computed(() =>
  /^\/posts\/[^/]+\/files\/.+\.(pdf|pgn)(?:[?#]|$)/i.test(props.href ?? ""),
);

const isInternalRoute = computed(() =>
  Boolean(
    props.href &&
      props.href.startsWith("/") &&
      !props.href.startsWith("//") &&
      !isAttachment.value &&
      !props.target,
  ),
);

const resolvedRel = computed(() => {
  if (!isExternal.value) {
    return props.rel;
  }

  const tokens = new Set((props.rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return Array.from(tokens).join(" ");
});

const resolvedTarget = computed(() => {
  if (props.target) {
    return props.target;
  }

  return isExternal.value ? "_blank" : undefined;
});
</script>

<template>
  <NuxtLink
    v-if="isInternalRoute"
    v-bind="$attrs"
    :to="href!"
    class="prose-link"
  >
    <slot mdc-unwrap="p" />
  </NuxtLink>
  <a
    v-else
    v-bind="$attrs"
    :href="isAttachment ? assetPath(href) : href"
    :target="resolvedTarget"
    :rel="resolvedRel"
    class="prose-link"
  >
    <slot mdc-unwrap="p" />
    <span v-if="isExternal" class="prose-link-external" aria-hidden="true">
      ↗
    </span>
  </a>
</template>
