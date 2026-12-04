<template>
  <el-config-provider :locale="locale" :size="size">
    <el-watermark
      :font="{ color: fontColor }"
      :content="showWatermark ? watermarkContent : ''"
      :z-index="9999"
      class="app-watermark"
    >
      <router-view />
    </el-watermark>
  </el-config-provider>
</template>

<script setup lang="ts">
import { useAppStore, useSettingsStore } from "@/stores";
import { appConfig } from "@/settings";
import type { ComponentSize } from "@/enums";
import { ThemeMode } from "@/enums";
import { useVersionCheck } from "@/composables/useVersionCheck";
import { provideRealtime } from "@/composables/useRealtime";

const appStore = useAppStore();
const settingsStore = useSettingsStore();

const locale = computed(() => appStore.locale);
const size = computed(() => appStore.size as ComponentSize);
const showWatermark = computed(() => settingsStore.showWatermark);
const watermarkContent = appConfig.name;

provideRealtime();

// 明亮/暗黑主题水印字体颜色适配
const fontColor = computed(() => {
  return settingsStore.resolvedTheme === ThemeMode.DARK
    ? "rgba(255, 255, 255, .15)"
    : "rgba(0, 0, 0, .15)";
});

// 初始化版本检查
if (!import.meta.env.DEV) {
  useVersionCheck(5 * 60_000);
}
</script>

<style lang="scss" scoped>
.app-watermark {
  width: 100%;
  height: 100%;
}
</style>
