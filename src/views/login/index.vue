<template>
  <div class="login-page">
    <div class="login-toolbar">
      <ThemeSwitcher />
      <LangSelect size="text-18px" />
    </div>

    <div class="login-layout">
      <div class="login-brand">
        <div class="login-brand__header">
          <img :src="logo" alt="" class="login-brand__logo" />
          <div class="login-brand__identity">
            <span class="login-brand__name">{{ appConfig.title }}</span>
            <span class="login-brand__version">v{{ appConfig.version }}</span>
          </div>
        </div>

        <div class="login-brand__hero">
          <h1 class="login-brand__title">开箱即用的企业级中后台解决方案</h1>
          <ul class="login-brand__features">
            <li>
              <span class="i-svg:security" aria-hidden="true" />
              安全可靠
            </li>
            <li>
              <el-icon><Clock /></el-icon>
              高效稳定
            </li>
            <li>
              <span class="i-svg:flexible" aria-hidden="true" />
              灵活扩展
            </li>
          </ul>
        </div>
      </div>

      <div class="login-card">
        <div class="login-card__inner">
          <transition name="fade-slide" mode="out-in">
            <QrCodeLogin
              v-if="component === 'qrcode'"
              key="qrcode"
              class="login-card__form"
              @switch="component = 'login'"
            />

            <div v-else-if="component === 'login'" key="login" class="login-card__form">
              <h2 class="login-card__title">欢迎回来</h2>
              <p class="login-card__desc">登录账号，进入管理工作台</p>

              <el-form
                ref="loginFormRef"
                :model="loginFormData"
                :rules="loginRules"
                size="large"
                label-position="top"
                hide-required-asterisk
                :validate-on-rule-change="false"
                @submit.prevent="handleLoginSubmit"
              >
                <el-form-item prop="username" label="用户名">
                  <el-input
                    v-model.trim="loginFormData.username"
                    placeholder="请输入用户名"
                    autocomplete="username"
                    :prefix-icon="UserIcon"
                  />
                </el-form-item>

                <el-tooltip :visible="isCapsLock" content="大写锁定已开启" placement="top">
                  <el-form-item prop="password" label="密码">
                    <el-input
                      v-model.trim="loginFormData.password"
                      placeholder="请输入密码"
                      autocomplete="current-password"
                      type="password"
                      show-password
                      :prefix-icon="LockIcon"
                      @keyup="checkCapsLock"
                    />
                  </el-form-item>
                </el-tooltip>

                <el-form-item prop="captchaCode" label="验证码">
                  <div class="login-card__captcha-row">
                    <el-input
                      ref="captchaInputRef"
                      v-model.trim="loginFormData.captchaCode"
                      placeholder="请输入验证码"
                      autocomplete="off"
                    >
                      <template #prefix>
                        <span class="i-svg:security login-card__prefix-icon" />
                      </template>
                    </el-input>
                    <button
                      type="button"
                      class="login-card__captcha"
                      title="点击刷新验证码"
                      aria-label="刷新验证码"
                      :disabled="codeLoading"
                      @click="getCaptcha"
                    >
                      <el-icon v-if="codeLoading" class="is-loading" :size="16">
                        <Loading />
                      </el-icon>
                      <img v-else-if="captchaBase64" :src="captchaBase64" alt="验证码" />
                      <el-icon v-else :size="16"><Refresh /></el-icon>
                      <el-icon
                        v-if="captchaBase64 && !codeLoading"
                        class="login-card__captcha-refresh"
                        :size="16"
                      >
                        <Refresh />
                      </el-icon>
                    </button>
                  </div>
                </el-form-item>

                <div class="login-card__options">
                  <el-checkbox v-model="loginFormData.rememberMe">记住我</el-checkbox>
                  <button type="button" class="login-card__link" @click="component = 'resetPwd'">
                    忘记密码？
                  </button>
                </div>

                <el-button
                  :loading="loading"
                  type="primary"
                  size="large"
                  class="login-card__submit"
                  native-type="submit"
                >
                  登录
                </el-button>
              </el-form>

              <div v-if="IS_DEMO_SITE" class="login-card__demo">
                <span>已预填演示账号</span>
                <el-popover
                  v-model:visible="demoVisible"
                  trigger="click"
                  placement="bottom"
                  :width="248"
                  popper-class="login-card__demo-popper"
                >
                  <template #reference>
                    <button type="button" class="login-card__link">切换账号</button>
                  </template>
                  <div class="login-card__demo-title">密码统一 123456，点击直接填入</div>
                  <div class="login-card__demo-list">
                    <button
                      v-for="account in demoAccounts"
                      :key="account.username"
                      type="button"
                      class="login-card__demo-chip"
                      :class="{ 'is-active': loginFormData.username === account.username }"
                      :aria-pressed="loginFormData.username === account.username"
                      :title="account.username"
                      @click="fillDemoAccount(account)"
                    >
                      {{ account.label }}
                    </button>
                  </div>
                </el-popover>
              </div>

              <div class="login-card__alt">
                <div class="login-card__alt-divider">其他登录方式</div>
                <div class="login-card__alt-list">
                  <button class="login-card__alt-btn" @click="component = 'qrcode'">
                    <span class="i-svg:scan login-card__alt-icon" />
                    扫码登录
                  </button>
                  <button
                    v-if="appConfig.oidcEnabled"
                    class="login-card__alt-btn"
                    @click="startOidcLogin"
                  >
                    <span class="i-svg:security login-card__alt-icon" />
                    统一认证
                  </button>
                </div>
              </div>
            </div>

            <ResetPassword
              v-else
              key="resetPwd"
              class="login-card__form"
              @update:model-value="component = $event"
            />
          </transition>
        </div>

        <div class="login-footer">Copyright © 2021-2026 youlai.tech</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "LoginPage", inheritAttrs: false });

