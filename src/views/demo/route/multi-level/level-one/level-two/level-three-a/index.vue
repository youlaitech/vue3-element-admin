<template>
  <div class="page-container">
    <el-card class="page-content" shadow="never">
      <template #header>三级结构逐层拆解</template>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="只有最底层这条菜单记录渲染真实组件"
        description="多级菜单(5) 套 Layout 外壳；一级(501)、二级(50101) 是纯路径分组，不渲染组件；本页 5010101 才是真正渲染出来的页面。下面把各层内容放在一起对照。"
      />

      <div class="level-stack">
        <LevelOnePanel />
        <LevelTwoPanel />
        <div class="level-panel--highlight">
          <div class="level-panel__title">
            <el-tag size="small" effect="plain">第 3 级</el-tag>
            <span>level-three-a · 当前页面组件</span>
          </div>
          <el-alert :closable="false" title="三级菜单 A 的内容" type="error" />
        </div>
      </div>

      <el-divider />

      <div class="level-footer">
        <div>
          <p class="level-footer__title">页面缓存与跳转</p>
          <p class="level-footer__desc">
            本页 keepAlive=1：在「第 2 级」的输入框写点内容，切到三级菜单 B
            再回来内容仍在；点右侧按钮跳转详情页，返回后同样保留。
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

defineOptions({ name: "MultiLevelLevelThreeA" });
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
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-5);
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
