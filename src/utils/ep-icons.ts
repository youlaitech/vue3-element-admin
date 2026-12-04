import type { Component } from "vue";

/**
 * Element Plus 图标解析器
 *
 * 启动时不注册任何图标组件；按需异步加载 @element-plus/icons-vue（独立 chunk），
 * 加载完成后通过 revision 触发使用方重渲染，菜单图标、标签页图标、图标选择器、
 * 表格图标列共用本解析器，避免 293 个图标全量进入初始包
 */

type IconModule = Record<string, Component>;

let iconsModule: IconModule | null = null;
let loading: Promise<IconModule> | null = null;

/**
 * 加载完成后递增，使用方以 computed 依赖它即可在图标就绪后重渲染
 */
export const epIconsRevision = shallowRef(0);

/**
 * 加载图标模块（单飞，失败释放允许重试）
 */
export function loadEpIcons(): Promise<IconModule> {
  if (iconsModule) return Promise.resolve(iconsModule);
  if (!loading) {
    loading = import("@element-plus/icons-vue")
      .then((mod) => {
        iconsModule = mod as unknown as IconModule;
        epIconsRevision.value++;
        return iconsModule;
      })
      .catch((error) => {
        loading = null;
        throw error;
      });
  }
  return loading;
}

/**
 * 按名称解析图标组件；未加载时返回 undefined 并触发后台加载
 */
export function resolveEpIcon(name: string): Component | undefined {
  void epIconsRevision.value;
  if (!name) return undefined;
  if (!iconsModule) {
    void loadEpIcons().catch(() => {});
    return undefined;
  }
  return iconsModule[name];
}

/**
 * 全部图标名清单（异步）；供图标选择器与关键词匹配使用
 */
export async function getEpIconNames(): Promise<string[]> {
  const mod = await loadEpIcons();
  return Object.keys(mod);
}
