<script setup lang="ts">
import HeaderLink from "./HeaderLink.vue";
import { onMounted, ref } from "vue";
import { t } from "../i18n/utils/translate";
import { lenis } from "../composables/useScroll";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useHeaderTheme } from "../composables/useHeaderTheme";
import { projectId } from "../composables/useRouteObserver";
import { useLiquidGlass } from "../composables/useLiquidGlass";

const handleLinkClick = (link: string) => {
  if (!lenis.value) return;
  lenis.value.scrollTo(link);
};

type ActiveLink = "about" | "projects" | "contact";
const activeLink = ref<ActiveLink | null>(null);
const sections: ActiveLink[] = ["about", "projects", "contact"];
const ariaLabels = {
  about: t("about"),
  projects: t("projects"),
  contact: t("contact"),
};

const isMounted = ref(false);

const barStyle = ref({ transform: "" });
const ITEM_WIDTH = 128;

const { isDarkTheme, hasScrolledIntoView } = useHeaderTheme();

const linksRef = ref<HTMLElement | null>(null);
const { isPressed, handlers: glassHandlers } = useLiquidGlass(linksRef);

/**
 * Lens map for the backdrop refraction filter.
 *
 * A neutral grey (#808080) leaves the backdrop untouched; the green channel
 * bends it vertically. Strong values sit on the top and bottom edges of the
 * pill and fade to neutral in the middle, so the backdrop is compressed like
 * light passing through the rim of a glass lens instead of wobbling everywhere.
 *
 * feImage is pinned to the capsule's exact box (390 x 35), otherwise the map
 * is stretched across the filter region and the falloff no longer lines up.
 */
const lensMap = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 35" preserveAspectRatio="none">
    <defs>
      <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#80ff80"/>
        <stop offset="0.3" stop-color="#808080"/>
        <stop offset="0.7" stop-color="#808080"/>
        <stop offset="1" stop-color="#800080"/>
      </linearGradient>
    </defs>
    <rect width="390" height="35" fill="url(#lens)"/>
  </svg>`,
)}`;

const updateBarPosition = () => {
  const index = sections.indexOf(activeLink.value as ActiveLink);
  const left = index * ITEM_WIDTH;
  barStyle.value = {
    transform: `translateX(${left}px)`,
  };
};

onMounted(() => {
  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: `#${section}`,
      start: section === "about" ? "top 22.5%" : "top center",
      end: "bottom center",
      onEnter: () => {
        activeLink.value = section;
        updateBarPosition();
      },
      onEnterBack: () => {
        activeLink.value = section;
        updateBarPosition();
      },
      onLeave: () => (activeLink.value = null),
      onLeaveBack: () => (activeLink.value = null),
    });
  });

  ScrollTrigger.refresh();

  isMounted.value = true;
});
</script>

