<template>
  <div class="level-panel">
    <div class="level-panel__title">
      <el-tag size="small" effect="plain">第 1 级</el-tag>
      <span>level-one · 路径分组，本身不渲染组件</span>
    </div>
    <el-alert :closable="false" title="一级菜单的示意内容" type="info" />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "LevelOnePanel" });
</script>

<style lang="scss" scoped>
.level-panel {
  padding: 12px;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
}

.level-panel__title {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
