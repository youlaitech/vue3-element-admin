/**
 * 账号安全展示工具：打码与空值占位
 *
 * 纯函数，无响应式依赖；供个人中心资料展示与安全设置卡片共用
 */

/**
 * 空值统一显示占位符
 */
export function formatValue(value?: Date | string) {
  return value ? String(value) : "-";
}

/**
 * 从弹窗结果里取出输入值
 */
export function getPromptValue(result: unknown) {
  if (result && typeof result === "object" && "value" in result) {
    return String(result.value || "");
  }
  return "";
}

/**
 * 手机号中间四位打码
 */
export function maskMobile(mobile?: string) {
  if (!mobile) return "";
  return mobile.replace(/^(\d{3})\d{4}(\d{4})$/, "$1****$2");
}

/**
 * 邮箱名打码
 */
export function maskEmail(email?: string) {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  if (name.length <= 2) return `${name[0] || ""}***@${domain}`;
  return `${name.slice(0, 2)}***@${domain}`;
}
