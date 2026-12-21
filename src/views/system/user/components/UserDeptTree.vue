<template>
  <el-card shadow="never" class="dept-card">
    <el-input v-model="deptName" aria-label="搜索部门" placeholder="搜索部门" clearable>
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <el-tree
      ref="deptTreeRef"
      class="dept-card__tree"
      node-key="value"
      :current-node-key="deptId"
      :data="deptList"
      :props="{ children: 'children', label: 'label', disabled: '' }"
      :expand-on-click-node="false"
      :filter-node-method="handleFilter"
      default-expand-all
      @node-click="handleNodeClick"
    />
  </el-card>
</template>

<script setup lang="ts">
import { Search } from "@element-plus/icons-vue";
import DeptAPI from "@/api/system/dept";
import type { OptionItem } from "@/api/common";
import type { TreeInstance, TreeNodeData } from "element-plus";

const deptId = defineModel<string | number>();
const emit = defineEmits<{ "node-click": [] }>();

const deptList = ref<OptionItem[]>();
const deptTreeRef = ref<TreeInstance>();
const deptName = ref("");

watch(deptName, (keyword) => deptTreeRef.value?.filter(keyword));

function handleFilter(value: string, data: TreeNodeData): boolean {
  return String(data.label ?? "").includes(value.trim());
}

function handleNodeClick(data: OptionItem): void {
  deptId.value = data.value;
  emit("node-click");
}

onBeforeMount(async () => {
  deptList.value = await DeptAPI.getOptions();
});
</script>

<style lang="scss" scoped>
.dept-card {
  height: 100%;
  background: transparent;
  border: 0;
  border-radius: inherit;
  box-shadow: none;

  :deep(.el-card__body) {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
    min-height: 0;
    padding: 14px 12px;
  }
}

.dept-card__tree {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;

  :deep(.el-tree-node__content) {
    height: 32px;
  }
}
</style>
