<template>
  <div ref="tableSelectRef" class="table-select" :style="{ width }">
    <el-popover
      :visible="popoverVisible"
      :width="popoverWidth"
      placement="bottom-end"
      v-bind="selectConfig.popover"
      @show="handleShow"
    >
      <template #reference>
        <div @click="popoverVisible = !popoverVisible">
          <slot>
            <el-input
              class="table-select__reference"
              :model-value="text"
              :readonly="true"
              :placeholder="placeholder"
            >
              <template #suffix>
                <el-icon
                  :style="{
                    transform: popoverVisible ? 'rotate(180deg)' : 'rotate(0)',
                    transition: 'transform .5s',
                  }"
                >
                  <ArrowDown />
                </el-icon>
              </template>
            </el-input>
          </slot>
        </div>
      </template>

      <div class="table-select">
        <el-form ref="formRef" :model="queryParams" :inline="true">
          <template v-for="item in selectConfig.formItems" :key="item.prop">
            <el-form-item :label="item.label" :prop="item.prop">
              <template v-if="item.type === 'select'">
                <el-select
                  v-model="queryParams[item.prop] as SelectProps['modelValue']"
                  v-bind="item.attrs"
                >
                  <template v-for="option in item.options" :key="option.value">
                    <el-option :label="option.label" :value="option.value" />
                  </template>
                </el-select>
              </template>

              <template v-else-if="item.type === 'tree-select'">
                <el-tree-select
                  v-model="queryParams[item.prop] as SelectProps['modelValue']"
                  v-bind="item.attrs"
                />
              </template>

              <template v-else-if="item.type === 'date-picker'">
                <el-date-picker
                  v-model="queryParams[item.prop] as DatePickerProps['modelValue']"
                  v-bind="item.attrs"
                />
              </template>

              <template v-else>
                <template v-if="item.attrs?.type === 'number'">
                  <el-input
                    v-model.number="queryParams[item.prop] as number"
                    v-bind="item.attrs"
                    @keyup.enter="handleQuery"
                  />
                </template>
                <template v-else>
                  <el-input
                    v-model="queryParams[item.prop] as string"
                    v-bind="item.attrs"
                    @keyup.enter="handleQuery"
                  />
                </template>
              </template>
            </el-form-item>
          </template>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleQuery">搜索</el-button>
            <el-button :icon="Refresh" @click="handleResetQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="pageData"
          :border="true"
          :max-height="250"
          :row-key="pk"
          :highlight-current-row="true"
          :class="{ 'table-select--single': !isMultiple }"
          @select="handleSelect"
          @select-all="handleSelectAll"
        >
          <template v-for="col in tableColumns" :key="col.prop">
            <template v-if="col.cellType === 'custom'">
              <el-table-column v-bind="col">
                <template #default="scope">
                  <slot :name="col.slotName ?? col.prop" :prop="col.prop" v-bind="scope" />
                </template>
              </el-table-column>
            </template>

            <template v-else>
              <el-table-column v-bind="col" />
            </template>
          </template>
        </el-table>

        <Pagination
          v-if="total > 0"
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :total="total"
          @change="fetchData"
        />
        <div class="table-select__actions">
          <el-button type="primary" size="small" @click="handleConfirm">
            {{ confirmText }}
          </el-button>
          <el-button size="small" @click="handleClear">清空</el-button>
          <el-button size="small" @click="handleClose">关闭</el-button>
        </div>
      </div>
    </el-popover>
  </div>
</template>

<script lang="ts">
import type { PopoverProps } from "element-plus";
import type { PageQuery, PageResult } from "@/api/common";

/**
 * 动态查询字段与固定分页参数
 */
export type SelectQuery = Pick<PageQuery, "pageNum" | "pageSize"> & Record<string, unknown>;

/**
 * 查询参数和返回行类型分别由调用方指定
 */
