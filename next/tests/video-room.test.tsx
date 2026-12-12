import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { buildView } from "@/views/context";
import { arabicLongDate, VideoRoom, type RoomProps } from "@/views/video-call/Room";

const view = buildView({}, { id: 1, name: "م", email: "m@x.test", role: "counselor" }, {}, "/");
const base: RoomProps = {
  view,
  booking: { id: 9, booking_number: "BK-9", booking_date: "2026-10-10", start_time: "10:00:00", end_time: "10:30:00", join_opens_at: new Date("2026-10-10T06:50:00Z") },
  videoCallId: 4,
  state: "live",
  roomUrl: "https://daily.test/room",
  token: "tok</script><script>alert(1)",
  isConsultant: true,
  otherUserName: "عميل",
  files: [{ id: 1, name: "a.pdf", size: "1 KB", user_name: "عميل", mine: false, time: "10:00", url: "/video-call/files/1" }],
  joinOpensMinutesBefore: 10,
};
const render = (over: Partial<RoomProps> = {}) => {
  const warn = vi.spyOn(console, "error").mockImplementation(() => {});
  const markup = renderToStaticMarkup(<VideoRoom {...base} {...over} />);
  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
  return markup;
};

describe("غرفة الجلسة", () => {
  it("التاريخ بالعربية مثل Carbon", () => {
    expect(arabicLongDate("2026-10-10")).toBe("السبت 10 أكتوبر 2026");
    expect(arabicLongDate("2026-01-01")).toBe("الخميس 1 يناير 2026");
  });

  it("مباشرة: الإطار وسكربت Daily، ولا يُفلت التوكن من وسم السكربت", () => {
    const m = render();
    expect(m).toContain('id="daily-frame"');
    expect(m).toContain("https://unpkg.com/@daily-co/daily-js");
    expect(m).toContain("https://daily.test/room");
    expect(m).not.toContain("</script><script>alert(1)");
    expect(m).toContain("\\u003c/script");
  });

  it("زر إنهاء الجلسة للمستشار فقط وإلى الرابط الصحيح", () => {
    expect(render()).toContain('action="/video-call/9/end"');
    expect(render({ isConsultant: false })).not.toContain("إنهاء الجلسة");
    expect(render({ state: "waiting" })).not.toContain("إنهاء الجلسة");
  });

  it("الانتظار: عدّاد ووقت الفتح وبلا Daily", () => {
    const m = render({ state: "waiting", roomUrl: null, token: null });
    expect(m).toContain('id="countdown"');
    expect(m).toContain("قبل الموعد بـ 10 دقائق");
    expect(m).toContain("09:50 AM");
    expect(m).toContain("1791615000000");
    expect(m).not.toContain("daily-co");
  });

  it("منتهية وغير متاحة", () => {
    expect(render({ state: "ended" })).toContain("انتهت الجلسة");
    const off = render({ state: "unavailable" });
    expect(off).toContain("تعذر فتح غرفة الجلسة حاليًا");
    expect(off).not.toContain("daily-co");
  });

  it("الملفات تُمرَّر لقائمة الجانب وروابط الرفع حقيقية", () => {
    const m = render();
    expect(m).toContain("/video-call/4/files");
    expect(m).toContain("/video-call/4/upload");
    expect(m).toContain("a.pdf");
  });
});
