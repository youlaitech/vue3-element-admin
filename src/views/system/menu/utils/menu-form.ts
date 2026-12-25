import type { MenuForm } from "@/api/system/menu";
import { MenuTypeEnum } from "@/enums";
import { normalizeMenuPath } from "@/router/view-registry";
import { isStatusEnabled } from "./menu-tree";

/**
 * 按菜单类型清理无关字段
 */
export function buildMenuPayload(formData: MenuForm, derivedRouteName: string): MenuForm {
  const isPage = formData.type === MenuTypeEnum.MENU;
  const payload: MenuForm = {
    ...formData,
    name: formData.name?.trim(),
    routeName: formData.routeName?.trim() || undefined,
    routePath: formData.routePath?.trim() || undefined,
    component: formData.component ? normalizeMenuPath(formData.component) : undefined,
    externalUrl: formData.externalUrl?.trim() || undefined,
    redirect: formData.redirect?.trim() || undefined,
    params: formData.params?.filter((item) => item.key && item.value) ?? [],
    // 后端按 前缀:动作 拼接，去掉末尾冒号避免出现 sys:user::list
    buttonPermPrefix: formData.buttonPermPrefix?.trim().replace(/:+$/, "") || undefined,
  };

  if (formData.type === MenuTypeEnum.CATALOG) {
    payload.routeName = undefined;
    payload.component = undefined;
    payload.externalUrl = undefined;
    payload.perm = undefined;
    payload.keepAlive = undefined;
    payload.params = [];
  }

  if (isPage) {
    payload.externalUrl = undefined;
    payload.redirect = undefined;
    payload.perm = undefined;
  }

  if (formData.type === MenuTypeEnum.EXTERNAL) {
    payload.perm = undefined;
    payload.redirect = undefined;
    payload.params = [];

    if (payload.component !== "iframe") {
      // 新标签页：不需要路由名称、路径、缓存
      payload.routeName = undefined;
      payload.routePath = undefined;
      payload.component = undefined;
      payload.keepAlive = undefined;
    }
  }

  if (formData.type === MenuTypeEnum.BUTTON) {
    payload.routeName = undefined;
    payload.routePath = undefined;
    payload.component = undefined;
    payload.externalUrl = undefined;
    payload.redirect = undefined;
    payload.icon = undefined;
    payload.keepAlive = undefined;
    payload.params = [];
  }

  // 按钮权限仅页面类型可选，其他类型不带
  if (!isPage) {
    payload.generateCrudButtons = undefined;
    payload.buttonPermPrefix = undefined;
  }

  // 路由名称用于程序内部定位页面，留空时按访问地址生成；关闭缓存时不下发
  if (payload.keepAlive && isStatusEnabled(payload.keepAlive)) {
    payload.routeName = payload.routeName || derivedRouteName;
  } else {
    payload.routeName = undefined;
  }

  return payload;
}
