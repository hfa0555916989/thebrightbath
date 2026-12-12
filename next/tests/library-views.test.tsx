import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ChapterView } from "@/db/library";
import { buildView, type ViewUser } from "@/views/context";
import { ChapterLocked } from "@/views/library/ChapterLocked";
import { ChapterShow } from "@/views/library/ChapterShow";
import { LibraryIndex } from "@/views/library/LibraryIndex";

const view = (user: ViewUser = null) => buildView({}, user, {}, "/");
const clean = (html: string) => expect(html).not.toMatch(/undefined|\bNaN\b|\[object|TODO\(blade\)/);
const ch = (over: Partial<ChapterView> = {}): ChapterView => ({ id: 1, slug: "ch-1", title: "فصل <أول>", excerpt: "ملخص", order: 3, is_free: true, content_html: "<p>نص الفصل</p>", cover_url: null, ...over });

describe("المكتبة (الواجهات)", () => {
  it("الفهرس: العدد والروابط وحالة المجاني/المقفل حسب المستخدم", () => {
    const chapters = [ch(), ch({ id: 2, slug: "ch-2", title: "مدفوع", is_free: false })];
    const guest = renderToStaticMarkup(<LibraryIndex view={view()} chapters={chapters} />);
    clean(guest);
    expect(guest).toContain("فصل &lt;أول&gt;");
    expect(guest).toContain('href="/library/ch-1"');
    expect(guest).toContain("مقفل");
    expect(guest).toMatch(/عرض\s*<i/);
    const sub = renderToStaticMarkup(<LibraryIndex view={view({ id: 1, name: "م", email: "a@x.test", role: "client", has_book_access: true })} chapters={chapters} />);
    expect(sub).toContain("bg-brand-DEFAULT text-white px-4 py-2");
  });

  it("الفهرس: بلا فصول يعرض ثمانية فصول تجريبية وعدّاد 0", () => {
    const html = renderToStaticMarkup(<LibraryIndex view={view()} chapters={[]} />);
    expect(html).toContain("مقدمة في الإرشاد المهني");
    expect(html).toContain("بناء المسار المهني");
    expect(html).toContain('href="#"');
    expect(html).toContain(">0<");
  });

  it("الفصل: العنوان والمحتوى كما هو والغلاف", () => {
    const html = renderToStaticMarkup(<ChapterShow view={view()} chapter={ch({ cover_url: "/uploads/c.png" })} />);
    clean(html);
    expect(html).toContain("<p>نص الفصل</p>");
    expect(html).toContain("فصل مجاني");
    expect(html).toContain('src="/uploads/c.png"');
  });

  it("الفصل: المحتوى null يعرض النص التجريبي، وغير المجاني بلا شارة «فصل مجاني»", () => {
    const html = renderToStaticMarkup(<ChapterShow view={view()} chapter={ch({ content_html: null, is_free: false })} />);
    expect(html).toContain("الإرشاد المهني هو عملية منظمة");
    expect(html).not.toContain("فصل مجاني");
  });

  it("المقفل: زر الدخول للزائر فقط", () => {
    expect(renderToStaticMarkup(<ChapterLocked view={view()} chapter={ch()} />)).toContain('href="/auth/access"');
    const member = renderToStaticMarkup(<ChapterLocked view={view({ id: 1, name: "م", email: "a@x.test", role: "client" })} chapter={ch()} />);
    expect(member).not.toContain('href="/auth/access"');
    expect(member).toContain('href="/contact"');
  });
});