export interface ISelectConfig<T = SelectQuery, Row extends object = object> {
  /** 宽度 */
  width?: string;
  /** 占位符 */
  placeholder?: string;
  /** popover 组件属性 */
  popover?: Partial<Omit<PopoverProps, "visible" | "v-model:visible">>;
  /**
   * 列表的网络请求函数（需返回 Promise）
   */
  indexAction: (_queryParams: T) => Promise<PageResult<Row>>;
  /** 主键（跨页选择必填，默认为 id） */
  pk?: string;
  /** 是否多选 */
  multiple?: boolean;
  /** 表单项 */
  formItems: Array<{
    /** 组件类型（如 input、select 等） */
    type?: "input" | "select" | "tree-select" | "date-picker";
    /** 标签文本 */
    label: string;
    /** 键名 */
    prop: string;
    /** 组件属性 */
    attrs?: Record<string, unknown>;
    /** 初始值 */
    initialValue?: unknown;
    /** 可选项（适用于 select 组件） */
    options?: { label: string; value: string | number }[];
  }>;
  /** 列选项 */
  tableColumns: Array<{
    type?: "default" | "selection" | "index" | "expand";
    label?: string;
    prop?: string;
    width?: string | number;
    cellType?: string;
    slotName?: string;
    [key: string]: unknown;
  }>;
}
</script>

<script setup lang="ts" generic="TRow extends object">
import { ArrowDown, Refresh, Search } from "@element-plus/icons-vue";
import { ref, shallowRef, computed } from "vue";
import { useResizeObserver } from "@vueuse/core";
import type { DatePickerProps, SelectProps, FormInstance, TableInstance } from "element-plus";
import { usePageTable } from "@/composables/usePageTable";

const props = withDefaults(
  defineProps<{
    selectConfig: ISelectConfig<SelectQuery, TRow>;
    text?: string;
  }>(),
  {
    text: "",
  },
);

const emit = defineEmits<{
  confirmClick: [selection: TRow[]];
}>();

const pk = props.selectConfig.pk ?? "id";
const isMultiple = props.selectConfig.multiple === true;
const width = props.selectConfig.width ?? "100%";
const placeholder = props.selectConfig.placeholder ?? "请选择";
const popoverVisible = ref(false);
const tableSelectRef = ref();
const popoverWidth = ref(width);
useResizeObserver(tableSelectRef, (entries) => {
  popoverWidth.value = `${entries[0].contentRect.width}px`;
});

const formRef = ref<FormInstance>();
const initialParams: SelectQuery = { pageNum: 1, pageSize: 10 };
for (const item of props.selectConfig.formItems) {
  initialParams[item.prop] = item.initialValue ?? "";
}

// 请求使用独立快照，避免查询适配器修改正在编辑的表单。
const {
  params: queryParams,
  list: pageData,
  total,
  loading,
  fetchData,
  handleQuery,
  handleResetQuery,
} = usePageTable<TRow, SelectQuery>({
  initialParams,
  request: (query) => props.selectConfig.indexAction(query),
  onBeforeReset: () => formRef.value?.resetFields(),
});

const tableRef = ref<TableInstance>();
const tableColumns = computed(() =>
  props.selectConfig.tableColumns.map((column) =>
    column.type === "selection" ? { ...column, reserveSelection: true } : column,
  ),
);
const selectedItems = shallowRef<TRow[]>([]);
const confirmText = computed(() => {
  return selectedItems.value.length > 0 ? `已选${selectedItems.value.length}条` : "请选择";
});

// 单选复用选择列，勾选新行时清除跨页保留的旧选项。
function handleSelect(selection: TRow[]) {
  if (isMultiple || selection.length === 0) {
    selectedItems.value = selection;
  } else {
    selectedItems.value = [selection[selection.length - 1]];
    tableRef.value?.clearSelection();
    tableRef.value?.toggleRowSelection(selectedItems.value[0], true);
    tableRef.value?.setCurrentRow(selectedItems.value[0]);
  }
}

function handleSelectAll(selection: TRow[]) {
  if (isMultiple) {
    selectedItems.value = selection;
  }
}

const initialized = ref(false);

async function handleShow(): Promise<void> {
  if (initialized.value || loading.value) return;
  await fetchData();
  initialized.value = true;
}

function handleConfirm() {
  if (selectedItems.value.length === 0) {
    ElMessage.error("请选择数据");
    return;
  }
  popoverVisible.value = false;
  emit("confirmClick", selectedItems.value);
}

function handleClear() {
  tableRef.value?.clearSelection();
  selectedItems.value = [];
}

function handleClose() {
  popoverVisible.value = false;
}
</script>

<style lang="scss" scoped>
.table-select__reference :deep(.el-input__wrapper),
.table-select__reference :deep(.el-input__inner) {
  cursor: pointer;
}

.table-select__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}
// 隐藏全选按钮
.table-select--single :deep(.el-table__header th.el-table__cell:nth-child(1) .el-checkbox) {
  visibility: hidden;
}
</style>
