import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ADMIN_PLACEHOLDER, extractRoutes } from "../scripts/laravel-routes.mjs";
import { laravelRoutes } from "../scripts/generate-routes.mjs";
import { routeManifest } from "@/lib/route-manifest";
import { route, routeExists, routeMethods, routePath } from "@/lib/routes";

const LARAVEL = fileURLToPath(new URL("../../", import.meta.url));
const hasLaravel = existsSync(join(LARAVEL, "routes/web.php"));

describe.skipIf(!hasLaravel)("تطابق الروابط مع Laravel", () => {
  it("المانيفست المولَّد يطابق ملفات routes/ الحالية (إن اختلف: node scripts/generate-routes.mjs)", () => {
    expect(JSON.parse(JSON.stringify(routeManifest))).toEqual(laravelRoutes());
  });

  /** كل route('...') مستخدم في الـ views والإيميلات والكونترولرات لازم يكون معرّفًا */
  it("كل اسم مسار تستخدمه عروض Laravel وكوده موجود في Next", () => {
    const used = new Set<string>();
    const scan = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) scan(full);
        else if (full.endsWith(".php")) {
          for (const m of readFileSync(full, "utf8").matchAll(/(?<![\w>])(?:route|routeIs|redirect\(\)->route)\(\s*'([a-z0-9][a-z0-9._-]*)'/g)) used.add(m[1]!);
        }
      }
    };
    scan(join(LARAVEL, "app"));
    scan(join(LARAVEL, "resources"));

    // route('meeting.join') في my-bookings.blade.php مسار غير معرّف في Laravel نفسه (خطأ كامن): الصحيح video-call.join
    const knownBroken = new Set(["meeting.join", "type"]);
    const missing = [...used].filter((name) => !knownBroken.has(name) && !routeExists(name));

    expect(used.size).toBeGreaterThan(100);
    expect(missing).toEqual([]);
  });
});

describe("المانيفست", () => {
  it("لا مسارين بنفس الطريقة والعنوان", () => {
    const seen = new Set<string>();
    for (const r of routeManifest) {
      for (const method of r.methods) {
        const key = `${method} ${r.uri}`;
        expect(seen.has(key), key).toBe(false);
        seen.add(key);
      }
    }
  });

  it("الأسماء فريدة", () => {
    const names = routeManifest.flatMap((r) => (r.name ? [r.name] : []));
    expect(new Set(names).size).toBe(names.length);
  });

  it("156 مسارًا: 155 من ملفات المسارات + /up", () => {
    expect(routeManifest).toHaveLength(156);
  });
});

describe("روابط محورية بالحرف (يجب ألا تتغير أبدًا)", () => {
  it.each([
    ["home", {}, "/"],
    ["login", {}, "/auth/access"],
    ["login.code", {}, "/auth/code"],
    ["login.code.verify", {}, "/auth/code/verify"],
    ["login.google.callback", {}, "/auth/google/callback"],
    ["login.apple.callback", {}, "/auth/apple/callback"],
    ["register", {}, "/register"],
    ["password.forgot", {}, "/forgot-password"],
    ["password.reset", { token: "abc" }, "/reset-password/abc"],
    ["verification.verify", { token: "abc" }, "/verify-email/abc"],
    ["client.dashboard", {}, "/dashboard"],
    ["consultant.dashboard", {}, "/consultant/dashboard"],
    ["admin.dashboard", {}, "/control-panel"],
    ["admin.bookings.show", { booking: 7 }, "/control-panel/bookings/7"],
    ["admin.consultants.schedule", { consultant: 3 }, "/control-panel/consultants/3/schedule"],
    ["admin.payment-settings.refund", { transaction: 9 }, "/control-panel/payment-settings/transactions/9/refund"],
    ["payment.neoleap.response", {}, "/payment/neoleap/response"],
    ["payment.neoleap.error", {}, "/payment/neoleap/error"],
    ["payment.success", {}, "/payment/success"],
    ["payment.initiate", { booking: 12 }, "/booking/12/pay"],
    ["video-call.join", { booking: 12 }, "/video-call/12/join"],
    ["consultations.show", { consultant: 4 }, "/consultations/4"],
    ["consultations.waiting-approval", { booking: 5 }, "/booking/5/waiting-approval"],
    ["consultant.booking.approve", { booking: 5 }, "/consultant/booking/5/approve"],
    ["assessments.result", { slug: "holland" }, "/assessments/holland/result"],
    ["career-book.show", { slug: "chapter-1" }, "/library/chapter-1"],
    ["analysis-models.download", { model: "swot" }, "/analysis-models/swot/download"],
    ["sitemap", {}, "/sitemap.xml"],
    ["logout", {}, "/logout"],
  ] as const)("%s → %s", (name, params, expected) => {
    expect(routePath(name as never, params as never)).toBe(expected);
  });
});

