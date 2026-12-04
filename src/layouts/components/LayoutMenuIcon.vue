<template>
  <el-icon v-if="isElementIcon" class="layout-menu-icon layout-menu-icon--element menu-icon">
    <component :is="elementIcon" v-if="elementIcon" />
  </el-icon>
  <div v-else :class="['layout-menu-icon', 'layout-menu-icon--svg', 'menu-icon', svgIconClass]" />
</template>

<script setup lang="ts">
import { resolveEpIcon } from "@/utils/ep-icons";

// 菜单图标：按图标名渲染组件
const props = withDefaults(
  defineProps<{
    icon?: string;
  }>(),
  {
    icon: "",
  },
);

const isElementIcon = computed(() => (props.icon || "").startsWith("el-icon"));
const elementIconName = computed(() => (props.icon || "").replace("el-icon-", ""));
// 图标模块异步加载，就绪后由 revision 触发重渲染
const elementIcon = computed(() => resolveEpIcon(elementIconName.value));
const svgIconClass = computed(() => `i-svg:${props.icon || "menu"}`);
</script>
