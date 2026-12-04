import { computed, ref } from "vue";
import MenuAPI from "@/api/system/menu";
import type { MenuForm } from "@/api/system/menu";
import { matchIcon } from "@/utils/icon";
import { resolveAiRoutePath } from "../utils/menu-tree";

/**
 * 菜单表单 AI 推断：访问路径、权限标识与图标的推断、撤销与失效控制
 *
 * formData 与派生状态由调用方传入（共享同一引用），
 * 推断只写入当前菜单类型实际使用的字段；关闭/清空/切换类型递增序号使旧结果失效
 */

interface AiContext {
  formData: MenuForm;
  /** 弹窗可见状态，关闭后旧推断结果失效 */
  dialogVisible: () => boolean;
  isButton: () => boolean;
  isPage: () => boolean;
  /** 按访问地址派生的路由名称（页面 computed） */
  derivedRouteName: () => string;
  /** 表单引用，用于推断后清除校验 */
  clearValidate: (fields?: string[]) => void;
}

export function useMenuAiFill(ctx: AiContext) {
  const aiLoading = ref(false);
  const aiFilledTip = ref("");
  let aiSequence = 0;
  let aiSnapshot: Pick<MenuForm, "routePath" | "routeName" | "perm" | "icon"> | null = null;

  const aiTip = computed(() =>
    ctx.formData.name?.trim() ? "根据菜单名称推断访问路径、权限标识" : "先填写菜单名称",
  );

  /**
   * AI 推断访问路径与权限标识
   */
  async function handleAiFill(): Promise<void> {
    if (aiLoading.value) return;
    const name = ctx.formData.name?.trim();
    if (!name) return;

    aiLoading.value = true;
    // 关闭、清空或切换类型会递增序号，使旧推断结果失效
    const sequence = ++aiSequence;
    // 记录推断前的值，供撤销恢复；AI 会写入的全部字段都要进快照
    aiSnapshot = {
      routePath: ctx.formData.routePath,
      routeName: ctx.formData.routeName,
      perm: ctx.formData.perm,
      icon: ctx.formData.icon,
    };
    try {
      const result = await MenuAPI.aiFill({
        name,
        type: ctx.formData.type,
        parentId: ctx.formData.parentId,
      });
      if (sequence !== aiSequence || !ctx.dialogVisible()) return;

      // 只回填当前类型实际使用的字段：按钮只认权限标识，目录与页面补访问路径与图标
      const filled: string[] = [];
      const aiRoutePath = result.routePath ? resolveAiRoutePath(result.routePath) : "";
      if (aiRoutePath && !ctx.isButton()) {
        ctx.formData.routePath = aiRoutePath;
        filled.push(`访问路径 ${aiRoutePath}`);

        // 路由名称按访问地址派生，与访问路径保持同源；用户已手填时不覆盖
        if (ctx.isPage() && !ctx.formData.routeName?.trim() && ctx.derivedRouteName()) {
          ctx.formData.routeName = ctx.derivedRouteName();
          filled.push(`路由名称 ${ctx.derivedRouteName()}`);
        }
      }
      if (result.perm && ctx.isButton()) {
        ctx.formData.perm = result.perm;
        filled.push(`权限标识 ${result.perm}`);
      }
      // 图标由关键词匹配前端图标库，匹配不到就不填
      if (!ctx.isButton()) {
        const icon = await matchIcon(result.iconKeywords ?? []);
        if (icon) {
          ctx.formData.icon = icon;
          filled.push(`图标 ${icon}`);
        }
      }
      if (filled.length === 0) {
        clearAiFill();
        ElMessage.warning("AI 未推断出可用结果");
        return;
      }

      aiFilledTip.value = `已推断 ${filled.join("、")}`;
      ctx.clearValidate(["routePath", "perm"]);
    } catch {
      // 业务异常已由请求拦截器统一提示后端 message（含 AI 未开启的具体原因）
      if (sequence === aiSequence) clearAiFill();
    } finally {
      if (sequence === aiSequence) aiLoading.value = false;
    }
  }

  /**
   * 恢复到 AI 推断前的值
   */
  function handleAiUndo(): void {
    if (!aiSnapshot) return;

    ctx.formData.routePath = aiSnapshot.routePath;
    ctx.formData.routeName = aiSnapshot.routeName;
    ctx.formData.perm = aiSnapshot.perm;
    ctx.formData.icon = aiSnapshot.icon;
    clearAiFill();
    ctx.clearValidate(["routePath", "perm"]);
    ElMessage.info("已撤销 AI 推断");
  }

  /**
   * 清空 AI 推断结果与快照
   */
  function clearAiFill(): void {
    aiSequence += 1;
    aiLoading.value = false;
    aiSnapshot = null;
    aiFilledTip.value = "";
  }

  return { aiLoading, aiFilledTip, aiTip, handleAiFill, handleAiUndo, clearAiFill };
}
