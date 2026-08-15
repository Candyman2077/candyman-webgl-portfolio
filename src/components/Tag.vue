<script setup lang="ts">
import { computed } from "vue";
import { tagLabels, type TagVariant } from "./tagVariants";

const props = defineProps<{
  variant: TagVariant;
}>();

const classes = computed(() => ["tag", `tag-variant-${props.variant}`]);
</script>

<template>
  <div :class="classes">
    <p class="tag-copy">{{ tagLabels[props.variant] }}</p>
  </div>
</template>

<style scoped lang="scss">
.tag {
  border-radius: var(--radius-md);
  padding: calc(var(--space-xxs) - var(--stroke-md)) calc(var(--space-sm  ) - var(--stroke-md));
  border: var(--stroke-md) solid transparent;

  &-copy {
    font-size: var(--font-size-xs);
    font-weight: 700;
  }

  &-variant {
    &-three {
      background-color: #ed9c55;
      color: #492708;
    }

    &-react {
      background-color: #61dafb;
      color: #0f2e36;
    }

    &-websockets {
      background-color: #2674a4;
      color: white;
    }

    &-redis {
      background-color: #ce4036;
      color: white;
    }

    &-html {
      color: var(--color-text-400);
      border-color: var(--color-grayscale-400);
    }

    &-css {
      color: var(--color-text-400);
      border-color: var(--color-grayscale-400);
    }

    &-javascript {
      background-color: #ffdf4f;
      color: #362d03;
    }

    &-node {
      background-color: #237d23;
      color: white;
    }

    &-next {
      background-color: white;
      color: black;
    }

    &-kubernetes {
      background-color: #326ce5;
      color: white;
    }

    &-postgresql {
      background-color: #2f6c92;
      color: white;
    }

    &-ogl {
      background-color: #0e5495;
      color: white;
    }

    &-glsl {
      background-color: #95630e;
      color: white;
    }

    &-python {
      background-color: #3776ab;
      color: white;
    }

    &-opencv {
      background-color: #5cbf2a;
      color: #143308;
    }

    &-java {
      background-color: #ea2d2e;
      color: white;
    }

    &-spring {
      background-color: #6db33f;
      color: white;
    }

    &-mysql {
      background-color: #4479a1;
      color: white;
    }

    &-mongodb {
      background-color: #00684a;
      color: white;
    }

    &-neo4j {
      background-color: #018bff;
      color: white;
    }

    &-rabbitmq {
      background-color: #ff6600;
      color: white;
    }

    &-elasticsearch {
      background-color: #fecc63;
      color: #2a2205;
    }

    &-docker {
      background-color: #2496ed;
      color: white;
    }

    &-go {
      background-color: #00add8;
      color: white;
    }

    &-sse {
      background-color: #6b5b95;
      color: white;
    }

    &-rag {
      background-color: #1a73e8;
      color: white;
    }

    &-gozero {
      background-color: #0052d9;
      color: white;
    }

    &-grpc {
      background-color: #244c5a;
      color: #9ee7ff;
    }

    &-mcp {
      background-color: #7c3aed;
      color: white;
    }

    &-eino {
      background-color: #0f766e;
      color: white;
    }
  }
}
</style>
