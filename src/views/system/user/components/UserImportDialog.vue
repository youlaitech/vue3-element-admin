<template>
  <div>
    <el-dialog
      v-model="visible"
      :align-center="true"
      title="导入数据"
      width="600px"
      @close="closeDialog"
    >
      <el-scrollbar max-height="60vh">
        <el-form
          ref="importFormRef"
          class="user-import__form"
          :model="importFormData"
          :rules="importFormRules"
        >
          <el-form-item label="文件" prop="files">
            <el-upload
              ref="uploadRef"
              v-model:file-list="importFormData.files"
              class="w-full"
              accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              :drag="true"
              :limit="1"
              :auto-upload="false"
              :on-exceed="handleFileExceed"
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或
                <em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  格式为 *.xlsx / *.xls，文件不超过1M
                  <el-link
                    type="primary"
                    :icon="Download"
                    underline="never"
                    @click="downloadTemplate"
                  >
                    下载模板
                  </el-link>
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <div class="user-import__footer">
          <el-button v-if="resultData.length > 0" type="primary" @click="showResult">
            错误信息
          </el-button>
          <el-button
            type="primary"
            :disabled="importFormData.files.length === 0"
            @click="handleUpload"
          >
            确定
          </el-button>
          <el-button @click="closeDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="resultVisible" title="导入结果" width="600px">
      <el-alert
        :title="`导入结果：${invalidCount}条无效数据，${validCount}条有效数据`"
        type="warning"
        :closable="false"
      />
      <el-table :data="resultRows" max-height="400">
        <el-table-column align="center" width="100" type="index" label="序号" />
        <el-table-column prop="message" label="错误信息" width="400" />
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeResultDialog">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { UploadUserFile } from "element-plus";
import { Download, UploadFilled } from "@element-plus/icons-vue";
import UserAPI from "@/api/system/user";
import { ApiCodeEnum } from "@/enums/api";
import { downloadFile } from "@/utils/download";

const emit = defineEmits(["import-success"]);

// 弹窗可见状态
const visible = defineModel("modelValue", {
  type: Boolean,
  required: true,
  default: false,
});

// 结果弹窗状态
const resultVisible = ref(false);
const resultData = ref<string[]>([]);
const resultRows = computed(() => resultData.value.map((message) => ({ message })));
const invalidCount = ref(0);
const validCount = ref(0);

// 表单引用
const importFormRef = ref(null);
const uploadRef = ref(null);

// 表单数据
const importFormData = reactive<{
  files: UploadUserFile[];
}>({
  files: [],
});

// 验证规则
const importFormRules = {
  files: [{ required: true, message: "文件不能为空", trigger: "blur" }],
};

watch(visible, (newValue) => {
  if (newValue) {
    resultData.value = [];
    resultVisible.value = false;
    invalidCount.value = 0;
    validCount.value = 0;
  }
});

/**
 * 文件超出个数限制
 */
function handleFileExceed(): void {
  ElMessage.warning("只能上传一个文件");
}

/**
 * 下载导入模板
 */
function downloadTemplate(): void {
  void UserAPI.downloadTemplate().then((response) => {
    downloadFile(response);
  });
}

/**
 * 上传文件
 */
async function handleUpload(): Promise<void> {
  if (!importFormData.files.length) {
    ElMessage.warning("请选择文件");
    return;
  }

  const result = await UserAPI.import(importFormData.files[0].raw as File);
  if (result.code === ApiCodeEnum.SUCCESS && result.invalidCount === 0) {
    ElMessage.success("导入成功，导入数据：" + result.validCount + "条");
    emit("import-success");
    closeDialog();
  } else {
    ElMessage.error("上传失败");
    resultVisible.value = true;
    resultData.value = result.messageList;
    invalidCount.value = result.invalidCount;
    validCount.value = result.validCount;
  }
}

/**
 * 显示错误信息
 */
function showResult(): void {
  resultVisible.value = true;
}

/**
 * 关闭错误信息弹窗
 */
function closeResultDialog(): void {
  resultVisible.value = false;
}

/**
 * 关闭弹窗
 */
function closeDialog(): void {
  importFormData.files.length = 0;
  visible.value = false;
}
</script>

<style lang="scss" scoped>
.user-import__form {
  padding-right: var(--el-dialog-padding-primary);
}

.user-import__footer {
  padding-right: var(--el-dialog-padding-primary);
}
</style>