import { Clock, Loading, Lock, Refresh, User } from "@element-plus/icons-vue";
import type { FormInstance, InputInstance } from "element-plus";
import AuthAPI, { OIDC_AUTHORIZATION_URL } from "@/api/auth";
import type { LoginRequest } from "@/api/auth";
import router from "@/router";
import { useUserStore } from "@/stores";
import { AuthStorage } from "@/utils/auth";
import { appConfig } from "@/settings";
import { IS_DEMO_SITE } from "@/constants";
import ResetPassword from "./components/ResetPassword.vue";
import QrCodeLogin from "./components/QrCodeLogin.vue";
import logo from "@/assets/images/logo.png";

const userStore = useUserStore();
const route = useRoute();
const component = ref<"login" | "resetPwd" | "qrcode">("login");

const loginFormRef = ref<FormInstance>();
const loading = ref(false);
const isCapsLock = ref(false);
const captchaBase64 = ref<string>();
const codeLoading = ref(false);
const captchaInputRef = ref<InputInstance>();

const UserIcon = markRaw(User);
const LockIcon = markRaw(Lock);

const loginFormData = ref<LoginRequest>({
  username: IS_DEMO_SITE ? "youlai" : "",
  password: IS_DEMO_SITE ? "123456" : "",
  captchaId: "",
  captchaCode: "",
  rememberMe: AuthStorage.getRememberMe(),
});

const loginRules = computed(() => ({
  username: [{ required: true, trigger: "blur", message: "请输入用户名" }],
  password: [
    { required: true, trigger: "blur", message: "请输入密码" },
    { min: 6, message: "密码不能少于6位", trigger: "blur" },
  ],
  captchaCode: [{ required: true, trigger: "blur", message: "请输入验证码" }],
}));

// 工作流演示账号，与 workflow.sql 预置数据一致
const demoAccounts = [
  { username: "employee", label: "员工·发起" },
  { username: "dept_manager", label: "部门主管·审批" },
  { username: "manager", label: "总经理" },
  { username: "finance", label: "财务" },
  { username: "clerk", label: "行政" },
];

// 演示账号弹层显隐
const demoVisible = ref(false);

/**
 * 填充演示账号
 */
function fillDemoAccount(account: { username: string }): void {
  loginFormData.value.username = account.username;
  loginFormData.value.password = "123456";
  demoVisible.value = false;
  // 账号密码已填好，直接把焦点交给验证码，减少一次手动点击
  captchaInputRef.value?.focus();
}

/**
 * 刷新验证码
 */
async function getCaptcha() {
  if (codeLoading.value) return;
  codeLoading.value = true;
  loginFormData.value.captchaCode = "";
  try {
    const data = await AuthAPI.getCaptcha();
    loginFormData.value.captchaId = data.captchaId;
    captchaBase64.value = data.captchaBase64;
  } catch {
    // 请求层已提示错误，保留刷新入口，避免使用失效的图片。
    loginFormData.value.captchaId = "";
    captchaBase64.value = undefined;
  } finally {
    codeLoading.value = false;
  }
}

