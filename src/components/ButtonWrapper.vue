<script setup lang="ts">
import { computed } from "vue";

export interface Props {
  renderAs?: "button" | "a" | "div";
  variant?: "accent" | "border" | "theme" | "background" | "gray" | "glass";
  rounded?: boolean;
}

const props = defineProps<Props>();

const classes = computed(() => [
  "button-wrapper",
  { [`button-wrapper-${props.variant}`]: props.variant !== undefined },
  { "button-wrapper-rounded": props.rounded },
]);
</script>

<template>
  <component :is="props.renderAs ?? 'button'" :class="classes">
    <slot></slot>
  </component>
</template>

<style scoped lang="scss">
.button-wrapper {
  border: none;
  border-radius: 100px;
  letter-spacing: 0.02em;
  font-size: var(--font-size-md);
  font-weight: 800;
  text-align: center;
  white-space: nowrap;
  text-transform: uppercase;
  background-color: transparent;
  transition:
    background-color 0.1s ease-in-out,
    color 0.1s ease-in-out,
    border-color 0.1s ease-in-out;

  &-rounded {
    border-radius: 50%;
    aspect-ratio: 1;
  }

  &-accent {
    background-color: var(--color-accent-400, var(--color-orange-400));
    color: var(--color-accent-text-400, var(--color-white-400));
    --icon-color: var(--color-accent-text-400, var(--color-white-400));

    @include mixins.hover {
      &:hover {
        background-color: var(--color-hover, var(--color-black-400));
        color: var(--color-hover-text, var(--color-white-400));
        --icon-color: var(--color-hover-text, var(--color-white-400));
      }
    }
  }

  &-theme {
    background-color: var(--color-grayscale-500);
    color: var(--color-text-400);
    --icon-color: var(--color-text-400);

    @include mixins.hover {
      &:hover {
        background-color: var(--color-hover, var(--color-black-400));
        color: var(--color-white-400);
        --icon-color: var(--color-white-400);
      }
    }
  }

  &-glass {
    background-color: rgba(255, 255, 255, 0.14);
    background-image: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.24),
      rgba(255, 255, 255, 0) 52%,
      rgba(45, 42, 36, 0.04)
    );
    color: var(--color-text-400);
    --icon-color: var(--color-text-400);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.18),
      inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.55),
      inset 0 0 10px rgba(255, 255, 255, 0.14),
      inset 0 -1px 0 rgba(45, 42, 36, 0.1),
      0 8px 22px -14px rgba(45, 42, 36, 0.5);

    @include mixins.hover {
      &:hover {
        background-color: rgba(255, 255, 255, 0.24);
      }
    }
  }

  &-background {
    background-color: var(--color-background-400);
    color: var(--color-text-400);
    --icon-color: var(--color-text-400);
    @include mixins.hover {
      &:hover {
        background-color: var(--color-text-400);
        color: var(--color-background-400);
        --icon-color: var(--color-background-400);
      }
    }
  }

  &-gray {
    background-color: var(--color-gray-400);
    color: var(--color-white-400);
    --icon-color: var(--color-white-400);

    @include mixins.hover {
      &:hover {
        background-color: var(--color-gray-500);
      }
    }
  }

  &-border {
    border: 2px solid var(--color-grayscale-400);
    color: var(--color-text-400);
    --icon-color: var(--color-text-400);

    @include mixins.hover {
      &:hover {
        background-color: var(--color-hover, var(--color-black-400));
        color: var(--color-white-400);
        --icon-color: var(--color-white-400);
        border-color: var(--color-hover, var(--color-black-400));
      }
    }
  }
}
</style>
