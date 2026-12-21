<template>
  <div class="page-container">
    <SearchForm
      ref="searchFormRef"
      :model="queryParams"
      @search="handleQuery"
      @reset="handleResetQuery"
    >
      <el-form-item prop="keywords">
        <el-input
          v-model="queryParams.keywords"
          placeholder="搜索部门名称"
          aria-label="搜索部门名称"
          :prefix-icon="Search"
          clearable
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="w-field-sm" placeholder="全部" clearable>
          <el-option :value="CommonStatus.ENABLED" label="正常" />
          <el-option :value="CommonStatus.DISABLED" label="禁用" />
        </el-select>
      </el-form-item>
    </SearchForm>
    <el-card ref="pageContentRef" class="page-content page-content--flush" shadow="never">
      <TableToolbar :loading="loading" @refresh="handleQuery" @toggle-fullscreen="toggleFullscreen">
        <el-button
          v-if="hasSelection"
          v-hasPerm="['sys:dept:delete']"
          type="danger"
          plain
          @click="handleDelete()"
        >
          批量删除 ({{ selectedIds.length }})
        </el-button>
        <el-button
          v-hasPerm="['sys:dept:create']"
          :icon="Plus"
          type="primary"
          @click="openDialog()"
        >
          新增部门
        </el-button>

        <template #actions>
          <el-tooltip :content="expandAll ? '折叠全部' : '展开全部'" placement="top">
            <el-button
              class="icon-btn"
              :aria-label="expandAll ? '折叠全部' : '展开全部'"
              @click="toggleExpandAll"
            >
              <span v-if="expandAll" class="i-svg:checkbox-indeterminate" />
              <span v-else class="i-svg:add-box" />
            </el-button>
          </el-tooltip>
        </template>
      </TableToolbar>
      <div class="page-table-wrapper">
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="list"
          class="page-table"
          row-key="id"
          :default-expand-all="expandAll"
          border
          height="100%"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column prop="name" label="部门名称" min-width="200" />
          <el-table-column prop="code" label="部门编号" width="200" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.status === CommonStatus.ENABLED" type="success">正常</el-tag>
              <el-tag v-else type="info">禁用</el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="sort" label="排序" width="100" />

          <el-table-column label="操作" fixed="right" align="left" width="200">
            <template #default="scope">
              <el-button
                v-hasPerm="['sys:dept:create']"
                type="primary"
                link
                size="small"
                @click.stop="openDialog(scope.row.id, undefined)"
              >
                新增
              </el-button>
              <el-button
                v-hasPerm="['sys:dept:update']"
                type="primary"
                link
                size="small"
                @click.stop="openDialog(scope.row.parentId, scope.row.id)"
              >
                编辑
              </el-button>
              <el-button
                v-hasPerm="['sys:dept:delete']"
                type="danger"
                link
                size="small"
                @click.stop="handleDelete(scope.row.id)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-dialog
      v-model="dialogState.visible"
      :title="dialogState.title"
      width="600px"
      @closed="closeDialog"
    >
      <el-form ref="deptFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="上级部门" prop="parentId">
          <el-tree-select
            v-model="formData.parentId"
            placeholder="选择上级部门"
            :data="deptOptions"
            filterable
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="部门编号" prop="code">
          <el-input v-model="formData.code" placeholder="请输入部门编码" />
        </el-form-item>
        <el-form-item label="显示排序" prop="sort">
          <el-input-number
            v-model="formData.sort"
            class="w-field-sm"
            controls-position="right"
            :min="0"
          />
        </el-form-item>
        <el-form-item label="部门状态">
          <el-radio-group v-model="formData.status">
            <el-radio :value="CommonStatus.ENABLED">正常</el-radio>
            <el-radio :value="CommonStatus.DISABLED">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="isSaving" @click="handleSubmit">确定</el-button>
          <el-button @click="closeDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Plus, Search } from "@element-plus/icons-vue";
import SearchForm from "@/components/SearchForm/index.vue";
import TableToolbar from "@/components/TableToolbar/index.vue";
import type { FormInstance, FormRules, TableInstance } from "element-plus";

import DeptAPI from "@/api/system/dept";
import type { DeptForm, DeptItem, DeptQuery } from "@/api/system/dept";
import type { OptionItem } from "@/api/common";
import { useTableSelection } from "@/composables";
import { CommonStatus } from "@/enums";

defineOptions({
  name: "Dept",
  inheritAttrs: false,
});

const pageContentRef = ref<HTMLElement | null>(null);
const { toggle: toggleFullscreen } = useFullscreen(pageContentRef);

