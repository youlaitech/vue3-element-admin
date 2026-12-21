// 视图组件注册表，供动态路由解析和菜单页面选择共用

import { ensureFormCreate } from "@/plugins/form-create";

/**
 * 全部视图模块，键形如 /src/views/system/user/index.vue
 */
const viewModules = import.meta.glob("/src/views/**/*.vue");

const VIEW_PREFIX = "/src/views/";

/** 统一菜单组件路径，保留外链菜单使用的 iframe 标识。 */
export function normalizeMenuPath(componentPath: string): string {
  return componentPath
    .trim()
    .replace(/^\/+/, "")
    .replace(/\.vue$/i, "");
}

/** 将菜单组件标识转换为相对于 src/views 的路径。 */
export function resolveViewPath(componentPath: string): string {
  const path = normalizeMenuPath(componentPath);
  return path === "iframe" ? "common/iframe" : path;
}

/**
 * 视图文件路径集合，元素形如 system/user/index
 */
const viewPaths = new Set(
  Object.keys(viewModules).map((key) => key.slice(VIEW_PREFIX.length).replace(/\.vue$/, "")),
);

/** 路由和菜单选择器共用同一文件键，优先匹配同名文件。 */
function findViewPath(path: string): string | undefined {
  if (viewPaths.has(path)) return path;
  const index = path + "/index";
  return viewPaths.has(index) ? index : undefined;
}

/** 回填树节点时补齐 index，保留外链标识和未安装模块的路径。 */
export function normalizeViewPath(componentPath: string): string {
  const path = normalizeMenuPath(componentPath);
  return path === "iframe" ? path : (findViewPath(path) ?? path);
}

// 用到 form-create 的视图：动态表单模块本身，以及内嵌表单的业务流程页
const FORM_VIEW_PATTERN = /^(form|workflow)(\/|$)/;

/**
 * 解析组件：支持 system/user 与 system/user/index 两种写法，未命中回退 404
 */
export function resolveComponent(componentPath: string) {
  const path = resolveViewPath(componentPath);
  const file = findViewPath(path) ?? "common/error/404";
  const loader = viewModules[`${VIEW_PREFIX}${file}.vue`];

  if (!FORM_VIEW_PATTERN.test(file)) return loader;

  // 表单页的 <form-create> 依赖全局注册，组件加载前先完成注册
  return async () => {
    await ensureFormCreate();
    return loader();
  };
}

/**
 * 判断组件路径是否存在对应视图文件，目录写法命中其 index.vue
 */
export function isViewComponent(componentPath?: string): boolean {
  if (!componentPath) return false;
  const path = resolveViewPath(componentPath);
  return findViewPath(path) !== undefined;
}

/**
 * 选项树节点
 */
interface PageComponentNode {
  /** 表单取值：真实文件路径，目录无 index.vue 时不可选 */
  value?: string;
  label: string;
  children?: PageComponentNode[];
  disabled?: boolean;
}

/**
 * 菜单选择器排除认证页、公共路由页和模块私有组件。
 */
function isSelectable(path: string): boolean {
  const segments = path.split("/");
  if (segments.includes("components")) return false;
  return segments[0] !== "login" && segments[0] !== "common";
}

/**
 * 把页面路径列表构造成组件树
 */
function buildTree(): PageComponentNode[] {
  const tree: PageComponentNode[] = [];

  [...viewPaths].filter(isSelectable).forEach((path) => insertPath(tree, path));

  sortTree(tree);
  markDisabled(tree);
  return tree;
}

/**
 * 将视图路径插入选项树，index.vue 归并到所在目录
 */
function insertPath(tree: PageComponentNode[], path: string): void {
  const segments = path.split("/");
  if (segments[segments.length - 1] === "index") segments.pop();

  let level = tree;
  segments.forEach((segment, index) => {
    const isLeaf = index === segments.length - 1;
    let node = level.find((item) => item.label === segment);

    if (!node) {
      node = { label: segment };
      level.push(node);
    }

    if (isLeaf) {
      // 取值始终是真实文件路径，与历史数据和列表展示一致
      node.value = path;
      return;
    }

    node.children ??= [];
    level = node.children;
  });
}

/**
 * 目录下没有 index.vue 时不可选，只用于展开
 */
function markDisabled(nodes: PageComponentNode[]): void {
  nodes.forEach((node) => {
    if (!node.value) node.disabled = true;
    if (node.children) markDisabled(node.children);
  });
}

/**
 * 按名称排序树节点
 */
function sortTree(nodes: PageComponentNode[]): void {
  nodes.sort((a, b) => a.label.localeCompare(b.label));
  nodes.forEach((node) => node.children && sortTree(node.children));
}

/**
 * 页面组件选项树
 */
export const pageComponentTree = buildTree();

/**
 * 节点筛选：名称与文件路径都参与匹配，输入 index 可筛出所有主页
 */
export function filterPageComponent(
  query: string,
  node: { label?: string; value?: string },
): boolean {
  if (!query) return true;
  const keyword = query.toLowerCase();
  return (
    (node.label ?? "").toLowerCase().includes(keyword) ||
    (node.value ?? "").toLowerCase().includes(keyword)
  );
}
