<template>
  <div class="page-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>字典 WebSocket 实时更新演示</span>
          <el-tag :type="realtimeConnected ? 'success' : 'danger'" size="small" class="ml-2">
            WebSocket {{ realtimeStatusText }}
          </el-tag>
        </div>
      </template>

      <el-alert type="info" :closable="false" class="mb-4">
        本示例展示 WebSocket
        实时更新字典缓存的效果。编辑“男”字典项后，服务端会通知其他客户端刷新缓存。
      </el-alert>

      <el-row :gutter="16">
        <el-col :span="8">
          <el-card shadow="hover" class="dict-card">
            <template #header>
              <div class="card-header">
                <span>性别字典值 - 男</span>
                <el-button type="warning" size="small" @click="loadMaleDict">重新加载</el-button>
              </div>
            </template>
            <div>
              <div v-if="dictForm" class="mb-5">
                <el-form :model="dictForm" label-width="100px">
                  <el-form-item label="字典编码">
                    <el-input v-model="dictForm.dictCode" disabled />
                  </el-form-item>
                  <el-form-item label="字典标签">
                    <el-input v-model="dictForm.label" />
                  </el-form-item>
                  <el-form-item label="字典值">
                    <el-input v-model="dictForm.value" disabled />
                  </el-form-item>
                  <el-form-item label="标记颜色">
                    <el-select v-model="dictForm.tagType" placeholder="选择标签类型">
                      <el-option value="success" label="success">
                        <el-tag type="success">success</el-tag>
                      </el-option>
                      <el-option value="warning" label="warning">
                        <el-tag type="warning">warning</el-tag>
                      </el-option>
                      <el-option value="danger" label="danger">
                        <el-tag type="danger">danger</el-tag>
                      </el-option>
                      <el-option value="info" label="info">
                        <el-tag type="info">info</el-tag>
                      </el-option>
                      <el-option value="primary" label="primary">
                        <el-tag type="primary">primary</el-tag>
                      </el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" :loading="saving" @click="saveDict">保存</el-button>
                    <el-button @click="loadMaleDict">重置</el-button>
                  </el-form-item>
                </el-form>
              </div>
              <el-empty v-else description="暂无字典数据" />
            </div>
          </el-card>
        </el-col>

        <!-- 卡 2: 字典组件展示 -->
        <el-col :span="8">
          <el-card shadow="hover" class="dict-card">
            <template #header>
              <div class="card-header">
                <span>字典组件展示</span>
                <el-button type="primary" size="small" @click="refreshDictComponent">
                  手动刷新
                </el-button>
              </div>
            </template>
            <div class="dict-component-demo">
              <h4 class="dict-component-demo__title">性别组件</h4>
              <el-radio-group v-model="selectedGender">
                <el-radio
                  v-for="item in dictStore.getDictItems('gender')"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </el-radio>
              </el-radio-group>

              <h4 class="dict-component-demo__title">性别标签</h4>
              <div>
                <el-tag
                  v-for="item in dictStore.getDictItems('gender')"
                  :key="item.value"
                  :type="item.tagType || undefined"
                  class="mr-2"
                >
                  {{ item.label }}
                </el-tag>
              </div>

              <div class="dict-component-demo__footer">
                <div class="dict-component-demo__status">已选择： {{ selectedGender }}</div>
                <div class="text-muted">最后更新： {{ lastUpdateTime }}</div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 卡 3: 字典缓存数据 -->
        <el-col :span="8">
          <el-card shadow="hover" class="dict-card">
            <template #header>
              <div class="card-header">
                <span>字典缓存数据</span>
                <div>
                  <el-tag v-if="dictCacheStatus" type="success" class="ml-2" size="small">
                    已缓存
                  </el-tag>
                  <el-tag v-else type="danger" class="ml-2" size="small">未缓存</el-tag>
                </div>
              </div>
            </template>
            <div class="cache-content">
              <pre class="cache-data">{{
                JSON.stringify(dictStore.getDictItems("gender"), null, 2)
              }}</pre>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { useDictStore } from "@/stores/dict";
