<!-- wangEditor 富文本编辑器示例 -->
<template>
  <div class="page-container">
    <el-button
      class="demo-source"
      tag="a"
      href="https://gitee.com/youlaiorg/vue3-element-admin/blob/master/src/views/demo/component/wang-editor.vue"
      target="_blank"
      rel="noopener noreferrer"
      link
      type="info"
      size="small"
    >
      <el-icon class="demo-source__icon"><Link /></el-icon>
      示例源码
    </el-button>
    <WangEditor v-model="value" height="400px" />

    <div style="margin-top: 10px">
      <textarea v-model="value" readonly style="width: 100%; height: 200px; outline: none" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Link } from "@element-plus/icons-vue";
defineOptions({
  name: "WangEditor",
});

// 必须显式导入：页面文件名 wang-editor.vue 与标签 <WangEditor> 同名，会触发 Vue 隐式自引用
// （自动导入对同名组件不生效，运行时解析到页面自身 → 递归栈溢出白屏）
import WangEditor from "@/components/WangEditor/index.vue";

const value = ref("初始化内容");
</script>

<style lang="scss" scoped>
.demo-source {
  margin-bottom: 20px;
}

.demo-source__icon {
  margin-right: 4px;
}
</style>