/**
 * 提交登录表单
 */
async function handleLoginSubmit() {
  if (loading.value || codeLoading.value) return;
  if (!loginFormData.value.captchaId) {
    await getCaptcha();
    captchaInputRef.value?.focus();
    return;
  }
  const valid = await loginFormRef.value?.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await userStore.login(loginFormData.value).then(
      async () => {
        const redirectPath = decodeURIComponent((route.query.redirect as string) || "/");
        // redirect 指向登录页自身（历史嵌套链接）时回退首页，避免循环
        await router.push(redirectPath.startsWith("/login") ? "/" : redirectPath);
      },
      () => getCaptcha(),
    );
  } finally {
    loading.value = false;
  }
}

/**
 * 检测大写锁定是否打开
 */
function checkCapsLock(event: KeyboardEvent) {
  if (event instanceof KeyboardEvent) {
    isCapsLock.value = event.getModifierState("CapsLock");
  }
}

/**
 * 跳转认证中心开始 OIDC 登录
 */
function startOidcLogin() {
  window.location.href = OIDC_AUTHORIZATION_URL;
}

onMounted(getCaptcha);
</script>

<style lang="scss" scoped>
.login-page {
  --login-height: 40px;

  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--el-text-color-primary);
  background: var(--el-bg-color);
}

.login-toolbar {
  position: absolute;
  top: 28px;
  right: 32px;
  z-index: 1;
  display: flex;
  gap: 16px;
  align-items: center;
  color: var(--el-text-color-regular);
}

.login-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(456px, 1fr);
  min-height: inherit;
}

