<!-- 用户管理 -->
<template>
  <div class="page-container page-container--split">
    <aside class="page-aside" :class="{ 'is-collapsed': isDeptTreeCollapsed }">
      <div class="page-aside__inner" :inert="isDeptTreeCollapsed">
        <UserDeptTree v-model="params.deptId" @node-click="handleQuery" />
      </div>
      <button
        class="page-aside__toggle"
        :aria-expanded="!isDeptTreeCollapsed"
        :aria-label="isDeptTreeCollapsed ? '展开部门树' : '收起部门树'"
        @click="isDeptTreeCollapsed = !isDeptTreeCollapsed"
      >
        <el-icon :size="14">
          <ArrowLeft v-if="!isDeptTreeCollapsed" />
          <ArrowRight v-else />
        </el-icon>
      </button>
    </aside>

    <div class="page-main">
      <SearchForm
        ref="searchFormRef"
        :model="searchModel"
        @search="handleQuery"
        @reset="handleResetQuery"
      >
        <el-form-item prop="keywords">
          <el-input
            v-model="searchModel.keywords"
            placeholder="用户名 / 昵称 / 手机号"
            aria-label="关键词"
            :prefix-icon="Search"
            clearable
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select
            v-model="searchModel.status"
            class="w-field-sm"
            aria-label="状态"
            placeholder="全部"
            clearable
          >
            <el-option label="正常" :value="CommonStatus.ENABLED" />
            <el-option label="禁用" :value="CommonStatus.DISABLED" />
          </el-select>
        </el-form-item>
        <template #more>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="searchModel.createTime"
              class="w-field-lg"
              :editable="false"
              type="daterange"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </template>
      </SearchForm>
      <el-card ref="pageContentRef" class="page-content page-content--flush" shadow="never">
        <TableToolbar :loading="loading" @refresh="fetchData" @toggle-fullscreen="toggleFullscreen">
          <el-button
            v-if="hasSelection"
            v-hasPerm="['sys:user:delete']"
            type="danger"
            plain
            @click="handleDelete()"
          >
            批量删除 ({{ selectedIds.length }})
          </el-button>
          <el-button
            v-hasPerm="['sys:user:create']"
            :icon="Plus"
            type="primary"
            @click="handleCreate"
          >
            新增用户
          </el-button>

          <el-button v-hasPerm="['sys:user:import']" :icon="Upload" @click="openImportDialog">
            导入
          </el-button>
          <el-button
            v-hasPerm="['sys:user:export']"
            :icon="Download"
            :loading="exporting"
            @click="handleExport"
          >
            导出
          </el-button>
        </TableToolbar>
        <div class="page-table-wrapper">
          <el-table
            v-loading="loading"
            class="page-table user-table"
            :data="list"
            height="100%"
            border
            highlight-current-row
            row-key="id"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="42" fixed="left" align="center" />
            <el-table-column label="昵称" min-width="156" fixed="left">
              <template #default="scope">
                <div class="cell-main">
                  <el-avatar
                    v-if="scope.row.avatar"
                    class="cell-main__avatar"
                    :src="scope.row.avatar"
                    :size="32"
                  />
                  <span v-else class="user-avatar-fallback">
                    {{ getAvatarText(scope.row) }}
                  </span>
                  <span class="cell-main__text">
                    <span class="cell-main__title">{{ scope.row.nickname || "—" }}</span>
                    <span class="cell-main__sub">{{ scope.row.username }}</span>
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" width="76">
              <template #default="scope">
                <el-tag :type="isAccountEnabled(scope.row) ? 'success' : 'info'" size="small" round>
                  {{ isAccountEnabled(scope.row) ? "正常" : "禁用" }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="性别" align="center" width="64">
              <template #default="scope">
                {{ getGenderText(scope.row) }}
              </template>
            </el-table-column>
            <el-table-column
              label="部门"
              min-width="96"
              prop="deptName"
              show-overflow-tooltip
              :formatter="formatOptionalText"
            />
            <el-table-column
              label="角色"
              prop="roleNames"
              min-width="100"
              show-overflow-tooltip
              :formatter="formatOptionalText"
            />
            <el-table-column
              label="手机号码"
              prop="mobile"
              width="128"
              show-overflow-tooltip
              :formatter="formatOptionalText"
            />
            <el-table-column
              label="邮箱"
              prop="email"
              min-width="180"
              show-overflow-tooltip
              :formatter="formatOptionalText"
            />
            <el-table-column
              label="创建时间"
              prop="createTime"
              width="176"
              show-overflow-tooltip
              :formatter="formatOptionalText"
            />
            <el-table-column label="操作" fixed="right" width="116" align="center">
              <template #default="scope">
                <div class="row-actions">
                  <el-button
                    v-hasPerm="['sys:user:update']"
                    link
                    size="small"
                    @click="handleEdit(scope.row.id)"
                  >
                    编辑
                  </el-button>
                  <el-dropdown
                    v-if="hasPerm(['sys:user:reset-password', 'sys:user:delete'])"
                    trigger="click"
                  >
                    <el-button text size="small" aria-label="更多用户操作" :icon="MoreFilled" />
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item
                          v-if="hasPerm('sys:user:reset-password')"
                          @click="openResetPasswordDialog(scope.row.id)"
                        >
                          重置密码
                        </el-dropdown-item>
                        <el-dropdown-item
                          v-if="hasPerm('sys:user:delete')"
                          @click="handleDelete(scope.row.id)"
                        >
                          <el-text type="danger">删除用户</el-text>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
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
    </div>

    <!-- 用户表单 -->
    <el-drawer
      v-model="dialogState.visible"
      :title="dialogState.title"
      size="min(90vw, 600px)"
      @close="closeDialog"
    >
      <el-form
        ref="userFormRef"
        :model="formData"
        :rules="rules"
        class="user-form"
        label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="formData.username"
            :readonly="!!formData.id"
            placeholder="请输入用户名"
          />
        </el-form-item>

        <el-form-item label="用户昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入用户昵称" />
        </el-form-item>

        <el-form-item label="所属部门" prop="deptId">
          <el-tree-select
            v-model="formData.deptId"
            placeholder="请选择所属部门"
            :data="deptOptions"
            filterable
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <DictSelect v-model="formData.gender" code="gender" />
        </el-form-item>

        <el-form-item label="角色" class="user-form__roles" prop="roleIds">
          <el-select v-model="formData.roleIds" multiple placeholder="请选择">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="手机号码" prop="mobile">
          <el-input v-model="formData.mobile" placeholder="请输入手机号码" maxlength="11" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" maxlength="50" />
        </el-form-item>

        <el-form-item label="账号状态" prop="status">
          <el-switch
            v-model="formData.status"
            inline-prompt
            active-text="正常"
            inactive-text="禁用"
            :active-value="CommonStatus.ENABLED"
            :inactive-value="CommonStatus.DISABLED"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
          <el-button @click="closeDialog">取消</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 重置密码 -->
    <el-dialog
      v-model="resetPasswordDialogState.visible"
      title="重置密码"
      :width="resetPasswordDialogWidth"
      @closed="clearResetPasswordState"
    >
      <div class="mb-4">
        用户：{{ resetPasswordDialogState.nickname || resetPasswordDialogState.username || "—" }}
        <span v-if="resetPasswordDialogState.nickname && resetPasswordDialogState.username">
          （{{ resetPasswordDialogState.username }}）
        </span>
      </div>

      <el-form
        ref="resetPasswordFormRef"
        :model="resetPasswordForm"
        :rules="resetPasswordRules"
        label-position="top"
      >
        <el-form-item label="新密码" prop="password">
          <el-input
            v-model="resetPasswordForm.password"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="请输入新密码"
            @keyup.enter="handleResetPasswordSubmit"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            :loading="resetPasswordSubmitting"
            @click="handleResetPasswordSubmit"
          >
            确定
          </el-button>
          <el-button @click="closeResetPasswordDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 用户导入 -->
    <UserImportDialog v-model="importDialogVisible" @import-success="handleQuery()" />
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  Download,
  MoreFilled,
  Plus,
  Search,
  Upload,
} from "@element-plus/icons-vue";
import SearchForm from "@/components/SearchForm/index.vue";
import TableToolbar from "@/components/TableToolbar/index.vue";
import type { FormInstance, FormRules } from "element-plus";

