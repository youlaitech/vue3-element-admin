<template>
  <aside
    v-if="hasRoom && current"
    class="promotion-card"
    :class="{
      'promotion-card--gold': current.type === 'gstar',
      'promotion-card--icon': collapsed,
      'promotion-card--mini': compact && !collapsed,
    }"
    aria-label="推荐阅读与社区活动"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    @focusin="handleFocusIn"
    @focusout="focused = false"
  >
    <button
      v-if="collapsed || compact"
      type="button"
      class="promotion-card__expand"
      :title="expandLabel"
      :aria-label="expandLabel"
      @click="expandCard"
    >
      <img class="promotion-card__thumbnail" :src="current.image" alt="" />
      <template v-if="!collapsed">
        <span class="promotion-card__summary">
          <strong>{{ current.shortTitle }}</strong>
          <span>{{ countdown || current.label }}</span>
        </span>
        <el-icon><ArrowUp /></el-icon>
      </template>
    </button>

    <template v-else>
      <component
        :is="current.url ? 'a' : 'button'"
        class="promotion-card__content"
        v-bind="
          current.url
            ? {
                href: current.url,
                target: '_blank',
                rel:
                  current.type === 'sponsor'
                    ? 'noopener noreferrer sponsored'
                    : 'noopener noreferrer',
              }
            : { type: 'button', 'aria-haspopup': 'dialog' }
        "
        @click="handleOpen"
      >
        <img :key="current.image" class="promotion-card__art" :src="current.image" alt="" />
        <span class="promotion-card__label">{{ current.label }}</span>
        <strong class="promotion-card__title">{{ current.title }}</strong>
        <span class="promotion-card__description">
          {{ current.description }}
          <span v-if="countdown" class="promotion-card__countdown">{{ countdown }}</span>
        </span>
        <span class="promotion-card__action">
          {{ current.action }}
          <el-icon aria-hidden="true">
            <TopRight v-if="current.url" />
            <Right v-else />
          </el-icon>
        </span>
      </component>

      <div class="promotion-card__tools">
        <button
          type="button"
          title="收起为推荐条"
          aria-label="收起为推荐条"
          @click="setCompact(true)"
        >
          <el-icon><ArrowDown /></el-icon>
        </button>
        <button
          type="button"
          title="1 天内不再展示这条推荐"
          :aria-label="`关闭${current.title}，1 天内不再展示`"
          @click="dismiss"
        >
          <el-icon><Close /></el-icon>
        </button>
      </div>

      <div v-if="available.length > 1" class="promotion-card__controls">
        <button
          v-for="item in available"
          :key="item.id"
          type="button"
          class="promotion-card__dot"
          :aria-label="`展示${item.title}`"
          :aria-pressed="current.id === item.id"
          @click="selectedId = item.id"
        />
      </div>

      <GStarInvite v-if="current.type === 'gstar'" v-model="inviteVisible" />
    </template>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch, watchEffect } from "vue";
import { useDocumentVisibility, useMediaQuery, useNow } from "@vueuse/core";
import { ArrowDown, ArrowUp, Close, Right, TopRight } from "@element-plus/icons-vue";
import { STORAGE_KEYS } from "@/constants";
import { Storage } from "@/utils/storage";
import GStarInvite from "./GStarInvite.vue";
import { formatCountdown, isPromotionActive, promotions } from "./promotions";

const props = defineProps<{ collapsed?: boolean }>();
const emit = defineEmits<{ expand: [] }>();

const ROTATION_MS = 5_000;
const DAY_MS = 24 * 60 * 60 * 1000;
const LEGACY_DISMISS_MS = 7 * DAY_MS;
const hasRoom = useMediaQuery("(min-width: 768px) and (min-height: 640px)");
const visibility = useDocumentVisibility();
const now = useNow({ interval: 1000 });
const compact = ref(false);
const hovered = ref(false);
const focused = ref(false);
const inviteVisible = ref(false);
const selectedId = ref("");
interface Dismissal {
  closedAt: number;
}

