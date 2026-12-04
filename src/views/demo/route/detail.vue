<template>
  <div class="demo-detail">
    <div>params: {{ route.params }}</div>
    <div>query: {{ route.query }}</div>
    <el-input v-model="value" placeholder="缓存测试" />
  </div>
</template>
<script setup lang="ts">
defineOptions({
  name: "DemoDetail",
});

const route = useRoute();

const value = ref("");
</script>

<style lang="scss" scoped>
.demo-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}
</style>
