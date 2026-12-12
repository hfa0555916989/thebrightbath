import { describe, expect, it } from "vitest";
import { diffForHumans } from "@/views/diff";

const now = new Date("2026-10-10T12:00:00Z");
const ago = (seconds: number) => diffForHumans(new Date(now.getTime() - seconds * 1000), now);

describe("diffForHumans بالعربية", () => {
  it("يختار أكبر وحدة ويصرّف المثنى والجمع كما في Carbon", () => {
    expect(ago(0)).toBe("منذ لحظات");
    expect(ago(1)).toBe("منذ ثانية");
    expect(ago(30)).toBe("منذ 30 ثانية");
    expect(ago(60)).toBe("منذ دقيقة");
    expect(ago(120)).toBe("منذ دقيقتين");
    expect(ago(5 * 60)).toBe("منذ 5 دقائق");
    expect(ago(11 * 60)).toBe("منذ 11 دقيقة");
    expect(ago(3600)).toBe("منذ ساعة");
    expect(ago(2 * 3600 + 900)).toBe("منذ ساعتين");
    expect(ago(86400)).toBe("منذ يوم");
    expect(ago(3 * 86400)).toBe("منذ 3 أيام");
    expect(ago(7 * 86400)).toBe("منذ أسبوع");
    expect(ago(60 * 86400)).toBe("منذ شهرين");
    expect(ago(400 * 86400)).toBe("منذ سنة");
  });

  it("المستقبل يبدأ بـ بعد", () => {
    expect(diffForHumans(new Date(now.getTime() + 3 * 3600_000), now)).toBe("بعد 3 ساعات");
  });
});
