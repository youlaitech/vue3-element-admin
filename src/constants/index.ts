/**
 * 应用存储前缀
 */
export const APP_PREFIX = "vea";

/** 演示账号和社区推广仅在开发环境及官方演示站显示。 */
export const IS_DEMO_SITE = import.meta.env.DEV || location.hostname === "admin.youlai.tech";

/**
 * 超级管理员角色标识，拥有系统最高权限
 */
export const ROLE_ROOT = "ROOT";

/**
 * 平台租户 ID，用于识别平台租户（不参与套餐/菜单配置）
 */
export const PLATFORM_TENANT_ID = 0;

/**
 * 存储键名常量，命名规则：{APP_PREFIX}:{分类}:{具体名称}
 */
export const STORAGE_KEYS = {
  // 认证
  ACCESS_TOKEN: `${APP_PREFIX}:auth:access_token`,
  REFRESH_TOKEN: `${APP_PREFIX}:auth:refresh_token`,
  REMEMBER_ME: `${APP_PREFIX}:auth:remember_me`,

  // 租户
  TENANT_ID: `${APP_PREFIX}:tenant:id`,
  TENANT_INFO: `${APP_PREFIX}:tenant:info`,

  // 系统
  DICT_CACHE: `${APP_PREFIX}:system:dict_cache`,

  // UI
  PROMOTION_COMPACT: `${APP_PREFIX}:ui:promotion_compact`,
  PROMOTION_DISMISSALS: `${APP_PREFIX}:ui:promotion_dismissals`,
  SHOW_TAGS_VIEW: `${APP_PREFIX}:ui:show_tags_view`,
  TAGS_VIEW_STYLE: `${APP_PREFIX}:ui:tags_view_style`,
  SHOW_APP_LOGO: `${APP_PREFIX}:ui:show_app_logo`,
  SHOW_WATERMARK: `${APP_PREFIX}:ui:show_watermark`,
  PAGE_SWITCHING_ANIMATION: `${APP_PREFIX}:ui:page_switching_animation`,
  LAYOUT: `${APP_PREFIX}:ui:layout`,
  SIDEBAR_COLOR_SCHEME: `${APP_PREFIX}:ui:sidebar_color_scheme`,
  THEME: `${APP_PREFIX}:ui:theme`,
  THEME_PALETTE: `${APP_PREFIX}:ui:theme_palette`,
  THEME_COLORS: `${APP_PREFIX}:ui:theme_colors`,
  GRAY_MODE: `${APP_PREFIX}:ui:gray_mode`,
  COLOR_WEAK: `${APP_PREFIX}:ui:color_weak`,

  // 应用
  DEVICE: `${APP_PREFIX}:app:device`,
  SIZE: `${APP_PREFIX}:app:size`,
  LANGUAGE: `${APP_PREFIX}:app:language`,
  SIDEBAR_STATUS: `${APP_PREFIX}:app:sidebar_status`,
  ACTIVE_TOP_MENU_PATH: `${APP_PREFIX}:app:active_top_menu_path`,
} as const;