import UserAPI from "@/api/system/user";
import DeptAPI from "@/api/system/dept";
import RoleAPI from "@/api/system/role";
import type { UserForm, UserItem, UserQuery } from "@/api/system/user";
import type { OptionItem } from "@/api/common";
import { useAppStore, useUserStore } from "@/stores";
import { usePageTable, useTableSelection } from "@/composables";
import { CommonStatus, DeviceEnum, UserGender } from "@/enums";
import { downloadFile } from "@/utils";
import { hasPerm } from "@/utils/permission";
import UserDeptTree from "./components/UserDeptTree.vue";
import UserImportDialog from "./components/UserImportDialog.vue";

defineOptions({
  name: "User",
  inheritAttrs: false,
});

const appStore = useAppStore();
const userStore = useUserStore();

const isDeptTreeCollapsed = ref(false);
const pageContentRef = ref<HTMLElement | null>(null);
const { toggle: toggleFullscreen } = useFullscreen(pageContentRef);

const searchFormRef = ref<InstanceType<typeof SearchForm>>();
const userFormRef = ref<FormInstance>();
const resetPasswordFormRef = ref<FormInstance>();

const searchModel = reactive<Pick<UserQuery, "keywords" | "status" | "createTime">>({
  keywords: "",
  status: undefined,
  createTime: undefined,
});

