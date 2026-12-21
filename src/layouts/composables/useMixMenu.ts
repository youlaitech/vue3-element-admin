import type { LocationQueryRaw, RouteRecordRaw } from "vue-router";
import { useLayout } from "./useLayout";
import { useAppStore, usePermissionStore } from "@/stores";
import { isExternal } from "@/utils/index";

/**
 * 混合布局的顶部菜单与激活路径
 */
export function useMixMenu() {
  const route = useRoute();
  const router = useRouter();

  const appStore = useAppStore();
  const permissionStore = usePermissionStore();

  const { activeTopMenuPath, sideMenuRoutes } = useLayout();

  const topMenuItems = computed(() =>
    permissionStore.routes
      .filter((item) => !item.meta?.hidden)
      .map((item) => {
        if (item.meta?.title) return item;
        const visibleChildren = (item.children ?? []).filter((child) => !child.meta?.hidden);
        const page =
          visibleChildren.length === 1 && (item.path === "/" || visibleChildren[0].path === "")
            ? visibleChildren[0]
            : undefined;
        return page ? { ...item, meta: { ...item.meta, ...page.meta } } : item;
      }),
  );

  // 侧边菜单有可见项时才展示
  const showSideMenu = computed(() => {
    const hasVisible = (menus: RouteRecordRaw[]): boolean =>
      menus.some(
        (menu) => !menu.meta?.hidden && (!menu.children?.length || hasVisible(menu.children)),
      );
    return hasVisible(sideMenuRoutes.value);
  });

  // 解析当前侧边菜单激活路径
  const activeSideMenuPath = computed(() => {
    const { meta, query, path } = route;
    // 跳转隐藏页时可通过 query.activeMenu 动态指定来源菜单，多个列表共用同一页时高亮各自来源
    if (typeof query.activeMenu === "string" && query.activeMenu !== "") {
      return query.activeMenu;
    }
    return typeof meta?.activeMenu === "string" ? meta.activeMenu : path;
  });

  /**
   * 解析混合布局侧边菜单路径
   */
  function resolvePath(routePath: string): string {
    if (isExternal(routePath)) return routePath;
    if (routePath.startsWith("/")) return activeTopMenuPath.value + routePath;
    return `${activeTopMenuPath.value}/${routePath}`;
  }

  /**
   * 从当前路由找到所属顶部菜单，单页菜单直接使用自身路径
   */
  function extractTopMenuPath(path: string): string {
    const matched = permissionStore.routes.find(
      (item) => item.path === path || (item.path !== "/" && path.startsWith(`${item.path}/`)),
    );
    return matched?.path ?? "/";
  }

  function openExternalMenu(url: string): void {
    const isSameOrigin = url.startsWith(`${window.location.origin}/`);
    window.open(url, "_blank", isSameOrigin ? undefined : "noopener,noreferrer");
  }

  /**
   * 切换顶部菜单并进入第一个可访问页面
   */
  function handleTopMenuSelect(menuPath: string) {
    if (isExternal(menuPath)) {
      openExternalMenu(menuPath);
      return;
    }
    if (menuPath === activeTopMenuPath.value) {
      if (menuPath === "/" && route.path !== "/dashboard") {
        void router.push("/");
      }
      return;
    }

    appStore.setActiveTopMenuPath(menuPath);
    permissionStore.setMixLayoutSideMenus(menuPath);
    if (showSideMenu.value) {
      navigateToFirstMenu(permissionStore.mixLayoutSideMenus);
    } else {
      void router.push(menuPath);
    }
  }

  /**
   * 进入菜单树中的第一个叶子页面
   */
  function navigateToFirstMenu(menus: RouteRecordRaw[]) {
    const first = menus.find((menu) => !menu.meta?.hidden);
    if (!first) return;

    if (first.children?.length) {
      navigateToFirstMenu(first.children);
    } else if (first.name) {
      void router.push({
        name: first.name,
        query:
          typeof first.meta?.params === "object"
            ? (first.meta.params as LocationQueryRaw)
            : undefined,
      });
    }
  }

  // 路由变化时保持顶部菜单和侧边菜单同步
  watch(
    () => route.path,
    (newPath) => {
      const topMenuPath = extractTopMenuPath(newPath);
      const isTopMenuChanged = topMenuPath !== activeTopMenuPath.value;

      if (isTopMenuChanged) {
        appStore.setActiveTopMenuPath(topMenuPath);
      }

      if (isTopMenuChanged || permissionStore.mixLayoutSideMenus.length === 0) {
        permissionStore.setMixLayoutSideMenus(topMenuPath);
      }
    },
    { immediate: true },
  );

  return {
    topMenuItems,
    showSideMenu,
    activeSideMenuPath,
    activeTopMenuPath,
    sideMenuRoutes,
    resolvePath,
    handleTopMenuSelect,
  };
}
