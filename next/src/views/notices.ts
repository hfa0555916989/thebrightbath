import { encodeFlash, type Flash } from "./flash";

/**
 * A page cannot write cookies, so when it must redirect with a message it appends
 * `?notice=<code>`; proxy.ts turns a known code into that render's flash message.
 * Codes are looked up here, never echoed, so a link cannot show arbitrary text.
 */
export const NOTICES = {
  reset_invalid: { error: "رابط استعادة كلمة المرور غير صالح أو منتهي الصلاحية." },
  booking_wait_for_approval: { info: "يرجى الانتظار حتى يوافق المستشار على طلب الحجز" },
  session_pay_first: { info: "يرجى إكمال الدفع أولاً للانضمام للجلسة." },
  session_not_confirmed: { error: "لا يمكن الانضمام إلى جلسة غير مؤكدة." },
  admin_denied: { error: "غير مصرح لك بالوصول إلى لوحة التحكم" },
  booking_rejected: { error: "تم رفض طلب الحجز من قبل المستشار" },
} as const satisfies Record<string, Flash>;

export type NoticeCode = keyof typeof NOTICES;

export const withNotice = (path: string, code: NoticeCode): string => `${path}${path.includes("?") ? "&" : "?"}notice=${code}`;

export function noticeFlash(code: string | null): string | null {
  return code !== null && Object.hasOwn(NOTICES, code) ? encodeFlash(NOTICES[code as NoticeCode]) : null;
}
