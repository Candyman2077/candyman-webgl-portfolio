<script setup lang="ts">
import { ref } from "vue";
import Github from "./icons/Github.vue";
import Linkedin from "./icons/Linkedin.vue";
import Instagram from "./icons/Instagram.vue";
import Mail from "./icons/Mail.vue";
import X from "./icons/X.vue";
import Wechat from "./icons/Wechat.vue";
import Link from "./Link.vue";
import { t } from "../i18n/utils/translate";
import ButtonRound from "./ButtonRound.vue";
import { social } from "../content/social";

const props = defineProps<{
  variant?: "theme" | "background" | "glass";
}>();

const icons = {
  mail: Mail,
  github: Github,
  linkedin: Linkedin,
  x: X,
  instagram: Instagram,
  wechat: Wechat,
} as const;

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

const getAriaLabel = (item: (typeof social)[number]) => {
  if (item.name === "wechat") return `微信：${item.url}（点击复制）`;
  const label = item.label || item.name;
  return `${t("go-to")} ${label.charAt(0).toUpperCase() + label.slice(1)}`;
};

const copyWechat = async (id: string) => {
  try {
    await navigator.clipboard.writeText(id);
  } catch {
    // Fallback for older browsers
    const input = document.createElement("input");
    input.value = id;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
  }
  copied.value = true;
  if (copiedTimer) clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied.value = false;
  }, 1800);
};
</script>

<template>
  <div class="social">
    <template v-for="item in social" :key="item.name">
      <button
        v-if="item.copy"
        type="button"
        class="social-link social-link-button"
        :aria-label="getAriaLabel(item)"
        :title="item.name === 'wechat' ? `微信：${item.url}` : item.url"
        data-cursor="circle-white"
        data-hoversound="hover"
        data-sound="click"
        @click="copyWechat(item.url)"
      >
        <ButtonRound
          renderAs="div"
          :variant="props.variant ?? 'glass'"
          v-glass="{ radius: 22, blur: 10, strength: 0.5 }"
          class="children-unclickable"
        >
          <component :is="icons[item.name]" />
        </ButtonRound>
        <span v-if="item.name === 'wechat' && copied" class="social-tip" role="status">已复制微信号</span>
      </button>

      <Link
        v-else
        external
        :href="item.url"
        :aria-label="getAriaLabel(item)"
        class="social-link"
        data-cursor="circle-white"
      >
        <ButtonRound
          renderAs="div"
          :variant="props.variant ?? 'glass'"
          v-glass="{ radius: 22, blur: 10, strength: 0.5 }"
          class="children-unclickable"
          data-hoversound="hover"
        >
          <component :is="icons[item.name]" :aria-label="getAriaLabel(item)" />
        </ButtonRound>
      </Link>
    </template>
  </div>
</template>

<style scoped lang="scss">
.social {
  display: flex;
  gap: var(--space-md);
  align-items: center;
  flex-wrap: wrap;

  &-link {
    position: relative;
    display: inline-flex;

    &-button {
      appearance: none;
      border: 0;
      padding: 0;
      margin: 0;
      background: transparent;
      cursor: pointer;
      color: inherit;
    }
  }

  &-tip {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 8px);
    transform: translateX(-50%);
    white-space: nowrap;
    padding: 4px 8px;
    border-radius: 6px;
    background: rgba(20, 20, 20, 0.88);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    pointer-events: none;
  }
}
</style>