describe("route() كما في Laravel", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });

  it("route() مطلق باستخدام APP_URL، وroutePath() نسبي", () => {
    process.env.APP_URL = "https://thebrightbath.com/";
    expect(route("video-call.join", { booking: 12 })).toBe("https://thebrightbath.com/video-call/12/join");
    expect(routePath("video-call.join", { booking: 12 })).toBe("/video-call/12/join");
  });

  it("مسار الإدارة يتبع ADMIN_PATH ويُنظَّف من الشرطات المائلة", () => {
    process.env.ADMIN_PATH = "/bp-admin-7k2/";
    expect(routePath("admin.dashboard")).toBe("/bp-admin-7k2");
    expect(routePath("admin.bookings.index")).toBe("/bp-admin-7k2/bookings");
  });

  it("كائن له id يُستخدم مفتاحه (مثل تمرير الـ model)", () => {
    expect(routePath("admin.bookings.show", { booking: { id: 42 } })).toBe("/control-panel/bookings/42");
  });

  it("الباراميترات الزائدة تصير query string، والقيم الفارغة تُحذف", () => {
    expect(routePath("payment.failed", { error: "NOT CAPTURED" })).toBe("/payment/failed?error=NOT+CAPTURED");
    expect(routePath("payment.success", { payment_id: "600", extra: null })).toBe("/payment/success?payment_id=600");
  });

  it("قيم الباراميتر تُرمَّز", () => {
    expect(routePath("assessments.show", { slug: "مهني/نموذج" })).toBe("/assessments/%D9%85%D9%87%D9%86%D9%8A%2F%D9%86%D9%85%D9%88%D8%B0%D8%AC");
  });

  it("باراميتر ناقص أو اسم غير معروف يرمي خطأ", () => {
    expect(() => routePath("video-call.join", {} as never)).toThrow(/Missing required parameter \[booking\]/);
    expect(() => routePath("nope" as never)).toThrow(/not defined/);
  });

  it("طرق المسار", () => {
    expect(routeMethods("admin.consultants.update")).toEqual(["PUT", "PATCH"]);
    expect(routeMethods("payment.neoleap.response")).toEqual(["GET", "POST"]);
  });
});

describe("أنواع TypeScript تمنع روابط خاطئة وقت البناء", () => {
  it("باراميتر مطلوب ناقص أو اسم خاطئ لا يُترجم", () => {
    const never = () => {
      // @ts-expect-error الباراميتر booking مطلوب
      routePath("video-call.join", {});
      // @ts-expect-error اسم غير موجود
      routePath("no.such.route");
      // @ts-expect-error اسم الباراميتر خاطئ
      routePath("video-call.join", { id: 1 });
    };
    expect(never).toBeTypeOf("function");
  });
});

describe("مستخرج المسارات (على أمثلة صغيرة)", () => {
  const extract = (src: string, auth = "") =>
    extractRoutes([{ path: "web.php", src: `<?php\n${src}` }, { path: "auth.php", src: `<?php\n${auth}` }]);

  it("مجموعات متداخلة: prefix وname وmiddleware", () => {
    const routes = extract(`
      Route::middleware(['auth'])->prefix('a')->name('a.')->group(function () {
        Route::get('/x', fn () => 1)->name('x');
        Route::prefix('b')->name('b.')->group(function () {
          Route::post('/{id}', [C::class, 'm'])->name('y');
        });
      });
      Route::get('/after', fn () => 1)->name('after');`);

    expect(routes).toEqual([
      { methods: ["GET"], uri: "/a/x", name: "a.x", middleware: ["auth"] },
      { methods: ["POST"], uri: "/a/b/{id}", name: "a.b.y", middleware: ["auth"] },
      { methods: ["GET"], uri: "/after", name: "after", middleware: [] },
    ]);
  });

  it("match، وresource مع only وexcept، ومسار الإدارة", () => {
    const routes = extract(`
      Route::match(['get', 'post'], '/m', [C::class, 'm'])->name('m');
      Route::prefix(config('app.admin_path'))->name('admin.')->group(function () {
        Route::resource('book-chapters', C::class)->only(['index', 'show']);
        Route::resource('items', C::class)->except(['destroy', 'edit', 'create', 'store', 'show', 'update']);
      });`);

    expect(routes.map((r) => `${r.methods.join("|")} ${r.uri} ${r.name}`)).toEqual([
      "GET|POST /m m",
      `GET /${ADMIN_PLACEHOLDER}/book-chapters admin.book-chapters.index`,
      `GET /${ADMIN_PLACEHOLDER}/book-chapters/{book_chapter} admin.book-chapters.show`,
      `GET /${ADMIN_PLACEHOLDER}/items admin.items.index`,
    ]);
  });

  it("التعليقات وروابط داخل نصوص (//) لا تربكه، ومسارات داخل closures لا تُحسب", () => {
    const routes = extract(`
      // Route::get('/commented', fn () => 1);
      /* Route::get('/block', fn () => 1); */
      Route::get('/real', function () { $u = 'https://x.test//y'; return Route::has('z'); })->name('real');`);

    expect(routes.map((r) => r.uri)).toEqual(["/real"]);
  });

  it("require يضم ملف auth.php بسياقه", () => {
    const routes = extract(`require __DIR__.'/auth.php';`, `Route::middleware('guest')->group(function () { Route::get('login', fn () => 1)->name('login'); });`);
    expect(routes).toEqual([{ methods: ["GET"], uri: "/login", name: "login", middleware: ["guest"] }]);
  });

  it("بناء غير مدعوم يرمي خطأ بدل أن يُتجاهل", () => {
    expect(() => extract(`Route::view('/x', 'v');`)).toThrow(/Unsupported route construct/);
    expect(() => extract(`Route::get('/x', fn () => 1)`)).toThrow();
  });
});
