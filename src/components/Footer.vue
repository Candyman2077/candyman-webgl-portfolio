<script setup lang="ts">
import Social from "./Social.vue";
import Link from "./Link.vue";
import Clickable from "./Clickable.vue";
import NotchSection from "./NotchSection.vue";
import { t } from "../i18n/utils/translate";
import ButtonRound from "./ButtonRound.vue";
import { computed, ref } from "vue";
import { lenis } from "../composables/useScroll";
import ArrowRightLong from "./icons/ArrowRightLong.vue";

interface Props {
  withSocial?: boolean;
}

const handleBackToTop = () => {
  if (!lenis.value) return;
  lenis.value.scrollTo(0);
};

const legalRef = ref<HTMLElement | null>(null);
const knob = ref({ x: 0, width: 0, visible: false });

const knobStyle = computed(() => ({
  "--knob-x": `${knob.value.x}px`,
  "--knob-w": `${knob.value.width}px`,
  opacity: knob.value.visible ? 1 : 0,
}));

const moveKnob = (event: Event) => {
  const host = legalRef.value;
  if (!host) return;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const hostRect = host.getBoundingClientRect();
  knob.value = {
    x: rect.left - hostRect.left - 6,
    width: rect.width + 12,
    visible: true,
  };
};

const hideKnob = () => {
  knob.value = { ...knob.value, visible: false };
};

const { withSocial = true } = defineProps<Props>();
</script>

<template>
  <footer class="footer">
    <NotchSection class="footer-notch" />
    <div class="footer-content">
      <div
        class="footer-back-to-top"
        tabindex="0"
        @click="handleBackToTop"
        @keydown.enter="handleBackToTop"
        data-cursor="circle-white"
        data-sound="click">
        <ButtonRound renderAs="div" variant="border" class="children-unclickable" data-hoversound="hover">
          <ArrowRightLong class="footer-back-to-top-icon" />
        </ButtonRound>
      </div>
      <div class="footer-top">
        <Social v-if="withSocial" />
        <div class="footer-top-links">
          <div
            class="footer-top-links-legal"
            ref="legalRef"
            v-glass="{ radius: 999, blur: 10, strength: 0.5 }"
          >
            <div class="footer-top-links-knob" :style="knobStyle" aria-hidden="true"></div>
            <Clickable
              renderAs="div"
              @pointerenter="moveKnob"
              @pointerleave="hideKnob"
              @focusin="moveKnob"
              @focusout="hideKnob"
            >
              <Link
                href="/privacy.html"
                class="footer-link"
                :external="true"
                data-cursor="circle-white"
                data-sound="click"
                data-hoversound="hover"
                >{{ t("privacy") }}</Link
              >
            </Clickable>
            <Clickable
              renderAs="div"
              @pointerenter="moveKnob"
              @pointerleave="hideKnob"
              @focusin="moveKnob"
              @focusout="hideKnob"
            >
              <Link
                href="/legal.html"
                class="footer-link children-unclickable"
                :external="true"
                data-cursor="circle-white"
                data-sound="click"
                data-hoversound="hover"
                >{{ t("legal") }}</Link
              >
            </Clickable>
          </div>
        </div>
      </div>
      <div class="footer-credits">
        <div class="footer-credits-built">
          <p>Based on the original portfolio by</p>
          <Clickable renderAs="div">
            <Link
              href="https://david-hckh.com"
              class="footer-link children-unclickable"
              external
              data-cursor="circle-white"
              data-hoversound="hover"
              >David Heckhoff</Link
            >
          </Clickable>
        </div>
        <div class="footer-credits-music">
          <p>
            {{ t("music-produced-by") }}
          </p>
          <Clickable renderAs="div">
            <Link
              href="https://soundcloud.com/hmsurf"
              class="footer-link children-unclickable"
              external
              data-cursor="circle-white"
              data-hoversound="hover"
              >HM Surf</Link
            >
          </Clickable>
        </div>
        <p>© {{ new Date().getFullYear() }} 许长勇</p>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.footer {
  background: var(--color-background-300, var(--color-beige-400));
  width: 100%;
  display: flex;
  justify-content: center;
  position: relative;

  &-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-xl);
    width: 100%;
    max-width: calc(var(--breakpoint-xxxl));
    padding: calc(var(--space-outer) + var(--space-sm)) var(--space-outer);
    position: relative;
  }

  &-back-to-top {
    cursor: pointer;

    @include mixins.mq("md") {
      position: absolute;
      top: calc(var(--space-outer) + var(--space-sm));
      left: 50%;
      transform: translateX(-50%);
    }

    &-icon {
      transform: rotate(-90deg);
    }
  }

  &-top {
    display: flex;
    flex-direction: column;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-xl);

    @include mixins.mq("md") {
      gap: var(--space-md);
      flex-direction: row;
    }

    &-links {
      display: flex;
      flex-direction: column-reverse;
      align-items: center;
      gap: var(--space-md);

      &-legal {
        position: relative;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: var(--space-md);
        padding: 6px 14px;
        border-radius: 999px;
        background-color: rgba(255, 255, 255, 0.14);
        background-image: linear-gradient(
          180deg,
          rgba(255, 255, 255, 0.24),
          rgba(255, 255, 255, 0) 52%,
          rgba(45, 42, 36, 0.04)
        );
        box-shadow:
          inset 0 0 0 1px rgba(255, 255, 255, 0.18),
          inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.55),
          inset 0 0 10px rgba(255, 255, 255, 0.14),
          inset 0 -1px 0 rgba(45, 42, 36, 0.1),
          0 8px 22px -14px rgba(45, 42, 36, 0.5);

        .footer-top-links-knob {
          position: absolute;
          top: 4px;
          bottom: 4px;
          left: 0;
          z-index: 0;
          width: var(--knob-w, 0px);
          transform: translateX(var(--knob-x, 0px));
          border-radius: 999px;
          background-color: rgba(255, 255, 255, 0.55);
          background-image: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.7),
            rgba(255, 255, 255, 0.24)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(45, 42, 36, 0.06),
            0 2px 8px -3px rgba(45, 42, 36, 0.45);
          pointer-events: none;
          transition:
            transform 0.45s cubic-bezier(0.3, 1.35, 0.55, 1),
            width 0.28s ease,
            opacity 0.18s ease;
        }

        .clickable {
          position: relative;
          z-index: 1;

          &::after {
            display: none;
          }

          &.clickable:hover {
            color: var(--color-text-400);
          }
        }
      }

      @include mixins.mq("md") {
        gap: var(--space-lg);
        flex-direction: row;
        position: relative;
        margin-left: auto;
      }
    }
  }

  &-link {
    font-weight: 700;
  }

  &-credits {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-sm);
    width: 100%;
    font-size: var(--font-size-sm);
    text-align: center;

    &-built,
    &-music {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: var(--space-xxs);
    }
  }

  &-notch {
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-100%);
    color: var(--color-background-300, var(--color-beige-400));
    --icon-color: var(--color-background-300, var(--color-beige-400));
  }
}
</style>
