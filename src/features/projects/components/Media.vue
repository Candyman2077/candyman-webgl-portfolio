<script setup lang="ts">
import { computed, ref, onMounted, watchEffect } from "vue";
import gsap from "gsap";

const wrapperRef = ref<HTMLDivElement | null>(null);
const mediaRef = ref<HTMLVideoElement | HTMLImageElement | null>(null);
const mediaContentRef = ref<HTMLDivElement | null>(null);
const isMounted = ref(false);

export interface Props {
  type: "image" | "video";
  src: string;
  alt?: string;
  caption?: string;
  index: number;
}

const props = defineProps<Props>();

const wrapperClasses = computed(() => {
  return {
    "project-media": true,
  };
});

watchEffect(async (onInvalidate) => {
  if (!wrapperRef.value) {
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: wrapperRef.value,
      start: "top bottom",
      end: "bottom bottom",
      toggleActions: "play none none reset",
    },
  });
  tl.fromTo(mediaContentRef.value, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: "power1.out" }, 0);
  tl.fromTo(mediaRef.value, { scale: 1.2 }, { scale: 1, duration: 0.4, ease: "power1.out" }, 0);

  onInvalidate(() => {
    tl.kill();
    gsap.set(mediaContentRef.value, { scale: 1 });
    gsap.set(mediaRef.value, { scale: 1 });
  });
});

onMounted(async () => {
  isMounted.value = true;
});
</script>

<template>
  <div :class="wrapperClasses" ref="wrapperRef">
    <div class="project-media-frame">
      <div class="project-media-content" ref="mediaContentRef">
        <img
          v-if="props.type === 'image'"
          :src="props.src"
          :alt="props.alt"
          loading="lazy"
          fetchpriority="high"
          class="project-media-image"
          ref="mediaRef"
        />
        <video
          v-else
          :src="props.src"
          autoplay
          muted
          loop
          playsinline
          preload="metadata"
          class="project-media-video"
          ref="mediaRef"
        >
          <source :src="props.src" type="video/mp4" />
        </video>
      </div>
    </div>
    <!-- Caption below the image so long copy never covers UI screenshots -->
    <p class="project-media-caption" v-if="props.caption">{{ props.caption }}</p>
  </div>
</template>

<style scoped lang="scss">
.project-media {
  width: 100%;
  height: auto;
  grid-column: 1 / 13;
  max-width: 960px;
  justify-self: center;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);

  @include mixins.mq("md") {
    grid-column: 2 / 12;
  }

  @include mixins.mq("lg") {
    grid-column: 3 / 11;
  }

  &-frame {
    width: 100%;
    aspect-ratio: 16 / 9;
    position: relative;
  }

  &-caption {
    margin: 0;
    padding: 0 var(--space-xxs);
    color: var(--color-text-400);
    font-size: var(--font-size-sm);
    font-weight: 650;
    line-height: 1.55;
    opacity: 0.88;

    @include mixins.mq("md") {
      font-size: var(--font-size-md);
      line-height: 1.5;
    }
  }

  &-image {
    width: 100%;
    height: 100%;
    // contain: full UI screenshots stay readable (no crop over caption area)
    object-fit: contain;
    background: var(--color-background-300);
  }

  &-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &-content {
    overflow: hidden;
    border-radius: var(--radius-lg);
    background-color: var(--color-background-300);
    width: 100%;
    height: 100%;
  }
}
</style>
