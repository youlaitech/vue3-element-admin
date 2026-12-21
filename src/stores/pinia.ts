import type { App } from "vue";
import { createPinia } from "pinia";

// store 模块只从这里取实例，经桶文件取会形成循环依赖
export const store = createPinia();

/**
 * 注册 pinia 实例
 */
export function setupStore(app: App<Element>): void {
  app.use(store);
}
