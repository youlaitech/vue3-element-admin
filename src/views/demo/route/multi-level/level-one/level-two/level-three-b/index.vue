<template>
  <div class="page-container">
    <el-card class="page-content" shadow="never">
      <template #header>三级结构逐层拆解</template>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="A 与 B 共享同一套上级目录"
        description="两条菜单同在 50101 之下，只是 route_path 与组件不同；再次强调，上级记录只是路径分组，不渲染组件。"
      />

      <div class="level-stack">
        <LevelOnePanel />
        <LevelTwoPanel />
        <div class="level-panel--highlight">
          <div class="level-panel__title">
            <el-tag size="small" effect="plain">第 3 级</el-tag>
            <span>level-three-b · 当前页面组件</span>
          </div>
          <el-alert :closable="false" title="三级菜单 B 的内容" type="warning" />
        </div>
      </div>

      <el-divider />

      <div class="level-footer">
        <div>
          <p class="level-footer__title">页面缓存与跳转</p>
          <p class="level-footer__desc">
            两个三级页面各自独立缓存：在 A 里输入的内容切到 B 时不会带过来，切回 A
            仍然保留，说明缓存按完整路径分别存放。
          </p>
        </div>
        <ToDetail />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import LevelOnePanel from "@/views/demo/route/multi-level/components/LevelOnePanel.vue";
import LevelTwoPanel from "@/views/demo/route/multi-level/components/LevelTwoPanel.vue";
import ToDetail from "@/views/demo/route/multi-level/components/to-detail";

defineOptions({ name: "MultiLevelLevelThreeB" });
</script>

<style lang="scss" scoped>
.level-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.level-panel--highlight {
  padding: 12px;
  background: var(--el-color-warning-light-9);
  border: 1px solid var(--el-color-warning-light-5);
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

.level-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}

.level-footer__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.level-footer__desc {
  margin-top: 6px;
  margin-bottom: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}
</style>
