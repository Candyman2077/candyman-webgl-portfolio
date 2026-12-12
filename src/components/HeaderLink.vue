<script setup lang="ts">
const props = defineProps<{
  isActive?: boolean;
  isDarkTheme?: boolean;
}>();
</script>

<template>
  <button
    class="header-link"
    data-cursor="circle-white"
    :class="{ 'header-link-active': props.isActive, 'header-link-dark': props.isDarkTheme }"
  >
    <slot></slot>
  </button>
</template>

<style scoped lang="scss">
.header-link {
  position: relative;
  letter-spacing: 0.02em;
  font-weight: 700;
  border: none;
  background: none;
  transition: color 0.1s ease-in-out;
  font-size: var(--font-size-md);
  width: 128px;
  white-space: nowrap;
  text-transform: uppercase;
  z-index: 3;
  border-radius: 100px;
  padding: var(--space-xxs) 0;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    transition:
      opacity 0.18s ease-in-out,
      box-shadow 0.18s ease-in-out;
    border-radius: 100px;
    z-index: -1;
    opacity: 0;
    background-image: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.62),
      rgba(255, 255, 255, 0.24) 52%,
      rgba(255, 255, 255, 0.12)
    );
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.85),
      inset 0 -1px 0 rgba(45, 42, 36, 0.06);
  }

  &-dark {
    &::after {
      background-image: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.3),
        rgba(255, 255, 255, 0.08) 52%,
        rgba(255, 255, 255, 0.04)
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.42),
        inset 0 -1px 0 rgba(0, 0, 0, 0.18);
    }
  }

  &-active {
    &::after {
      opacity: 0 !important;
    }
  }

  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px currentColor;
  }

  @include mixins.hover {
    &:hover {
      &::after {
        opacity: 1;
      }
    }
  }
}
</style>
