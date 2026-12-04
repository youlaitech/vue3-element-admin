<template>
  <div class="center-charts">
    <!-- 文字滚动 -->
    <TextCarousel />
    <div class="vehicle-charging">
      <!-- 充电数据 -->
      <VehicleChargingChart />
    </div>
  </div>
</template>
<script setup lang="ts">
defineOptions({ name: "CenterCharts" });
</script>