const searchFormRef = ref<InstanceType<typeof SearchForm>>();
const deptFormRef = ref<FormInstance>();
const tableRef = ref<TableInstance>();
// 是否展开全部部门层级，默认展开
const expandAll = ref(true);

const loading = ref(false);
const list = ref<DeptItem[]>([]);
const queryParams = reactive<DeptQuery>({
  keywords: "",
  status: undefined,
});

const { selectedIds, hasSelection, handleSelectionChange } = useTableSelection<DeptItem>();

const dialogState = reactive({
  title: "",
  visible: false,
});

const deptOptions = ref<OptionItem[]>([]);

const initialFormData: DeptForm = {
  status: CommonStatus.ENABLED,
  parentId: "0",
  sort: 1,
};

const formData = reactive<DeptForm>({ ...initialFormData });

const rules: FormRules<DeptForm> = {
  parentId: [{ required: true, message: "上级部门不能为空", trigger: "change" }],
  name: [{ required: true, message: "部门名称不能为空", trigger: "blur" }],
  code: [{ required: true, message: "部门编号不能为空", trigger: "blur" }],
  sort: [{ required: true, message: "显示排序不能为空", trigger: "blur" }],
};

/**
 * 拉取部门列表数据（一次性返回全量树）
 */
async function fetchData(): Promise<void> {
  loading.value = true;
  try {
    list.value = await DeptAPI.getList(queryParams);
  } finally {
    loading.value = false;
  }
}

/**
 * 展开/折叠全部部门层级
 */
function toggleExpandAll(): void {
  expandAll.value = !expandAll.value;
  applyExpansion();
}

/**
 * 按当前开关应用展开状态，逐级下发到所有部门节点
 */
function applyExpansion(): void {
  /**
   * 递归展开树节点
   */
  const walk = (rows: DeptItem[]): void => {
    rows.forEach((row) => {
      if (!row.children?.length) return;

      tableRef.value?.toggleRowExpansion(row, expandAll.value);
      walk(row.children);
    });
  };

  walk(list.value);
}

/**
 * 按当前筛选条件重新查询
 */
function handleQuery(): void {
  void fetchData();
}

/**
 * 重置搜索表单后重新查询
 */
function handleResetQuery(): void {
  searchFormRef.value?.resetFields();
  void fetchData();
}

/**
 * 重置表单数据和验证状态
 */
function resetForm(): void {
  deptFormRef.value?.resetFields();
  deptFormRef.value?.clearValidate();
  Object.keys(formData).forEach((key) => {
    delete (formData as Record<string, unknown>)[key];
  });
  Object.assign(formData, initialFormData);
}

/**
 * 打开新增/编辑部门弹窗
 *
 * @param parentId 父部门 ID（新增子部门时传入）
 * @param deptId 部门 ID（编辑时传入）
 */
async function openDialog(parentId?: string, deptId?: string): Promise<void> {
  const data = await DeptAPI.getOptions();
  deptOptions.value = [
    {
      value: "0",
      label: "顶级部门",
      children: data,
    },
  ];

  resetForm();
  if (deptId) {
    dialogState.title = "修改部门";
    const form = await DeptAPI.getFormData(deptId);
    Object.assign(formData, form);
  } else {
    dialogState.title = "新增部门";
    formData.parentId = parentId || "0";
  }
  dialogState.visible = true;
}

const isSaving = ref(false);

/**
 * 校验并提交部门表单
 */
async function handleSubmit(): Promise<void> {
  if (isSaving.value) return;

  isSaving.value = true;
  try {
    const valid = await deptFormRef.value?.validate().catch(() => false);
    if (!valid) return;

    const deptId = formData.id;
    if (deptId) {
      await DeptAPI.update(deptId, formData);
      ElMessage.success("修改成功");
    } else {
      await DeptAPI.create(formData);
      ElMessage.success("新增成功");
    }
    closeDialog();
    void fetchData();
  } finally {
    isSaving.value = false;
  }
}

/**
 * 删除单个或批量部门
 *
 * @param deptId 指定时删除单个部门；不指定时删除表格勾选项
 */
async function handleDelete(deptId?: string): Promise<void> {
  const deptIds = deptId ?? selectedIds.value.join(",");
  if (!deptIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  try {
    await ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    ElMessage.info("已取消删除");
    return;
  }

  loading.value = true;
  try {
    await DeptAPI.deleteByIds(deptIds);
    ElMessage.success("删除成功");
    handleResetQuery();
  } finally {
    loading.value = false;
  }
}

/**
 * 关闭弹窗并重置表单
 */
function closeDialog(): void {
  dialogState.visible = false;
  resetForm();
}

onMounted(() => {
  void fetchData();
});
</script>
