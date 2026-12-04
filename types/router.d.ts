import "vue-router";

declare module "vue-router" {
  /**
   * 项目路由元信息扩展
   */
  interface RouteMeta {
    /** 路由标题 */
    title?: string;
    /** 路由类型 */
    type?: string;
    /** 菜单图标 */
    icon?: string;
    /** 是否在侧边栏隐藏 */
    hidden?: boolean;
    /** 是否固定在标签栏 */
    affix?: boolean;
    /** 是否开启页面缓存 */
    keepAlive?: boolean;
    /** 是否在面包屑中显示，false 为隐藏 */
    breadcrumb?: boolean;
    /** 当前路由高亮的菜单路径 */
    activeMenu?: string;
    /** 路由参数 */
    params?: Record<string, unknown>;
    /** 外链地址 */
    externalUrl?: string;
    /** 可访问的角色集合 */
    roles?: string[];
  }
}