.login-brand {
  --wash: color-mix(in srgb, var(--el-color-primary) 6%, var(--el-bg-color));
  --grid-line: color-mix(in srgb, var(--el-color-primary) 5%, transparent);

  position: relative;
  display: flex;
  flex-direction: column;
  padding: 32px clamp(36px, 4vw, 80px);
  color: var(--el-text-color-primary);
  background:
    radial-gradient(ellipse at 95% 8%, var(--wash), transparent 54%),
    linear-gradient(
      175deg,
      var(--el-bg-color) 5%,
      var(--wash) 70%,
      color-mix(in srgb, var(--el-color-primary) 15%, var(--el-bg-color))
    );

  &::before {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: "";
    background-image:
      linear-gradient(var(--grid-line) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
    background-size: 52px 52px;
    mask-image: radial-gradient(ellipse at 30% 55%, black, transparent 76%);
  }

  &__header,
  &__identity,
  &__features,
  &__features li {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  &__logo {
    width: 34px;
    height: 34px;
    object-fit: contain;
  }

  &__name {
    font-size: clamp(18px, 1.35vw, 23px);
    font-weight: 650;
    letter-spacing: -0.025em;
  }

  &__version {
    padding: 1px 7px;
    font-size: 11px;
    font-weight: 500;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 6px;
  }

  &__hero {
    position: relative;
    padding-bottom: 6vh;
    margin: auto 0;
  }

  &__title {
    margin: 0;
    font-size: clamp(26px, 2.1vw, 42px);
    font-weight: 650;
    line-height: 1.42;
    letter-spacing: 0.01em;
  }

  &__features {
    gap: clamp(18px, 2vw, 36px);
    margin-top: 24px;
    font-size: 14px;

    li {
      gap: 7px;
    }

    span,
    .el-icon {
      font-size: 17px;
      color: var(--el-color-primary);
    }
  }
}

.dark .login-card__link {
  color: color-mix(in srgb, var(--el-color-primary) 55%, white);
}

.login-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 32px 24px;

  &__inner {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    width: min(100%, 380px);
    padding-bottom: 28px;
  }

  &__title {
    margin: 0;
    font-size: 28px;
    font-weight: 650;
    line-height: 1.3;
  }

  &__desc {
    margin: 8px 0 28px;
    font-size: 14px;
    color: var(--el-text-color-regular);
  }

  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-form-item__label) {
    height: auto;
    margin-bottom: 7px;
    font-size: 13px;
    font-weight: 500;
    line-height: 20px;
    color: var(--el-text-color-primary);
  }

  // 让输入框内高、外框、验证码和提交按钮共用同一尺寸。
  :deep(.el-input) {
    --el-input-height: var(--login-height);
  }

  :deep(.el-input__wrapper) {
    padding-inline: 13px;
  }

  :deep(.el-input__prefix) {
    font-size: 16px;
    color: var(--el-text-color-secondary);
  }

  &__prefix-icon {
    margin-right: 8px;
  }

  &__captcha-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 116px;
    gap: 12px;
    width: 100%;
  }

  &__captcha,
  &__alt-btn {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
    padding: 0;
    font: inherit;
    font-size: 14px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color);
    border-radius: var(--radius-control);
    transition:
      border-color 0.16s,
      color 0.16s;

    &:hover {
      color: var(--el-color-primary);
      border-color: var(--el-color-primary-light-3);
    }
  }

  &__captcha {
    position: relative;
    height: var(--login-height);
    overflow: hidden;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    &:hover img {
      opacity: 0.25;
    }

    &:hover .login-card__captcha-refresh {
      opacity: 1;
    }
  }

  &__captcha-refresh {
    position: absolute;
    opacity: 0;
  }

  &__options {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: -4px 0 20px;
    font-size: 13px;

    .el-checkbox {
      height: 24px;
    }

    :deep(.el-checkbox__label) {
      font-size: 13px;
    }
  }

  &__link {
    min-height: 24px;
    padding: 0;
    font: inherit;
    color: var(--el-color-primary);
    cursor: pointer;
    background: none;
    border: 0;

    &:hover {
      text-decoration: underline;
    }
  }

  &__submit {
    width: 100%;
    height: var(--login-height);
    font-size: 15px;
    font-weight: 600;
    border-radius: var(--radius-control);
  }

  &__demo {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
    margin-top: 12px;
    font-size: 13px;
    color: var(--el-text-color-regular);

    &-title {
      margin-bottom: 10px;
      font-size: 12px;
      color: var(--el-text-color-regular);
    }

    &-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    &-chip {
      padding: 6px 10px;
      font-size: 12px;
      color: var(--el-text-color-regular);
      cursor: pointer;
      background: var(--el-fill-color-light);
      border: 1px solid transparent;
      border-radius: var(--radius-control);

      &:hover,
      &.is-active {
        color: var(--el-color-primary);
        background: var(--el-color-primary-light-9);
        border-color: var(--el-color-primary-light-5);
      }
    }
  }

  &__alt {
    margin-top: 24px;

    &-divider {
      display: flex;
      gap: 14px;
      align-items: center;
      margin-bottom: 16px;
      font-size: 12px;
      color: var(--el-text-color-regular);

      &::before,
      &::after {
        flex: 1;
        height: 1px;
        content: "";
        background: var(--el-border-color-lighter);
      }
    }

    &-list {
      display: flex;
      gap: 12px;
    }

    &-btn {
      flex: 1;
      height: 36px;
      font-size: 13px;
    }

    &-icon {
      font-size: 16px;
    }
  }
}

.login-footer {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.login-page button:focus-visible,
.login-card__demo-chip:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: no-preference) {
  .fade-slide-enter-active,
  .fade-slide-leave-active {
    transition:
      opacity 0.16s,
      transform 0.16s;
  }

  .fade-slide-enter-from,
  .fade-slide-leave-to {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (max-width: 900px) {
  .login-layout {
    grid-template: auto 1fr / minmax(0, 1fr);
    padding: 0;
  }

  .login-brand {
    display: block;
    padding: 22px 24px;
    background: none;
    border-radius: 0;

    &__hero {
      display: none;
    }

    &__logo {
      width: 26px;
      height: 26px;
    }
  }

  .login-card {
    padding: 20px 24px;
  }
}

@media (max-width: 540px) {
  .login-page {
    --login-height: 44px;
  }

  .login-toolbar {
    top: 26px;
    right: 20px;
  }

  .login-brand {
    padding-inline: 20px;

    &__name {
      font-size: clamp(14px, 4.5vw, 18px);
    }

    &__version {
      display: none;
    }
  }

  .login-card {
    padding-inline: 20px;

    &__captcha-row {
      grid-template-columns: minmax(0, 1fr) 100px;
      gap: 8px;
    }

    &__alt-btn {
      height: var(--login-height);
    }
  }
}
</style>