const {
  loading,
  list,
  total,
  params,
  fetchData,
  handleQuery: fetchQuery,
  handleResetQuery,
} = usePageTable<UserItem, UserQuery>({
  initialParams: {
    pageNum: 1,
    pageSize: 10,
  },
  request: UserAPI.getPage,
  onBeforeReset: () => searchFormRef.value?.resetFields(),
});

/**
 * 将搜索表单的值写入查询条件
 */
function applySearchParams(): void {
  params.keywords = searchModel.keywords || undefined;
  params.status = searchModel.status;
  params.createTime = searchModel.createTime;
}

/**
 * 应用搜索表单条件并从第一页查询
 */
function handleQuery(): Promise<void> {
  applySearchParams();
  return fetchQuery();
}

const { selectedIds, hasSelection, handleSelectionChange } = useTableSelection<UserItem>();

const dialogState = reactive({
  visible: false,
  title: "",
});

const importDialogVisible = ref(false);
const exporting = ref(false);
const submitting = ref(false);
const resetPasswordSubmitting = ref(false);

const initialFormData: UserForm = {
  status: CommonStatus.ENABLED,
};

const formData = reactive<UserForm>({ ...initialFormData });

type ResetPasswordForm = {
  password: string;
};

const resetPasswordDialogState = reactive({
  visible: false,
  userId: "",
  username: "",
  nickname: "",
});

const resetPasswordForm = reactive<ResetPasswordForm>({
  password: "",
});

const deptOptions = ref<OptionItem[]>([]);
const roleOptions = ref<OptionItem[]>([]);

const resetPasswordDialogWidth = computed(() =>
  appStore.device === DeviceEnum.DESKTOP ? "420px" : "90%",
);

const rules: FormRules<UserForm> = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  nickname: [{ required: true, message: "请输入用户昵称", trigger: "blur" }],
  deptId: [{ required: true, message: "请选择所属部门", trigger: "change" }],
  roleIds: [{ required: true, message: "请选择用户角色", trigger: "change" }],
  email: [{ type: "email", message: "请输入正确的邮箱地址", trigger: "blur" }],
  mobile: [{ pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }],
};

const resetPasswordRules: FormRules<ResetPasswordForm> = {
  password: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度为 6 至 20 位", trigger: "blur" },
  ],
};

/**
 * 取昵称/用户名首字母作为头像占位文本
 */
function getAvatarText(row: Partial<UserItem>): string {
  const text = row.nickname || row.username || "?";
  return text.slice(0, 1).toUpperCase();
}

/**
 * 账号是否启用
 */
function isAccountEnabled(row: Partial<UserItem>): boolean {
  return row.status === CommonStatus.ENABLED;
}

function formatOptionalText(_row: UserItem, _column: unknown, value?: string) {
  return value || "—";
}

/**
 * 性别展示文本，未知性别显示占位符
 */
function getGenderText(row: Partial<UserItem>): string {
  if (row.gender === UserGender.MALE) return "男";
  return row.gender === UserGender.FEMALE ? "女" : "—";
}

/**
 * 加载表单所需的下拉选项（角色 + 部门），并行请求
 */
async function loadFormOptions(): Promise<void> {
  [roleOptions.value, deptOptions.value] = await Promise.all([
    RoleAPI.getOptions(),
    DeptAPI.getOptions(),
  ]);
}

function openDialog(): void {
  dialogState.visible = true;
}

// 关闭用户表单抽屉时清空表单状态
function closeDialog(): void {
  dialogState.visible = false;
  resetForm();
}

