<template>
  <div class="table-toolbar">
    <slot />
    <div class="table-toolbar__actions">
      <slot name="actions" />
      <el-popover v-if="columns?.length" placement="bottom-end" trigger="click" :width="200">
        <template #reference>
          <el-button class="icon-btn" aria-label="列设置" :icon="Setting" />
        </template>
        <div class="table-toolbar__columns">
          <div class="table-toolbar__columns-head">
            <el-checkbox
              :model-value="isAllVisible"
              :indeterminate="!isAllVisible && visibleKeys.length > 0"
              @change="selectAll"
            >
              全选
            </el-checkbox>
            <el-button link type="primary" @click="emit('column-reset')">重置</el-button>
          </div>
          <el-checkbox-group :model-value="visibleKeys" @change="handleColumnChange">
            <el-checkbox
              v-for="column in columns"
              :key="column.key"
              :value="column.key"
              :disabled="column.visible && visibleKeys.length === 1"
            >
              {{ column.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </el-popover>
      <el-tooltip content="刷新" placement="top">
        <el-button
          class="icon-btn"
          aria-label="刷新"
          :icon="Refresh"
          :loading="loading"
          @click="emit('refresh')"
        />
      </el-tooltip>
      <el-tooltip content="全屏" placement="top">
        <el-button
          class="icon-btn"
          aria-label="全屏"
          :icon="FullScreen"
          @click="emit('toggle-fullscreen')"
        />
      </el-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { FullScreen, Refresh, Setting } from "@element-plus/icons-vue";
import { computed } from "vue";
import type { TableColumnSetting } from "@/composables/useTableColumns";

const props = defineProps<{ columns?: TableColumnSetting[]; loading?: boolean }>();
const emit = defineEmits<{
  refresh: [];
  "toggle-fullscreen": [];
  "column-change": [key: string, visible: boolean];
  "column-reset": [];
}>();

const visibleKeys = computed(() =>
  (props.columns ?? []).filter((column) => column.visible).map((column) => column.key),
);
const isAllVisible = computed(() => visibleKeys.value.length === (props.columns ?? []).length);

/**
 * 补选所有隐藏列；已全选时不做取消，避免表格没有可显示的列
 */
function selectAll(): void {
  (props.columns ?? []).forEach((column) => {
    if (!column.visible) emit("column-change", column.key, true);
  });
}

/**
 * 按勾选结果逐列发出显隐变化
 */
function handleColumnChange(keys: (string | number | boolean)[]): void {
  const selected = keys.map(String);
  (props.columns ?? []).forEach((column) => {
    const visible = selected.includes(column.key);
    if (visible !== column.visible) emit("column-change", column.key, visible);
  });
}
</script>

<style scoped lang="scss">
.table-toolbar {
  padding: 14px 16px;
  border-bottom: 1px solid var(--card-border);

  &,
  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  &__actions {
    margin-left: auto;
  }

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }

  :deep(.el-input.table-toolbar__search) {
    width: 212px;
  }

  &__columns-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 4px;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  :deep(.el-checkbox-group) {
    display: flex;
    flex-direction: column;
  }
}
</style>
