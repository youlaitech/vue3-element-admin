import type { Component } from "vue";

/**
 * Element Plus 图标解析器
 *
 * 不注册图标全局组件，按名称从 @element-plus/icons-vue 取用；模块加载完成后通过
 * revision 触发使用方重渲染，菜单图标、标签页图标、图标选择器、表格图标列共用本解析器
 */

type IconModule = Record<string, Component>;

let iconsModule: IconModule | null = null;
let loading: Promise<IconModule> | null = null;

// 加载完成后递增，resolveEpIcon 在渲染中读取，图标就绪后触发使用方重渲染
const epIconsRevision = shallowRef(0);

/**
 * 加载图标模块（单飞，失败释放允许重试）
 */
function loadEpIcons(): Promise<IconModule> {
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
 * 按名称解析图标组件，未加载时返回 undefined 并触发后台加载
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
 * 全部图标名清单（异步），供图标选择器与关键词匹配使用
 */
export async function getEpIconNames(): Promise<string[]> {
  const mod = await loadEpIcons();
  return Object.keys(mod);
}