import type { DictChangeMessage } from "@/stores/dict";
import { useDateFormat } from "@vueuse/core";
import DictAPI from "@/api/system/dict";
import type { DictItemForm } from "@/api/system/dict";
import { useRealtime } from "@/composables/useRealtime";

// 性别字典编码
const DICT_CODE = "gender";
// 男性字典项 ID
const MALE_ITEM_ID = "1";

// 字典 store
const dictStore = useDictStore();
// 保存状态
const saving = ref(false);
// 最后更新时间
const lastUpdateTime = ref("-");
// 字典表单数据
const dictForm = ref<DictItemForm | null>(null);
// 选中的性别
const selectedGender = ref("");

const { isConnected: realtimeConnected } = useRealtime();
const realtimeStatusText = computed(() => (realtimeConnected.value ? "已连接" : "未连接"));

let unregisterCallback: (() => void) | null = null;

// 当前选中字典的缓存状态
const dictCacheStatus = computed(() => {
  // 检查字典是否在缓存中
  return dictStore.getDictItems(DICT_CODE).length > 0;
});

/**
 * 监听字典缓存失效
 */
const watchDictChange = () => {
  unregisterCallback = dictStore.onDictChange((message: DictChangeMessage) => {
    // 只有当消息是关于性别字典的更新时才处理
    if (message.dictCode === DICT_CODE) {
      // 更新最后更新时间
      lastUpdateTime.value = useDateFormat(new Date(), "YYYY-MM-DD HH:mm:ss").value;

      // 触发字典组件重新加载
      void nextTick(() => {
        void refreshDictComponent();
      });
    }
  });
};

/**
 * 刷新字典组件，强制重新加载字典数据
 */
const refreshDictComponent = async () => {
  // 这里重新获取字典数据以触发按需加载
  await dictStore.loadDictItems(DICT_CODE);
  ElMessage.success("字典组件已刷新");
};

/**
 * 加载男性字典表单数据
 */
const loadMaleDict = async () => {
  // 获取男性字典项表单数据 - 使用接口 /dicts/gender/items/1/form
  const data = await DictAPI.getDictItemFormData(DICT_CODE, MALE_ITEM_ID);
  dictForm.value = data;
};

/**
 * 保存字典值
 */
const saveDict = async () => {
  if (!dictForm.value) return;

  saving.value = true;
  // dictForm 的类型已经是 DictItemForm，直接传递
  await DictAPI.updateDictItem(DICT_CODE, MALE_ITEM_ID, dictForm.value);

  // 更新时间
  lastUpdateTime.value = useDateFormat(new Date(), "YYYY-MM-DD HH:mm:ss").value;

  ElMessage.success("保存成功，服务端将通知其他客户端刷新缓存");
  saving.value = false;
};

// 组件挂载时加载性别字典
onMounted(async () => {
  await loadMaleDict();
  // 加载初始字典数据
  await dictStore.loadDictItems(DICT_CODE);
  // 初始化选中性别为男
  selectedGender.value = "1";
  watchDictChange();
});

onUnmounted(() => {
  unregisterCallback?.();
});
</script>

<style lang="scss" scoped>
.dict-card {
  display: flex;
  flex-direction: column;
  height: 600px;
  overflow: hidden;
}

.dict-card :deep(.el-card__body) {
  flex: 1;
  overflow: auto;
}

.dict-component-demo {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px;
}

.cache-content {
  height: 100%;
  overflow: hidden;
}

pre {
  padding: 8px;
  overflow-y: auto;
  overflow-wrap: break-word;
  white-space: pre-wrap;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
}

.cache-data {
  height: 100%;
  padding: 8px;
  overflow-y: auto;
  font-size: 12px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
}

.text-muted {
  font-size: 0.9em;
  color: var(--el-text-color-secondary);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dict-component-demo__title {
  margin-top: 16px;
  margin-bottom: 12px;
}

.dict-component-demo__footer {
  padding-top: 12px;
  margin-top: 16px;
  border-top: 1px solid var(--el-border-color-light);
}

.dict-component-demo__status {
  margin-bottom: 8px;
  font-size: 0.9em;
  color: var(--el-text-color-secondary);
}
</style>
