<template>
  <el-card class="search-form" shadow="never">
    <el-form
      ref="formRef"
      :model="model as Record<string, unknown>"
      :inline="true"
      @submit.prevent="emit('search')"
    >
      <div class="search-form__fields">
        <slot />
        <div
          v-if="$slots.more"
          :id="moreId"
          class="search-form__more"
          :class="{ 'is-hidden': !expanded }"
        >
          <slot name="more" />
        </div>
      </div>
      <el-form-item class="search-form__actions">
        <el-button type="primary" native-type="submit" :icon="Search">查询</el-button>
        <el-button :icon="Refresh" @click="emit('reset')">重置</el-button>
        <el-button
          v-if="overflow"
          text
          type="primary"
          :icon="expanded ? ArrowUp : ArrowDown"
          :aria-expanded="expanded"
          :aria-controls="moreId"
          @click="expanded = !expanded"
        >
          {{ expandText }}
        </el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, Refresh, Search } from "@element-plus/icons-vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import type { FormInstance } from "element-plus";

const props = defineProps<{ model: object }>();
const emit = defineEmits<{ search: []; reset: [] }>();
const formRef = ref<FormInstance>();
const expanded = ref(true);
const overflow = ref(false);
const hiddenActiveCount = ref(0);
const moreId = useId();
const expandText = computed(() => {
  if (expanded.value) return "收起";
  return hiddenActiveCount.value > 0 ? `展开 (${hiddenActiveCount.value})` : "展开";
});

/**
 * 表单项是否填有参与查询的值
 */
function isFilled(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * 统计折叠区内已填写的字段数量
 */
function updateHiddenActiveCount(): void {
  const root = formRef.value?.$el as HTMLElement | undefined;
  const fields =
    (formRef.value as (FormInstance & { fields?: Array<{ fieldValue?: unknown }> }) | undefined)
      ?.fields ?? [];
  const moreCount = root?.querySelectorAll(".search-form__more .el-form-item").length ?? 0;
  const hiddenFields = moreCount > 0 ? fields.slice(-moreCount) : [];
  hiddenActiveCount.value = hiddenFields.filter((field) => isFilled(field.fieldValue)).length;
}

/**
 * 量出更多字段是否换到第二行，收起态量不准，所以先展开再量
 */
function measure(): void {
  const root = formRef.value?.$el as HTMLElement | undefined;
  if (!root) return;

  const first = root.querySelector<HTMLElement>(".el-form-item");
  if (!first) return;

  // 同行项垂直居中，顶部偏差不超过首项半高；换行后顶部至少落到首行底部之下
  const firstRect = first.getBoundingClientRect();
  const moreItems = root.querySelectorAll<HTMLElement>(".search-form__more .el-form-item");
  overflow.value = Array.from(moreItems).some(
    (item) => item.getBoundingClientRect().top - firstRect.top > firstRect.height / 2,
  );
  expanded.value = !overflow.value;
  updateHiddenActiveCount();
}

let observer: ResizeObserver | undefined;
let measuredWidth = -1;

onMounted(() => {
  measure();

  const root = formRef.value?.$el as HTMLElement | undefined;
  if (!root) return;
  measuredWidth = root.getBoundingClientRect().width;

  observer = new ResizeObserver((entries) => {
    // 只跟随宽度变化，展开/收起引起的高度变化不重测
    const width = entries[0]?.contentRect.width ?? 0;
    if (width === measuredWidth) return;

    measuredWidth = width;
    // 收起态量不准，先展开再量
    expanded.value = true;
    void nextTick(measure);
  });
  observer.observe(root);
});

watch(() => props.model, updateHiddenActiveCount, { deep: true });

onBeforeUnmount(() => observer?.disconnect());

/**
 * 重置表单字段与校验状态
 */
function resetFields(): void {
  formRef.value?.resetFields();
  void nextTick(updateHiddenActiveCount);
}

defineExpose({ resetFields });
</script>

<style scoped lang="scss">
.search-form {
  flex-shrink: 0;

  // 无边框搜索区：直接坐在画布上
  &.el-card {
    background: transparent;
    border: 0;
    box-shadow: none;
  }

  :deep(.el-card__body) {
    padding: 0;
  }

  :deep(.el-form--inline) {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  :deep(.el-form-item) {
    margin: 0;
  }

  :deep(.el-form-item__label) {
    padding-right: 8px;
  }

  :deep(.el-form-item__content) {
    gap: 8px;
  }

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }

  :deep(.el-input) {
    width: 212px;
  }
}

// 不生成布局盒，字段与操作项同级参与表单排布
.search-form__fields,
.search-form__more {
  display: contents;
}

.search-form__more.is-hidden {
  display: none;
}
</style>
