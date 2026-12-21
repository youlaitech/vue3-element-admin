<template>
  <el-scrollbar>
    <div class="input-tag">
      <el-tag
        v-for="tag in tags"
        :key="tag"
        closable
        :disable-transitions="false"
        v-bind="config.tagAttrs"
        @close="handleClose(tag)"
      >
        {{ tag }}
      </el-tag>
      <el-input
        v-if="inputVisible"
        ref="inputRef"
        v-model.trim="inputValue"
        style="min-width: 100px"
        @keyup.enter.stop.prevent="handleInputConfirm"
        @blur.stop.prevent="handleInputConfirm"
      />
      <el-button v-else v-bind="config.buttonAttrs" @click="showInput">
        {{ config.buttonAttrs.btnText ? config.buttonAttrs.btnText : "+ New Tag" }}
      </el-button>
    </div>
  </el-scrollbar>
</template>
<script setup lang="ts">
import type { InputInstance } from "element-plus";

const inputValue = ref("");
const inputVisible = ref(false);
const inputRef = ref<InputInstance>();

const tags = defineModel<string[]>();

// 标签输入框：回车新增标签
defineProps({
  config: {
    type: Object as () => {
      buttonAttrs: Record<string, unknown>;
      inputAttrs: Record<string, unknown>;
      tagAttrs: Record<string, unknown>;
    },
    default: () => ({
      buttonAttrs: {},
      inputAttrs: {},
      tagAttrs: {},
    }),
  },
});

/**
 * 删除一个标签
 */
const handleClose = (tag: string) => {
  if (tags.value) {
    const newTags = tags.value.filter((t) => t !== tag);
    tags.value = [...newTags];
  }
};

/**
 * 显示标签输入框并聚焦
 */
const showInput = () => {
  inputVisible.value = true;
  void nextTick(() => inputRef.value?.focus());
};

/**
 * 确认输入的标签并追加到列表
 */
const handleInputConfirm = () => {
  if (inputValue.value) {
    const newTags = [...(tags.value || []), inputValue.value];
    tags.value = newTags;
  }
  inputVisible.value = false;
  inputValue.value = "";
};
</script>

<style lang="scss" scoped>
.input-tag {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
