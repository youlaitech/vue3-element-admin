<template>
  <el-dialog
    v-model="visible"
    append-to-body
    align-center
    class="gstar-invite"
    width="min(600px, calc(100% - 28px))"
    title="AtomGit G-Star 年度评选"
  >
    <template #header>
      <div class="gstar-invite__heading">
        <el-icon :size="20"><Trophy /></el-icon>
        AtomGit G-Star 年度评选
      </div>
      <p>投票和 Star 均于 2026 年 12 月 31 日截止</p>
    </template>

    <div class="gstar-invite__row">
      <div class="gstar-invite__content">
        <h3>
          人气投票
          <small>每天可投 3 票</small>
        </h3>
        <ol class="gstar-invite__steps">
          <li>点击「去投票」，打开 AtomGit 活动页</li>
          <li>
            搜索
            <strong>youlai</strong>
            ，给 youlai-boot、youlai-mall、vue3-element-admin 各投 1 票
          </li>
        </ol>
      </div>
      <el-button tag="a" type="primary" :href="voteUrl" target="_blank" rel="noopener noreferrer">
        去投票
        <el-icon><TopRight /></el-icon>
      </el-button>
    </div>

    <div class="gstar-invite__row">
      <div class="gstar-invite__content">
        <h3>
          项目 Star
          <small>点一次即可</small>
        </h3>
        <p>
          给
          <a :href="starRepo.url" target="_blank" rel="noopener noreferrer">{{ starRepo.name }}</a>
          点个 Star，感谢支持
        </p>
      </div>
      <el-button tag="a" :href="starRepo.url" target="_blank" rel="noopener noreferrer">
        <el-icon><Star /></el-icon>
        去 Star
      </el-button>
    </div>

    <p class="gstar-invite__thanks">感谢大家一直以来对有来开源项目的支持 ❤️</p>
  </el-dialog>
</template>

<script setup lang="ts">
import { Star, TopRight, Trophy } from "@element-plus/icons-vue";

const visible = defineModel<boolean>({ required: true });
const voteUrl = "https://activity.atomgit.com/gstar-annual/vote";
const starRepo = {
  name: "vue3-element-admin",
  url: "https://atomgit.com/youlai/vue3-element-admin",
};
</script>

<style lang="scss">
// 弹窗挂载到 body，所有 Element Plus 覆盖限定在活动弹窗内。
.el-dialog.gstar-invite {
  padding: 0;

  .el-dialog__header {
    padding: 22px 44px 18px 24px;
    background: linear-gradient(
      110deg,
      var(--el-color-primary-light-9),
      var(--el-bg-color-overlay)
    );
  }

  .el-dialog__headerbtn {
    top: 8px;
    right: 6px;
  }

  .el-dialog__body {
    padding: 0 24px;
  }

  p {
    margin: 6px 0 0;
    font-size: 13px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
  }

  .gstar-invite__content a {
    color: var(--el-color-primary);
    word-break: break-all;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .gstar-invite__heading {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 18px;
    font-weight: 600;
    color: var(--el-text-color-primary);

    .el-icon {
      color: var(--el-color-primary);
    }
  }

  .gstar-invite__row {
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
    padding: 20px 0;

    & + .gstar-invite__row {
      border-top: 1px solid var(--el-border-color-lighter);
    }

    h3 {
      margin: 0;
      font-size: 16px;
      color: var(--el-text-color-primary);
    }

    small {
      margin-left: 6px;
      font-size: 12px;
      font-weight: 400;
      color: var(--el-text-color-regular);
    }

    .gstar-invite__content {
      flex: 1;
      min-width: 0;
    }

    .gstar-invite__steps {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 0;
      margin: 12px 0 0;
      font-size: 13px;
      line-height: 1.7;
      color: var(--el-text-color-regular);
      list-style: none;
      counter-reset: gstar-step;

      li {
        position: relative;
        padding-left: 26px;
        counter-increment: gstar-step;

        &::before {
          position: absolute;
          top: 2px;
          left: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          font-size: 11px;
          font-weight: 600;
          color: var(--el-color-primary);
          content: counter(gstar-step);
          background: var(--el-color-primary-light-9);
          border-radius: 50%;
        }
      }

      strong {
        padding: 1px 5px;
        color: var(--el-color-primary);
        background: var(--el-color-primary-light-9);
        border-radius: 4px;
      }
    }

    .el-button {
      flex-shrink: 0;
      width: 100px;
      height: 36px;
      text-decoration: none;

      span {
        gap: 5px;
      }
    }
  }

  .gstar-invite__thanks {
    padding: 14px 0 18px;
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  @media (width <= 450px) {
    .gstar-invite__row {
      flex-direction: column;
      gap: 12px;
      align-items: stretch;
      padding: 16px 0;

      .el-button {
        width: 100%;
      }
    }
  }
}
</style>
