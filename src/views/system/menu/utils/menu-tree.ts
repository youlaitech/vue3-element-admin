import type { MenuItem } from "@/api/system/menu";
import type { OptionItem } from "@/api/common";
import { MenuTypeEnum } from "@/enums";
import { CommonStatus } from "@/enums";
import { joinRoutePath } from "@/utils";

/**
 * 菜单树纯函数：查找、祖先链、选项转换、排序与权限模块推导
 *
 * 无响应式依赖，全部以参数传入
 */

/**
 * 从菜单树中查找菜单及其祖先链
 *
 * @param menus 菜单树
 * @param id 目标菜单 ID
 * @param trail 已遍历的祖先
 */
export function findMenuTrail(menus: MenuItem[], id?: string, trail: MenuItem[] = []): MenuItem[] {
  if (!id) return [];

  for (const menu of menus) {
    const next = [...trail, menu];
    if (menu.id === id) return next;

    const hit = findMenuTrail(menu.children ?? [], id, next);
    if (hit.length) return hit;
  }

  return [];
}

/**
 * 从菜单树中查找菜单
 *
 * @param menus 菜单树
 * @param id 目标菜单 ID
 */
export function findMenuById(menus: MenuItem[], id?: string): MenuItem | undefined {
  return findMenuTrail(menus, id).pop();
}

/**
 * 菜单树转为下拉选项树
 *
 * @param menus 菜单树
 */
export function toMenuOptions(menus: MenuItem[]): OptionItem[] {
  return menus.map((menu) => ({
    value: menu.id,
    label: menu.name,
    children: toMenuOptions(menu.children ?? []),
  }));
}

/**
 * 同级菜单的下一个排序值，让新增的菜单排在末尾
 *
 * @param menus 菜单树
 * @param parentId 上级菜单 ID
 */
export function resolveNextSort(menus: MenuItem[], parentId: string): number {
  const siblings = parentId === "0" ? menus : (findMenuById(menus, parentId)?.children ?? []);
  return siblings.reduce((max, item) => Math.max(max, item.sort ?? 0), 0) + 1;
}

/**
 * 同级页面已有按钮的权限模块名，取出现次数最多的那一段
 *
 * @param menus 菜单树
 * @param parentId 上级菜单 ID
 */
export function resolveSiblingPermModule(menus: MenuItem[], parentId: string): string {
  const siblings = parentId === "0" ? menus : (findMenuById(menus, parentId)?.children ?? []);
  const counter = new Map<string, number>();

  siblings.forEach((sibling) =>
    (sibling.children ?? []).forEach((child) => {
      if (child.type !== MenuTypeEnum.BUTTON) return;
      const module = child.perm?.split(":")[0];
      if (module) counter.set(module, (counter.get(module) ?? 0) + 1);
    }),
  );

  let module = "";
  let max = 0;
  counter.forEach((count, name) => {
    if (count > max) {
      max = count;
      module = name;
    }
  });
  return module;
}

/**
 * 访问路径只保留最后一段
 * 该字段只存当前这一级的路径片段，上级路径由系统拼接；AI 偶尔会返回带上级的完整地址
 *
 * @param routePath AI 返回的访问路径
 */
export function resolveAiRoutePath(routePath: string): string {
  return routePath.trim().split("/").filter(Boolean).pop() ?? "";
}

/**
 * 判断菜单是否位于指定子树内（含自身）
 *
 * @param root 子树根节点
 * @param targetId 目标菜单 ID
 */
export function isMenuInSubtree(root: MenuItem | undefined, targetId?: string): boolean {
  if (!root || !targetId) return false;
  if (root.id === targetId) return true;
  return (root.children ?? []).some((child) => isMenuInSubtree(child, targetId));
}

/**
 * 按访问地址生成路由名称
 *
 * @param path 完整访问地址，如 /system/user
 */
export function deriveRouteName(path: string): string {
  return path
    .split(/[/\-_]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join("");
}

/**
 * 判断状态是否为启用
 */
export function isStatusEnabled(value?: number | boolean): boolean {
  return value === CommonStatus.ENABLED || value === true;
}

/**
 * 统计菜单树节点总数（含子级）
 *
 * @param menus 菜单树
 */
export function countMenus(menus: MenuItem[]): number {
  return menus.reduce((total, menu) => total + 1 + countMenus(menu.children ?? []), 0);
}

/**
 * 菜单的完整访问地址
 *
 * @param list 菜单树
 * @param row 当前菜单行
 */
export function getMenuAccessPath(list: MenuItem[], row: Partial<MenuItem>): string {
  if (row.type === MenuTypeEnum.EXTERNAL) return row.externalUrl ?? "";
  if (row.type === MenuTypeEnum.BUTTON) return "";
  return findMenuTrail(list, row.id).reduce(
    (path, menu) => joinRoutePath(path, menu.routePath),
    "",
  );
}
