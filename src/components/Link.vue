<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { useRouter } from "../composables/useRouter";

const attrs = useAttrs();
const router = useRouter();

const props = defineProps<{
  external?: boolean;
  renderAs?: "a" | "button" | "div";
  href?: string;
  to?: string;
  replace?: boolean;
}>();

const resolvedTo = computed(() => {
  const base = props.href || props.to || "/";

  let path = base;

  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  return path;
});

const handleClick = (event: MouseEvent) => {
  // Don't interfere with external links or if modifier keys are pressed
  if (props.external || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return;
  }

  // Prevent default navigation
  event.preventDefault();

  // Use replace if specified, otherwise use push
  if (props.replace) {
    router.replace(resolvedTo.value);
  } else {
    router.push(resolvedTo.value);
  }
};
</script>

<template>
  <component
    :is="props.renderAs || 'a'"
    :href="props.external ? props.href || props.to : resolvedTo"
    :target="props.external ? '_blank' : undefined"
    :rel="props.external ? 'noopener noreferrer' : undefined"
    @click="handleClick"
    v-bind="attrs"
  >
    <slot></slot>
  </component>
</template>
