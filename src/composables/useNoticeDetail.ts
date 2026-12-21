import { onDeactivated, onScopeDispose, ref, shallowRef, watch } from "vue";
import NoticeAPI, { type NoticeDetail } from "@/api/system/notice";
import { authSessionRevision } from "@/utils/auth";

// 详情接口会将通知标为已读。两个入口各自持有弹窗，只共享刷新信号。
const readRevision = ref(0);

export function notifyNoticeRead(): void {
  readRevision.value++;
}

/** 同步已读状态，只有最后一次点击可以打开详情。 */
export function useNoticeDetail(refresh: () => void | Promise<void>) {
  const detail = shallowRef<NoticeDetail | null>(null);
  const dialogVisible = ref(false);
  let sequence = 0;

  function closeDetail(): void {
    sequence++;
    dialogVisible.value = false;
    detail.value = null;
  }

  async function readNotice(id: string): Promise<void> {
    const current = ++sequence;
    const session = authSessionRevision.value;
    const data = await NoticeAPI.getDetail(id);
    if (session !== authSessionRevision.value) return;

    // 即使用户已经点击另一条通知，先前的阅读仍可能在服务端生效。
    notifyNoticeRead();
    if (current !== sequence) return;
    detail.value = data;
    dialogVisible.value = true;
  }

  watch(readRevision, () => refresh());
  watch(authSessionRevision, closeDetail);
  onDeactivated(closeDetail);
  onScopeDispose(closeDetail);

  return { detail, dialogVisible, readNotice, closeDetail };
}