/**
 * 重置表单数据和验证状态
 */
function resetForm(): void {
  userFormRef.value?.resetFields();
  userFormRef.value?.clearValidate();
  Object.keys(formData).forEach((key) => {
    delete (formData as Record<string, unknown>)[key];
  });
  Object.assign(formData, initialFormData);
}

async function handleCreate(): Promise<void> {
  dialogState.title = "新增用户";
  await loadFormOptions();
  openDialog();
}

async function handleEdit(id: string): Promise<void> {
  dialogState.title = "修改用户";
  await loadFormOptions();
  const data = await UserAPI.getFormData(id);
  Object.assign(formData, data);
  openDialog();
}

/**
 * 校验并提交用户资料
 */
const handleSubmit = useDebounceFn(async () => {
  const valid = await userFormRef.value?.validate().catch(() => false);
  if (!valid) return;

  submitting.value = true;
  try {
    if (formData.id) {
      await UserAPI.update(formData.id, formData);
      ElMessage.success("修改用户成功");
    } else {
      await UserAPI.create(formData);
      ElMessage.success("新增用户成功");
    }
    closeDialog();
    void fetchData();
  } finally {
    submitting.value = false;
  }
}, 300);

/**
 * 删除用户，当前登录用户不可删除
 *
 * @param id 指定时删除单个用户，不指定时删除表格勾选项
 */
async function handleDelete(id?: string): Promise<void> {
  const userIds = id ?? selectedIds.value.join(",");
  if (!userIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  // 防止删除当前登录用户
  const currentUserId = userStore.userInfo?.userId;
  if (currentUserId) {
    const isCurrentUserInList = id
      ? id === currentUserId
      : selectedIds.value.some((selectedId) => String(selectedId) === currentUserId);
    if (isCurrentUserInList) {
      ElMessage.error("不能删除当前登录用户");
      return;
    }
  }

  try {
    await ElMessageBox.confirm("确认删除选中的用户吗？", "警告", {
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
    await UserAPI.deleteByIds(userIds);
    ElMessage.success("删除成功");
    void fetchData();
  } finally {
    loading.value = false;
  }
}

/**
 * 导出当前已应用查询条件下的用户列表
 */
async function handleExport(): Promise<void> {
  if (exporting.value) return;
  exporting.value = true;
  try {
    const { keywords, status, deptId, createTime } = params;
    const response = await UserAPI.export({ keywords, status, deptId, createTime });
    downloadFile(response);
    ElMessage.success("导出成功");
  } finally {
    exporting.value = false;
  }
}

function openImportDialog(): void {
  importDialogVisible.value = true;
}

/**
 * 打开重置密码弹窗
 */
function openResetPasswordDialog(userId: string): void {
  const row = list.value.find((user) => user.id === userId);
  if (!row) return;

  resetPasswordDialogState.userId = row.id;
  resetPasswordDialogState.username = row.username ?? "";
  resetPasswordDialogState.nickname = row.nickname ?? "";
  resetPasswordDialogState.visible = true;

  void nextTick(() => {
    resetPasswordFormRef.value?.clearValidate();
  });
}

/**
 * 关闭重置密码弹窗
 */
function closeResetPasswordDialog(): void {
  resetPasswordDialogState.visible = false;
}

/**
 * 清理重置密码表单和弹窗状态
 */
function clearResetPasswordState(): void {
  resetPasswordFormRef.value?.resetFields();
  resetPasswordFormRef.value?.clearValidate();
  resetPasswordForm.password = "";
  resetPasswordDialogState.userId = "";
  resetPasswordDialogState.username = "";
  resetPasswordDialogState.nickname = "";
}

/**
 * 校验并提交密码重置
 */
const handleResetPasswordSubmit = useDebounceFn(async () => {
  const valid = await resetPasswordFormRef.value?.validate().catch(() => false);
  if (!valid || !resetPasswordDialogState.userId) return;

  resetPasswordSubmitting.value = true;
  try {
    await UserAPI.resetPassword(resetPasswordDialogState.userId, resetPasswordForm.password);
    ElMessage.success("密码重置成功");
    closeResetPasswordDialog();
  } finally {
    resetPasswordSubmitting.value = false;
  }
}, 300);

onMounted(() => {
  void handleQuery();
});
</script>

<style lang="scss" scoped>
.user-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 20px;

  &__roles {
    grid-column: 1 / -1;
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

.user-avatar-fallback {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 50%;
}
</style>
