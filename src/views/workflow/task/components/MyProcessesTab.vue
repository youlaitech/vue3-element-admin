<template>
  <div>
    <SearchForm ref="searchFormRef" :model="params" @search="handleQuery" @reset="handleResetQuery">
      <el-form-item label="关键字" prop="keywords">
        <el-input v-model="params.keywords" placeholder="流程名称" clearable />
      </el-form-item>
    </SearchForm>

    <el-card ref="tableWrapperRef" class="page-content page-content--flush" shadow="never">
      <TableToolbar :loading="loading" @refresh="fetchData" @toggle-fullscreen="toggleFullscreen" />

      <div class="page-table-wrapper">
        <el-table
          v-loading="loading"
          highlight-current-row
          :data="list"
          class="page-table"
          border
          height="100%"
        >
          <el-table-column
            label="流程名称"
            prop="processName"
            min-width="140"
            show-overflow-tooltip
          />
          <el-table-column
            label="流程标识"
            prop="processDefinitionKey"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column label="状态" width="90" align="center">
            <template #default="scope">
              <el-tag :type="statusOptions[(scope.row as WorkflowInstanceItem).status].tag">
                {{ statusOptions[(scope.row as WorkflowInstanceItem).status].label }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="发起时间" prop="startTime" width="170" align="center" />
          <el-table-column label="结束时间" width="170" align="center">
            <template #default="scope">
              {{ (scope.row as WorkflowInstanceItem).endTime || "-" }}
            </template>
          </el-table-column>
          <el-table-column
            label="终止原因"
            prop="deleteReason"
            min-width="120"
            show-overflow-tooltip
          />
          <el-table-column fixed="right" label="操作" align="center" width="200">
            <template #default="scope">
              <el-button
                type="primary"
                link
                size="small"
                @click.stop="openDetail((scope.row as WorkflowInstanceItem).id)"
              >
                详情
              </el-button>
              <el-button
                v-if="(scope.row as WorkflowInstanceItem).status === 'running'"
                type="warning"
                link
                size="small"
                @click.stop="handleCancel((scope.row as WorkflowInstanceItem).id)"
              >
                撤销
              </el-button>
              <el-button
                v-if="(scope.row as WorkflowInstanceItem).status === 'running'"
                v-hasPerm="['workflow:instance:terminate']"
                type="danger"
                link
                size="small"
                @click.stop="handleTerminate((scope.row as WorkflowInstanceItem).id)"
              >
                终止
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <Pagination
        v-if="total > 0"
        v-model:current-page="params.pageNum"
        v-model:page-size="params.pageSize"
        :total="total"
        @change="fetchData"
      />
    </el-card>

    <!-- 实例详情抽屉：表单数据 / 审批流程（走向+记录融合）/ 流程图 -->
    <InstanceDetailDrawer ref="detailDrawerRef" />
  </div>
</template>

<script setup lang="ts">
import { useFullscreen } from "@vueuse/core";

import SearchForm from "@/components/SearchForm/index.vue";
import TableToolbar from "@/components/TableToolbar/index.vue";

import WorkflowAPI from "@/api/workflow";
import type { InstanceStatus, WorkflowInstanceItem, WorkflowInstanceQuery } from "@/api/workflow";
import { usePageTable } from "@/composables";
import InstanceDetailDrawer from "../../components/InstanceDetailDrawer.vue";

defineOptions({
  name: "MyProcessesTab",
});

const tableWrapperRef = ref<HTMLElement | null>(null);
const { toggle: toggleFullscreen } = useFullscreen(tableWrapperRef);

const searchFormRef = ref<InstanceType<typeof SearchForm>>();

const statusOptions: Record<
  InstanceStatus,
  { label: string; tag: "primary" | "success" | "danger" }
> = {
  running: { label: "运行中", tag: "primary" },
  finished: { label: "已完成", tag: "success" },
  terminated: { label: "已终止", tag: "danger" },
};

const { loading, list, total, params, fetchData, handleQuery, handleResetQuery } = usePageTable<
  WorkflowInstanceItem,
  WorkflowInstanceQuery
>({
  initialParams: {
    pageNum: 1,
    pageSize: 10,
    keywords: "",
  },
  request: WorkflowAPI.instance.getPage,
  onBeforeReset: () => searchFormRef.value?.resetFields(),
});

/**
 * 暴露刷新能力：审批中心页签切换时父组件调用
 */
defineExpose({ fetchData });

// 实例详情抽屉
const detailDrawerRef = ref<InstanceType<typeof InstanceDetailDrawer>>();

/**
 * 打开实例详情抽屉
 *
 * @param instanceId 流程实例 ID
 */
function openDetail(instanceId: string): void {
  detailDrawerRef.value?.open(instanceId);
}

/**
 * 撤销运行中的流程（仅发起人）
 *
 * @param instanceId 流程实例 ID
 */
async function handleCancel(instanceId: string): Promise<void> {
  try {
    await ElMessageBox.confirm("撤销后流程终止且不可恢复，确定撤销?", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    ElMessage.info("已取消撤销");
    return;
  }
  await WorkflowAPI.instance.cancel(instanceId);
  ElMessage.success("撤销成功");
  void fetchData();
}

/**
 * 终止运行中的流程（管理员）
 *
 * @param instanceId 流程实例 ID
 */
async function handleTerminate(instanceId: string): Promise<void> {
  let reason: string;
  try {
    const { value } = await ElMessageBox.prompt("请输入终止原因", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputPlaceholder: "终止原因将记录在流程历史中",
      inputValidator: (input: string) => !!input?.trim() || "请输入终止原因",
      type: "warning",
    });
    reason = value.trim();
  } catch {
    ElMessage.info("已取消终止");
    return;
  }
  await WorkflowAPI.instance.terminate(instanceId, reason);
  ElMessage.success("终止成功");
  void fetchData();
}

onMounted(() => {
  void handleQuery();
});
</script>
