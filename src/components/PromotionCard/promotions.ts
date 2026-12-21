import monitorImage from "@/assets/promotions/monitor.webp";
import trophyImage from "@/assets/promotions/gstar.webp";

interface PromotionContent {
  /** 关闭记录按 ID 隔离，下一期活动应使用新 ID。 */
  id: string;
  label: string;
  title: string;
  shortTitle: string;
  description: string;
  action: string;
  image: string;
  startsAt?: number;
  endsAt?: number;
}

type Promotion = PromotionContent &
  ({ type: "sponsor" | "project"; url: string } | { type: "gstar"; url?: never });

/** 首页快捷入口和侧栏共用活动时间，侧栏的隐藏偏好只作用于卡片。 */
export function isPromotionActive(item: Promotion, time: number): boolean {
  return time >= (item.startsAt ?? 0) && time < (item.endsAt ?? Infinity);
}

/** 按数组顺序轮播，活动截止时间为不包含的上界。 */
export const promotions: Promotion[] = [
  {
    type: "gstar",
    id: "gstar-2026",
    label: "开源活动",
    shortTitle: "G-Star 评选",
    title: "为有来开源投一票",
    description: "G-Star 年度评选",
    action: "参与投票",
    image: trophyImage,
    startsAt: Date.parse("2026-12-01T00:00:00+08:00"),
    endsAt: Date.parse("2027-01-01T00:00:00+08:00"),
  },
  {
    type: "sponsor",
    id: "benq-rd280ug",
    label: "合作推广",
    shortTitle: "编程显示器推荐",
    title: "写代码，选什么屏？",
    description: "明基 RD280UG 使用体验",
    action: "阅读评测",
    image: monitorImage,
    url: "https://juejin.cn/post/7720206215184007206",
  },
];

/** 按实际剩余时长向下取整，最后一天逐步切换为小时、分钟和秒。 */
export function formatCountdown(endsAt: number, now: number): string {
  const seconds = Math.ceil((endsAt - now) / 1000);
  if (seconds <= 0) return "";
  if (seconds >= 86400) return `剩 ${Math.floor(seconds / 86400)} 天`;
  if (seconds >= 3600) return `剩 ${Math.floor(seconds / 3600)} 小时`;
  if (seconds >= 60) return `剩 ${Math.floor(seconds / 60)} 分钟`;
  return `剩 ${seconds} 秒`;
}
