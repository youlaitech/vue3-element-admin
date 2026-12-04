<!-- 复制组件 -->
<template>
  <el-button link :style="style" @click="handleClipboard">
    <slot>
      <el-icon><DocumentCopy color="var(--el-color-primary)" /></el-icon>
    </slot>
  </el-button>
</template>

<script setup lang="ts">
import { DocumentCopy } from "@element-plus/icons-vue";
defineOptions({
  name: "CopyButton",
  inheritAttrs: false,
});

// 复制按钮：点击复制指定文本
const props = defineProps({
  text: {
    type: String,
    default: "",
  },
  style: {
    type: Object,
    default: () => ({}),
  },
});

/**
 * 把文本复制到剪贴板
 */
function handleClipboard() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(props.text).then(
      () => {
        ElMessage.success("复制成功");
      },
      () => {
        ElMessage.warning("复制失败");
      },
    );
  } else {
    // 兼容性处理（useClipboard 有兼容性问题）
    const input = document.createElement("input");
    input.style.position = "absolute";
    input.style.left = "-9999px";
    input.setAttribute("value", props.text);
    document.body.appendChild(input);
    input.select();
    try {
      const successful = document.execCommand("copy");

      if (successful) {
        ElMessage.success("复制成功");
      } else {
        ElMessage.warning("复制失败");
      }
    } finally {
      document.body.removeChild(input);
    }
  }
}
</script>