<template>
  <div :class="['header-home', { 'header-home-mounted': isMounted, 'header-home-isProjectPage': projectId !== null }]">
    <svg class="header-home-defs" aria-hidden="true" focusable="false">
      <filter id="lg-lens" x="-15%" y="-120%" width="130%" height="340%" color-interpolation-filters="sRGB">
        <feImage
          :href="lensMap"
          x="0"
          y="0"
          width="390"
          height="35"
          preserveAspectRatio="none"
          result="lens-map"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="lens-map"
          scale="18"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
    <div
      ref="linksRef"
      :class="[
        'header-home-links',
        { 'header-home-links-dark': isDarkTheme, 'header-home-links-pressed': isPressed },
      ]"
      v-on="glassHandlers"
    >
      <div
        :class="[
          'header-home-bar',
          { 'header-home-bar-active': activeLink !== null && hasScrolledIntoView, 'header-home-bar-dark': isDarkTheme },
        ]"
        :style="barStyle"
      ></div>
      <HeaderLink
        v-for="section in sections"
        :key="section"
        :is-active="activeLink === section"
        :class="[
          'header-home-link',
          { 'header-home-link-active': activeLink === section && hasScrolledIntoView },
          'children-unclickable',
        ]"
        @click="handleLinkClick('#' + section)"
        :is-dark-theme="isDarkTheme"
        :aria-label="ariaLabels[section]"
        data-sound="click"
        data-hoversound="hover"
      >
        {{ t(section) }}
      </HeaderLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.header-home {
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--z-index-header-home);
  height: var(--height-header);
  align-items: center;
  justify-content: center;
  display: none;
  opacity: 0;
  transition:
    opacity 0.3s ease-in-out,
    transform var(--transition-route-duration) var(--transition-route-ease);

  &-isProjectPage {
    transform: translateX(-50%) translateY(-100%);
  }

  &-mounted {
    opacity: 1;
  }

  @include mixins.mq("lg") {
    display: flex;
  }

  &-defs {
    position: absolute;
    width: 0;
    height: 0;
    overflow: hidden;
    pointer-events: none;
  }

  &-links {
    position: relative;
    isolation: isolate;
    display: flex;
    padding: 3px;
    overflow: hidden;
    border-radius: 100px;
    color: var(--color-text-400);
    background-color: rgba(255, 255, 255, 0.1);
    background-image: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.22),
      rgba(255, 255, 255, 0) 50%,
      rgba(45, 42, 36, 0.04)
    );
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.18),
      inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.55),
      inset 0 0 10px rgba(255, 255, 255, 0.14),
      inset 0 -1px 0 rgba(45, 42, 36, 0.12),
      0 1px 1px rgba(45, 42, 36, 0.04),
      0 10px 24px -14px rgba(45, 42, 36, 0.5);
    /* Safari gets the plain frosted glass, Chromium adds the lens refraction */
    -webkit-backdrop-filter: blur(12px) saturate(1.75) brightness(1.06) contrast(1.04);
    backdrop-filter: blur(12px) saturate(1.75) brightness(1.06) contrast(1.04);
    backdrop-filter: url(#lg-lens) blur(6px) saturate(1.7) brightness(1.05) contrast(1.03);
    transform-origin: 50% 50%;
    transition:
      transform 0.5s cubic-bezier(0.32, 1.36, 0.6, 1),
      box-shadow 0.2s ease-in-out,
      color 0.1s ease-in-out,
      background-color 0.2s ease-in-out;

    /* Lensing: bright rim at the top-left, warm shade at the bottom-right */
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 0;
      border-radius: inherit;
      pointer-events: none;
      background:
        linear-gradient(112deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0) 34%),
        radial-gradient(120% 170% at 16% -40%, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0) 56%),
        radial-gradient(90% 130% at 86% 128%, rgba(120, 80, 40, 0.14), rgba(120, 80, 40, 0) 62%);
    }

    /* Specular highlight that springs after the pointer, kept under the labels */
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 1;
      border-radius: inherit;
      pointer-events: none;
      opacity: var(--glass-o, 0);
      background: radial-gradient(
        130px 76px at var(--glass-x, 50%) var(--glass-y, 50%),
        rgba(255, 255, 255, 0.5),
        rgba(255, 255, 255, 0.14) 46%,
        rgba(255, 255, 255, 0) 72%
      );
    }

    &-pressed {
      transform: scale(0.972);
      box-shadow:
        inset 0 0.5px 0 rgba(255, 255, 255, 0.92),
        inset 0 -0.5px 0 rgba(255, 255, 255, 0.38),
        inset 0 0 0 0.5px rgba(255, 255, 255, 0.3),
        0 1px 1px rgba(45, 42, 36, 0.05),
        0 6px 16px -10px rgba(45, 42, 36, 0.42);
    }

    &-dark {
      color: var(--color-white-400);
      background-color: rgba(6, 34, 96, 0.58);
      background-image: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.24),
        rgba(255, 255, 255, 0.02) 46%,
        rgba(0, 0, 0, 0.14)
      );
      box-shadow:
        inset 0 0.5px 0 rgba(255, 255, 255, 0.55),
        inset 0 -0.5px 0 rgba(255, 255, 255, 0.18),
        inset 0 0 0 0.5px rgba(255, 255, 255, 0.18),
        0 1px 1px rgba(0, 0, 0, 0.12),
        0 14px 30px -12px rgba(0, 0, 0, 0.55);

      &::before {
        background:
          radial-gradient(120% 160% at 18% -20%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0) 56%),
          radial-gradient(90% 130% at 88% 120%, rgba(0, 0, 0, 0.28), rgba(0, 0, 0, 0) 62%);
      }

      &::after {
        background: radial-gradient(
          130px 76px at var(--glass-x, 50%) var(--glass-y, 50%),
          rgba(190, 225, 255, 0.42),
          rgba(190, 225, 255, 0.12) 46%,
          rgba(190, 225, 255, 0) 72%
        );
      }
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      background-color: var(--color-beige-500);

      &-dark {
        background-color: var(--color-dark-blue-500);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;

      &::after {
        display: none;
      }

      &-pressed {
        transform: none;
      }
    }
  }

  &-bar {
    position: absolute;
    top: 3px;
    left: 3px;
    height: calc(100% - 6px);
    width: 128px;
    background-color: var(--color-orange-400);
    background-image: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.42),
      rgba(255, 255, 255, 0) 46%,
      rgba(110, 40, 0, 0.16)
    );
    border-radius: 100px;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.6),
      inset 0 -1px 0 rgba(90, 35, 0, 0.2),
      0 2px 10px -3px rgba(255, 132, 0, 0.65);
    transition:
      transform 0.52s cubic-bezier(0.3, 1.34, 0.56, 1),
      opacity 0.18s ease-in-out,
      background-color 0.2s ease-in-out;
    z-index: 2;
    opacity: 0;

    &-dark {
      background-color: var(--color-cyan-500);
      background-image: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.34),
        rgba(255, 255, 255, 0) 46%,
        rgba(0, 30, 50, 0.18)
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.45),
        inset 0 -1px 0 rgba(0, 30, 50, 0.24),
        0 2px 10px -3px rgba(0, 134, 187, 0.7);
    }

    &-active {
      opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &-link {
    position: relative;
    z-index: 3;
    letter-spacing: 0.02em;
    font-weight: 700;
    border: none;
    background: none;
    transition: color 0.1s ease-in-out;
    font-size: var(--font-size-md);
    width: 128px;
    white-space: nowrap;
    text-transform: uppercase;

    &-active {
      color: var(--color-white-400);
    }
  }
}
</style>
