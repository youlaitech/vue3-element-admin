<template>
  <div class="layout-logo">
    <transition enter-active-class="logo-fade-enter-active">
      <router-link :key="+collapse" class="layout-logo__link" to="/">
        <img :src="logo" class="layout-logo__img" />
        <span v-if="!collapse" class="layout-logo__title">
          {{ appConfig.title }}
        </span>
      </router-link>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { appConfig } from "@/settings";
import logo from "@/assets/images/logo.png";

defineProps({
  collapse: {
    type: Boolean,
    required: true,
  },
});
</script>

<style lang="scss" scoped>
.layout-logo {
  width: 100%;
  height: $navbar-height;
  background-color: $sidebar-logo-background;

  &__link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__img {
    width: 20px;
    height: 20px;
  }

  &__title {
    flex-shrink: 0;
    margin-left: 10px;
    font-size: 15px;
    font-weight: 600;
    color: $sidebar-logo-text-color;
    letter-spacing: 0.01em;
  }
}

.logo-fade-enter-active {
  animation: logo-fade-in-left 1s both;
}

@keyframes logo-fade-in-left {
  from {
    opacity: 0;
    transform: translate3d(-100%, 0, 0);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}
</style>

<style lang="scss">
.layout-root.layout--top,
.layout-root.layout--mix {
  .layout-logo {
    background-color: transparent !important;

    &__title {
      color: var(--menu-text);
    }
  }
}

.layout-root.is-sidebar-open {
  &.layout--top .layout-header__left .layout-logo,
  &.layout--mix .layout-header__logo .layout-logo {
    width: $sidebar-width;
  }
}

.layout-root.is-sidebar-collapsed {
  &.layout--top .layout-header__left .layout-logo,
  &.layout--mix .layout-header__logo .layout-logo {
    width: $sidebar-width-collapsed;
  }

  .layout-logo__title {
    display: none;
  }
}
</style>
