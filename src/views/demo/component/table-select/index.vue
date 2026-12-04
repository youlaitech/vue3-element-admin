<!-- 列表选择器示例 -->
<template>
  <div class="page-container">
    <el-button
      class="demo-source"
      tag="a"
      href="https://gitee.com/youlaiorg/vue3-element-admin/blob/master/src/views/demo/component/table-select/index.vue"
      target="_blank"
      link
      type="info"
      size="small"
    >
      <el-icon class="demo-source__icon"><Link /></el-icon>
      示例源码
    </el-button>
    <table-select :text="text" :select-config="selectConfig" @confirm-click="handleConfirm">
      <template #status="scope">
        <el-tag :type="scope.row[scope.prop as string] === 1 ? 'success' : 'info'">
          {{ scope.row[scope.prop as string] === 1 ? "启用" : "禁用" }}
        </el-tag>
      </template>
      <template #gender="scope">
        <DictTag v-model="scope.row.gender" code="gender" />
      </template>
    </table-select>
  </div>
</template>

<script setup lang="ts">
import { Link } from "@element-plus/icons-vue";
defineOptions({
  name: "TableSelect",
});

import selectConfig from "./config/select";
import { useDictStore } from "@/stores";
const dictStore = useDictStore();
interface IUser {
  id: string;
  username: string;
  nickname: string;
  mobile: string;
  gender: string;
  avatar: string;
  email: string | null;
  status: number;
  deptName: string;
  roleNames: string;
  createTime: string;
}
const selectedUser = ref<IUser>();
/**
 * 确认选择并回填
 */
function handleConfirm(data: IUser[]) {
  selectedUser.value = data[0];
}
const text = computed(() => {
  const dictData = dictStore.getDictItems("gender");
  const genderLabel = dictData.find(
    (item) => String(item.value) === String(selectedUser.value?.gender),
  )?.label;
  return selectedUser.value
    ? `${selectedUser.value.username} - ${genderLabel} - ${selectedUser.value.deptName}`
    : "";
});
</script>

<style lang="scss" scoped>
.demo-source {
  margin-bottom: 40px;
}

.demo-source__icon {
  margin-right: 4px;
}
</style>