const dismissed = ref<Record<string, Dismissal>>({});

try {
  const compactId = Storage.get(STORAGE_KEYS.PROMOTION_COMPACT);
  if (typeof compactId === "string" && compactId) {
    compact.value = true;
    selectedId.value = compactId;
  }
  const saved = Storage.get<Record<string, Dismissal | number>>(STORAGE_KEYS.PROMOTION_DISMISSALS);
  for (const { id } of promotions) {
    const record = saved?.[id];
    // 旧版保存的是 7 天后的到期时间，先还原用户实际关闭的时刻。
    const closedAt = typeof record === "number" ? record - LEGACY_DISMISS_MS : record?.closedAt;
    if (typeof closedAt === "number" && closedAt + DAY_MS > Date.now()) {
      dismissed.value[id] = { closedAt };
    }
  }
} catch {
  // 禁用本地存储时仍允许本次关闭。
}

const available = computed(() => {
  const time = now.value.getTime();
  return promotions.filter(
    (item) =>
      isPromotionActive(item, time) && time >= (dismissed.value[item.id]?.closedAt ?? 0) + DAY_MS,
  );
});

const current = computed(
  () => available.value.find((item) => item.id === selectedId.value) ?? available.value[0],
);

const countdown = computed(() => {
  const end = current.value?.endsAt;
  return end ? formatCountdown(end, now.value.getTime()) : "";
});

const expandLabel = computed(() =>
  ["展开推荐", current.value?.label, current.value?.shortTitle, countdown.value]
    .filter(Boolean)
    .join(" · "),
);

// 折叠侧栏只改变当前显示方式，不覆盖用户主动选择的迷你模式。
function setCompact(value: boolean): void {
  compact.value = value;
  try {
    if (value && current.value) Storage.set(STORAGE_KEYS.PROMOTION_COMPACT, current.value.id);
    else Storage.remove(STORAGE_KEYS.PROMOTION_COMPACT);
  } catch {
    // 存储不可用时，当前组件内仍可自由切换形态。
  }
}

function expandCard(): void {
  setCompact(false);
  if (props.collapsed) emit("expand");
}

// 鼠标点击圆点也会获得焦点，离开卡片后应继续自动轮播。
function handleFocusIn(event: FocusEvent): void {
  focused.value = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
}

function handleOpen(): void {
  if (current.value?.type === "gstar") inviteVisible.value = true;
}

function dismiss(): void {
  if (!current.value) return;
  dismissed.value[current.value.id] = { closedAt: Date.now() };
  try {
    Storage.set(STORAGE_KEYS.PROMOTION_DISMISSALS, dismissed.value);
  } catch {
    // 保留内存中的关闭记录。
  }
}

watch([hasRoom, current, compact, () => props.collapsed], () => {
  inviteVisible.value = false;
  focused.value = false;
  if (!hasRoom.value || !current.value) {
    hovered.value = false;
  }
});

// 倒计时每秒更新，仅在下一条推荐变化时重置轮播计时器。
const nextId = computed(() => {
  const items = available.value;
  if (items.length < 2 || !current.value) return;
  return items[(items.indexOf(current.value) + 1) % items.length].id;
});

// 用户正在阅读、键盘操作或查看弹窗时，保持当前内容不动。
watchEffect((onCleanup) => {
  if (
    !hasRoom.value ||
    props.collapsed ||
    compact.value ||
    visibility.value !== "visible" ||
    hovered.value ||
    focused.value ||
    inviteVisible.value ||
    !nextId.value
  )
    return;

  const next = nextId.value;
  const timer = window.setTimeout(() => {
    selectedId.value = next;
  }, ROTATION_MS);
  onCleanup(() => window.clearTimeout(timer));
});
</script>

<style lang="scss" scoped>
.promotion-card {
  --promo-ink: #071736;
  --promo-accent: #6fe9ff;

  position: relative;
  flex: none;
  margin: 12px 8px;
  overflow: hidden;
  color: #fff;
  background: var(--promo-ink);
  border-radius: 12px;
  box-shadow: 0 5px 14px rgb(0 12 42 / 16%);

  &--gold {
    --promo-ink: #380e12;
    --promo-accent: #ffd57a;
  }

  :where(button, a) {
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    background: none;
    border: 0;

    &:focus-visible {
      outline: 2px solid var(--promo-accent);
      outline-offset: -2px;
    }
  }

  &--mini,
  &--icon {
    border-radius: 10px;
  }

  &--icon {
    align-self: center;
    width: 40px;
    margin-inline: auto;
  }

  &__expand {
    display: flex;
    gap: 8px;
    align-items: center;
    width: 100%;
    height: 40px;
    border-radius: inherit;

    .el-icon {
      margin-right: 10px;
      color: var(--promo-accent);
    }
  }

  &__thumbnail {
    width: 40px;
    height: 40px;
    object-fit: cover;
    transition: transform 0.2s ease;
  }

  &__summary {
    display: grid;
    flex: 1;
    font-size: 12px;
    line-height: 16px;
    text-align: left;

    span {
      font-size: 11px;
      color: var(--promo-accent);
    }
  }

  &__content {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    padding: 100px 12px 14px;
    text-align: left;
    text-decoration: none;
    border-radius: inherit;
  }

  &__art {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 108px;
    object-fit: cover;
    mask-image: linear-gradient(#000 65%, transparent);
    transition: transform 0.4s ease;
  }

  @media (prefers-reduced-motion: no-preference) {
    &__expand:hover &__thumbnail,
    &__content:hover &__art {
      transform: scale(1.05);
    }

    &__art {
      animation: promotion-fade 0.35s ease-out;
    }
  }

  &__label {
    position: absolute;
    top: 8px;
    left: 8px;
    padding: 2px 5px;
    font-size: 10px;
    line-height: 14px;
    color: #fff;
    background: rgb(0 0 0 / 52%);
    border: 1px solid rgb(255 255 255 / 25%);
    border-radius: 5px;
  }

  &__title {
    position: relative;
    font-size: 17px;
    font-weight: 700;
    line-height: 24px;
  }

  &__description {
    font-size: 12px;
    line-height: 20px;
    color: rgb(255 255 255 / 80%);
  }

  &__countdown {
    margin-left: 4px;
    font-size: 11px;
    font-weight: 600;
    color: var(--promo-accent);
    white-space: nowrap;
  }

  &__action {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    padding: 0 10px;
    margin-top: 8px;
    font-size: 12px;
    font-weight: 600;
    line-height: 28px;
    color: var(--promo-ink);
    background: var(--promo-accent);
    border-radius: 6px;
  }

  &__tools {
    position: absolute;
    top: 4px;
    right: 4px;
    display: flex;
    background: rgb(0 0 0 / 50%);
    border-radius: 8px;

    button {
      display: grid;
      place-items: center;
      width: 24px;
      height: 24px;
      font-size: 14px;
      border-radius: inherit;

      &:hover {
        color: var(--promo-accent);
        background: rgb(255 255 255 / 14%);
      }
    }
  }

  &__controls {
    position: absolute;
    right: 6px;
    bottom: 14px;
    display: flex;
    max-width: 74px;
  }

  &__dot {
    display: grid;
    place-items: center;
    width: 28px;
    min-width: 0;
    height: 28px;
  }

  &__dot::before {
    width: 7px;
    height: 7px;
    content: "";
    background: rgb(255 255 255 / 45%);
    border-radius: 8px;
  }

  &__dot[aria-pressed="true"]::before {
    width: min(18px, 85%);
    background: var(--promo-accent);
  }
}

@keyframes promotion-fade {
  from {
    opacity: 0.5;
  }
}
</style>
