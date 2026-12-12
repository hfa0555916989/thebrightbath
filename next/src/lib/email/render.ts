import { buildIcs } from "@/lib/calendar/ics";
import { JOIN_OPENS_MINUTES_BEFORE } from "@/lib/booking/domain";
import type { Notification } from "@/lib/notify";
import { appUrl, route } from "@/lib/routes";
import { button, esc, infoBox, layout, p, row } from "./html";
import { dateText, hm, longArabicDate, money, timeRange } from "./format";

/** Everything a template needs about the booking, loaded once by the data layer. */
export interface BookingView {
  id: number;
  number: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  clientNotes: string | null;
  cancellationReason: string | null;
  startsAt: Date;
  endsAt: Date;
  clientName: string;
  clientEmail: string;
  consultantName: string;
  consultantSpecialization: string;
  /** percent; null = platform default */
  commissionRate: number | null;
  consultantEarnings: number;
}

export interface InvoiceView {
  id: number;
  amount: number;
  paymentMethod: string | null;
  createdAt: Date;
}

export interface RenderContext {
  booking?: BookingView;
  invoice?: InvoiceView;
  paymentsRequired?: boolean;
  now: Date;
}

export interface Attachment {
  filename: string;
  contentType: string;
  /** base64 */
  content: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  attachments: Attachment[];
}

const DEFAULT_COMMISSION = 20;

function icsFor(b: BookingView, audience: "client" | "consultant", now: Date): Attachment {
  const ics = buildIcs({
    bookingId: b.id,
    startsAt: b.startsAt,
    endsAt: b.endsAt,
    otherName: audience === "consultant" ? b.clientName : b.consultantName,
    joinUrl: route("video-call.join", { booking: b.id }),
    host: new URL(appUrl()).host,
    now,
  });
  return { filename: "session.ics", contentType: "text/calendar", content: Buffer.from(ics, "utf8").toString("base64") };
}

/** A two-column "label: value" card used by the request/approval emails. */
const table = (rows: [string, string, boolean?][]): string =>
  `<div style="background: #f8fafc; border-radius: 16px; padding: 25px; margin-bottom: 25px; border: 1px solid #e2e8f0;"><table style="width: 100%; border-collapse: collapse;">${rows
    .map(
      ([label, value, strong]) =>
        `<tr><td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;"><span style="color: #64748b; font-size: 14px;">${esc(label)}</span></td><td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0; text-align: left;"><span style="color: ${strong ? "#10b981" : "#1e293b"}; font-weight: 600; font-size: 14px;">${esc(value)}</span></td></tr>`,
    )
    .join("")}</table></div>`;

const bigButton = (href: string, label: string): string =>
  `<div style="text-align: center; margin: 30px 0;"><a href="${esc(href)}" style="display: inline-block; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: 600; font-size: 16px;">${esc(label)}</a></div>`;

const heading = (text: string): string => `<h1 style="color: #1e293b; font-size: 28px; font-weight: 700; margin: 0 0 15px; text-align: center;">${esc(text)}</h1>`;
const lead = (html: string): string => `<p style="color: #64748b; font-size: 16px; line-height: 1.7; margin: 0 0 25px; text-align: center;">${html}</p>`;

export function renderEmail(n: Notification, ctx: RenderContext): RenderedEmail {
  const year = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Riyadh", year: "numeric" }).format(ctx.now));
  const wrap = (title: string, body: string, headerTitle?: string) => layout({ title, headerTitle, body, year });
  const b = ctx.booking!;
  const done = (subject: string, html: string, attachments: Attachment[] = []): RenderedEmail => ({ subject, html, attachments });

  switch (n.type) {
    case "booking_confirmation": {
      const consultant = n.audience === "consultant";
      const body = consultant
        ? `<p class="greeting">مرحباً ${esc(b.consultantName)}! 👨‍💼</p>` +
          p(`<span class="success-badge">🎉 لديك حجز جلسة استشارية جديدة!</span>`) +
          p(`قام العميل <strong>${esc(b.clientName)}</strong> بحجز جلسة استشارية معك.`)
        : `<p class="greeting">مرحباً ${esc(b.clientName)}! 🎉</p>` +
          p(`<span class="success-badge">✅ تم تأكيد حجزك بنجاح!</span>`) +
          p(`شكراً لثقتك بنا. تم حجز جلستك الاستشارية مع <strong>${esc(b.consultantName)}</strong>.`);

      const details = infoBox("📅 تفاصيل الجلسة", [
        row("المستشار", b.consultantName),
        row("التخصص", b.consultantSpecialization),
        row("التاريخ", dateText(b.bookingDate, "Y/m/d")),
        row("الوقت", `${hm(b.startTime)} - ${hm(b.endTime)}`),
        row("المدة", `${b.duration} دقيقة`),
        row("رقم الحجز", `#${b.id}`),
      ]);

      const tail = consultant
        ? infoBox("👤 معلومات العميل", [row("الاسم", b.clientName), row("البريد الإلكتروني", b.clientEmail)]) +
          p("يمكنك مراجعة نتائج اختبارات العميل من لوحة التحكم الخاصة بك للاستعداد للجلسة.")
        : button(route("client.sessions"), "📋 عرض جلساتي") + p("💡 <strong>نصيحة:</strong> قم بإكمال اختبارات الميول المهنية قبل الجلسة ليتمكن المستشار من مساعدتك بشكل أفضل.", "warning-text");

      return done(
        consultant ? "لديك حجز جلسة استشارية جديدة" : "تأكيد حجز جلستك الاستشارية",
        wrap("تأكيد الحجز", body + details + tail + `<p class="content" style="margin-top: 25px;">إذا كان لديك أي استفسار، لا تتردد في التواصل معنا.</p>`, consultant ? "لديك حجز جديد!" : "تم تأكيد حجزك!"),
        [icsFor(b, n.audience, ctx.now)],
      );
    }

    case "admin_booking_request":
      return done(
        `طلب حجز جديد: ${b.clientName} مع ${b.consultantName}`,
        wrap(
          "طلب حجز جديد",
          `<p class="greeting">مرحباً!</p>` +
            p(`أرسل <strong>${esc(b.clientName)}</strong> طلب حجز جلسة مع المستشار <strong>${esc(b.consultantName)}</strong>، وهو بانتظار موافقة المستشار.`) +
            infoBox("📅 تفاصيل الطلب", [
              row("رقم الحجز", b.number),
              row("العميل", `${b.clientName} (${b.clientEmail})`),
              row("المستشار", b.consultantName),
              row("التاريخ", longArabicDate(b.startsAt)),
              row("الوقت", `${timeRange(b.startTime, b.endTime)} (بتوقيت السعودية)`),
              row("المدة", `${b.duration} دقيقة`),
            ]) +
            button(route("admin.bookings.show", { booking: b.id }), "عرض الحجز في لوحة الإدارة"),
          "طلب حجز جديد 🔔",
        ),
      );

    case "booking_approval_request": {
      const pay = ctx.paymentsRequired !== false;
      const rows: [string, string, boolean?][] = [
        ["العميل:", b.clientName],
        ["البريد:", b.clientEmail],
        ["التاريخ:", dateText(b.bookingDate, "d/m/Y")],
        ["الوقت:", timeRange(b.startTime, b.endTime)],
        ["المدة:", `${b.duration} دقيقة`],
        ["المبلغ:", `${money(b.price)} ر.س`, true],
      ];
      return done(
        "🔔 طلب حجز جديد يحتاج موافقتك - الطريق المشرق",
        wrap(
          "طلب حجز جديد",
          heading("طلب حجز جديد يحتاج موافقتك") +
            lead(
              `مرحباً ${esc(b.consultantName || "المستشار")}،<br>` +
                (pay ? "لديك طلب حجز جديد من عميل يحتاج موافقتك قبل إتمام عملية الدفع." : "لديك طلب حجز جديد من عميل يحتاج موافقتك. بعد موافقتك يتأكد الحجز مباشرة."),
            ) +
            `<h2 style="color: #334155; font-size: 18px; font-weight: 600; margin: 0 0 20px; text-align: center;">تفاصيل الحجز</h2>` +
            table(rows) +
            (b.clientNotes ? `<div style="margin-bottom: 25px;"><span style="color: #64748b; font-size: 14px;">ملاحظات العميل:</span><p style="color: #1e293b; font-size: 14px; margin: 8px 0 0;">${esc(b.clientNotes)}</p></div>` : "") +
            `<div style="background: #fef3c7; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #f59e0b;"><p style="color: #92400e; font-size: 14px; line-height: 1.6; margin: 0; text-align: center;">${
              pay ? "<strong>ملاحظة:</strong> لن يتم تحصيل أي مبلغ من العميل إلا بعد موافقتك على الحجز." : "<strong>ملاحظة:</strong> عند موافقتك يصلك أنت والعميل تأكيد الحجز مع ملف التقويم."
            }</p></div>` +
            bigButton(route("consultant.pending-requests"), "عرض طلبات الحجز"),
        ),
      );
    }

    case "booking_pending": {
      const pay = ctx.paymentsRequired !== false;
      return done(
        "طلب حجز جلسة قيد المراجعة - الطريق المشرق",
        wrap(
          "طلب حجز جلسة قيد المراجعة",
          heading("طلب الحجز قيد المراجعة") +
            lead(`مرحباً ${esc(b.clientName)}،<br>تم استلام طلب حجز جلستك بنجاح وهو الآن قيد المراجعة من قبل المستشار.`) +
            `<h2 style="color: #334155; font-size: 18px; font-weight: 600; margin: 0 0 20px; text-align: center;">تفاصيل الحجز</h2>` +
            table([
              ["رقم الحجز:", `#${b.number || b.id}`],
              ["المستشار:", b.consultantName || "المستشار"],
              ["التاريخ:", dateText(b.bookingDate, "d/m/Y")],
              ["الوقت:", `${hm(b.startTime)} - ${hm(b.endTime)}`],
              ["المدة:", `${b.duration} دقيقة`],
              ["المبلغ:", `${money(b.price)} ر.س`],
            ]) +
            `<div style="background: #fffbeb; border-radius: 12px; padding: 20px; margin-bottom: 25px; border: 1px solid #fde68a;"><h4 style="color: #92400e;">ماذا بعد؟</h4><p style="color: #92400e; font-size: 14px; line-height: 1.7;">سيقوم المستشار بمراجعة طلبك وسيتم إشعارك عبر البريد الإلكتروني فور الموافقة أو الرفض.<br>${
              pay ? "في حال الموافقة، ستتمكن من إتمام عملية الدفع لتأكيد الحجز." : "في حال الموافقة، يتأكد حجزك مباشرة ويصلك تأكيد بموعد الجلسة."
            }</p></div>` +
            bigButton(route("consultations.waiting-approval", { booking: b.id }), "متابعة حالة الطلب") +
            `<p style="color: #64748b; font-size: 14px; text-align: center;">شكراً لاختيارك الطريق المشرق للتدريب والتطوير!</p>`,
        ),
      );
    }

    case "booking_approval_response": {
      const approved = n.approved;
      const body = `<p class="greeting">مرحباً ${esc(b.clientName)}! 👋</p>` +
        (approved
          ? p(`يسعدنا إبلاغك بأن المستشار <strong>${esc(b.consultantName)}</strong> قد وافق على طلب حجزك!`) +
            infoBox(
              "✅ الحجز جاهز للدفع",
              [row("المستشار", b.consultantName), row("التاريخ", dateText(b.bookingDate, "Y-m-d")), row("الوقت", timeRange(b.startTime, b.endTime)), row("المدة", `${b.duration} دقيقة`), row("المبلغ المطلوب", `${money(b.price)} ر.س`)],
              "background: #d4edda; border-color: #28a745;",
            ) +
            `<p class="content" style="margin-top: 20px;">يرجى إتمام عملية الدفع لتأكيد الحجز بشكل نهائي.</p>` +
            button(route("consultations.payment", { booking: b.id }), "💳 إتمام الدفع الآن") +
            `<p class="warning-text" style="margin-top: 25px;">⏰ <strong>تنبيه:</strong> يرجى إتمام الدفع خلال 24 ساعة لضمان حجز موعدك.</p>`
          : p(`نعتذر لإبلاغك بأن المستشار <strong>${esc(b.consultantName)}</strong> لم يتمكن من قبول طلب حجزك في الوقت المحدد.`) +
            infoBox(
              "❌ تفاصيل الطلب المرفوض",
              [row("المستشار", b.consultantName), row("التاريخ المطلوب", dateText(b.bookingDate, "Y-m-d")), row("الوقت المطلوب", timeRange(b.startTime, b.endTime).split(" - ")[0]!), ...(b.cancellationReason ? [row("السبب", b.cancellationReason)] : [])],
              "background: #f8d7da; border-color: #dc3545;",
            ) +
            `<p class="content" style="margin-top: 20px;">يمكنك اختيار موعد آخر مع نفس المستشار أو حجز جلسة مع مستشار آخر.</p>` +
            button(route("consultations.index"), "🔍 البحث عن مستشار آخر") +
            `<p class="content" style="margin-top: 25px; font-size: 14px; color: #6c757d;">لم يتم خصم أي مبلغ من حسابك.</p>`);

      return done(
        (approved ? "✅ تمت الموافقة على حجزك" : "❌ تم رفض طلب الحجز") + " - الطريق المشرق",
        wrap(approved ? "تمت الموافقة على حجزك" : "تم رفض طلب الحجز", body, approved ? "تمت الموافقة على حجزك ✅" : "تم رفض طلب الحجز ❌"),
      );
    }

    case "booking_status_notice": {
      const consultant = n.audience === "consultant";
      const other = consultant ? b.clientName : b.consultantName;
      const text =
        n.event === "cancelled_by_client"
          ? consultant
            ? `نود إعلامك بأن العميل <strong>${esc(other)}</strong> ألغى جلسته معك، وأصبح الموعد متاحًا من جديد.`
            : `تم إلغاء جلستك مع <strong>${esc(other)}</strong> بناءً على طلبك.`
          : n.event === "cancelled_by_admin"
            ? `نأسف لإبلاغك بأن إدارة المنصة ألغت الجلسة مع <strong>${esc(other)}</strong>.` + (consultant ? "" : " إن كان لديك أي استفسار، يسعدنا تواصلك معنا.")
            : `سُجِّلت هذه الجلسة مع <strong>${esc(other)}</strong> بحالة "لم يحضر". إن كان في ذلك خطأ، يرجى التواصل مع إدارة المنصة.`;

      return done(
        n.event === "no_show" ? "تسجيل عدم حضور للجلسة الاستشارية" : n.event === "cancelled_by_client" ? "ألغى العميل الجلسة الاستشارية" : "إلغاء الجلسة الاستشارية",
        wrap(
          "تحديث على الجلسة",
          `<p class="greeting">مرحباً ${esc(consultant ? b.consultantName : b.clientName)}!</p>` +
            p(text) +
            infoBox("📅 تفاصيل الجلسة", [
              row("رقم الحجز", b.number),
              row(consultant ? "العميل" : "المستشار", other),
              row("التاريخ", longArabicDate(b.startsAt)),
              row("الوقت", `${timeRange(b.startTime, b.endTime)} (بتوقيت السعودية)`),
            ]) +
            button(consultant ? route("consultant.sessions") : route("client.sessions"), "عرض جلساتي"),
          n.event === "no_show" ? "تسجيل عدم حضور" : "تم إلغاء الجلسة",
        ),
      );
    }

    case "consultant_earnings":
      return done(
        "تم إضافة أرباح جديدة لحسابك",
        wrap(
          "أرباح جديدة",
          `<p class="greeting">مرحباً ${esc(b.consultantName)}! 💰</p>` +
            p(`<span class="success-badge">🎉 تم إكمال جلسة استشارية بنجاح!</span>`) +
            p(`تهانينا! تم إضافة أرباح جديدة إلى حسابك من الجلسة مع العميل <strong>${esc(b.clientName)}</strong>.`) +
            infoBox("💵 تفاصيل الأرباح", [
              row("قيمة الجلسة", `${money(b.price)} ر.س`),
              row("نسبة العمولة", `${b.commissionRate ?? DEFAULT_COMMISSION}%`),
              row("صافي أرباحك", `${money(b.consultantEarnings)} ر.س`),
            ]) +
            infoBox("📅 تفاصيل الجلسة", [
              row("العميل", b.clientName),
              row("التاريخ", dateText(b.bookingDate, "Y/m/d")),
              row("الوقت", `${hm(b.startTime)} - ${hm(b.endTime)}`),
              row("المدة", `${b.duration} دقيقة`),
            ]) +
            button(route("consultant.dashboard"), "📊 عرض لوحة التحكم") +
            `<p class="content">استمر في تقديم خدماتك المميزة! 🌟</p>`,
          "تم إضافة أرباح لحسابك!",
        ),
      );

    case "invoice": {
      const inv = ctx.invoice!;
      const vat = inv.amount * 0.15;
      const td = (html: string, extra = "") => `<td style="padding: 12px; border-bottom: 1px solid #e2e8f0;${extra}">${html}</td>`;
      return done(
        `فاتورة الدفع - الطريق المشرق #${inv.id}`,
        wrap(
          "فاتورة الدفع",
          `<p class="greeting">مرحباً ${esc(b.clientName)}! 📧</p>` +
            p(`<span class="success-badge">✅ تم الدفع بنجاح!</span>`) +
            p("شكراً لك! إليك تفاصيل فاتورتك:") +
            `<div style="border: 1px solid #e2e8f0; border-radius: 12px; margin: 25px 0; overflow: hidden;">` +
            `<div style="background: #1a5f7a; color: #fff; padding: 20px;"><table width="100%"><tr><td><h2>فاتورة</h2><p>#${String(inv.id).padStart(6, "0")}</p></td><td style="text-align: left;"><p>تاريخ الإصدار</p><p>${esc(dateText(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(inv.createdAt), "Y/m/d"))}</p></td></tr></table></div>` +
            `<div style="padding: 20px;"><table width="100%"><tr><td width="50%"><p style="color:#6c757d;">من</p><p><strong>الطريق المشرق للتدريب والتطوير</strong></p><p>cs@thebrightbath.com</p></td><td width="50%"><p style="color:#6c757d;">إلى</p><p><strong>${esc(b.clientName)}</strong></p><p>${esc(b.clientEmail)}</p></td></tr></table>` +
            `<table width="100%" cellpadding="12" cellspacing="0" style="margin-top: 20px;"><thead><tr style="background:#f8fafc;"><th style="text-align:right;">الوصف</th><th>المدة</th><th>المبلغ</th></tr></thead><tbody><tr>${td(`<p><strong>جلسة استشارية</strong></p><p>المستشار: ${esc(b.consultantName)}</p><p>التخصص: ${esc(b.consultantSpecialization)}</p>`)}${td(`${b.duration} دقيقة`, " text-align:center;")}${td(`${money(inv.amount)} ر.س`, " text-align:left;")}</tr></tbody>` +
            `<tfoot><tr><td colspan="2">المجموع الفرعي</td><td style="text-align:left;">${money(inv.amount)} ر.س</td></tr><tr><td colspan="2">ضريبة القيمة المضافة (15%)</td><td style="text-align:left;">${money(vat)} ر.س</td></tr><tr><td colspan="2"><strong>الإجمالي</strong></td><td style="text-align:left;"><strong>${money(inv.amount * 1.15)} ر.س</strong></td></tr></tfoot></table></div>` +
            `<div style="background:#f8fafc; padding: 15px 20px;"><table width="100%"><tr><td><span class="success-badge">✓ مدفوعة</span></td><td style="text-align:left;">طريقة الدفع: ${inv.paymentMethod === "card" ? "بطاقة ائتمانية" : "تحويل بنكي"}</td></tr></table></div></div>` +
            infoBox("📅 تفاصيل الجلسة", [row("التاريخ", dateText(b.bookingDate, "Y/m/d")), row("الوقت", hm(b.startTime))]) +
            button(route("client.invoices"), "📋 عرض جميع الفواتير") +
            `<p class="content">شكراً لثقتك بخدماتنا! 🙏</p>`,
          "فاتورة الدفع",
        ),
      );
    }

    case "participant_joined": {
      const consultant = n.audience === "consultant";
      const joined = consultant ? b.clientName : b.consultantName;
      return done(
        `${joined} دخل الجلسة وينتظرك الآن`,
        wrap(
          "دخل الجلسة",
          `<p class="greeting">مرحباً ${esc(consultant ? b.consultantName : b.clientName)}!</p>` +
            p(`${consultant ? "العميل" : "المستشار"} <strong>${esc(joined)}</strong> دخل غرفة الجلسة الآن وينتظرك. انضم من الزر أدناه.`) +
            infoBox("📅 الجلسة", [row("الموعد", `${timeRange(b.startTime, b.endTime)} (بتوقيت السعودية)`), row("المدة", `${b.duration} دقيقة`)]) +
            button(route("video-call.join", { booking: b.id }), "🎥 انضم الآن"),
          "بانتظارك في الجلسة الآن 🎥",
        ),
      );
    }

    case "session_reminder": {
      const consultant = n.audience === "consultant";
      const other = consultant ? b.clientName : b.consultantName;
      const text =
        n.kind === "open"
          ? `غرفة جلستك الاستشارية مع <strong>${esc(other)}</strong> مفتوحة الآن، والجلسة تبدأ بعد دقائق. يمكنك الدخول من الزر أدناه.`
          : n.kind === "1h"
            ? `نذكّرك بأن جلستك الاستشارية مع <strong>${esc(other)}</strong> تبدأ بعد ساعة تقريبًا. تُفتح غرفة الجلسة قبل الموعد بـ ${JOIN_OPENS_MINUTES_BEFORE} دقائق.`
            : `نذكّرك بجلستك الاستشارية مع <strong>${esc(other)}</strong>. أرفقنا لك ملف التقويم لإضافة الموعد إلى تقويمك.`;

      return done(
        n.kind === "open" ? "غرفة جلستك الاستشارية مفتوحة الآن" : n.kind === "1h" ? "جلستك الاستشارية تبدأ بعد ساعة" : "تذكير: جلستك الاستشارية غدًا",
        wrap(
          "تذكير بالجلسة",
          `<p class="greeting">مرحباً ${esc(consultant ? b.consultantName : b.clientName)}!</p>` +
            p(text) +
            infoBox("📅 تفاصيل الجلسة", [
              row(consultant ? "العميل" : "المستشار", other),
              row("التاريخ", longArabicDate(b.startsAt)),
              row("الوقت", `${timeRange(b.startTime, b.endTime)} (بتوقيت السعودية)`),
              row("المدة", `${b.duration} دقيقة`),
            ]) +
            button(route("video-call.join", { booking: b.id }), "🎥 الدخول إلى الجلسة") +
            p(`💡 تأكد من اتصال إنترنت جيد، واسمح للمتصفح باستخدام الكاميرا والميكروفون.${consultant ? "" : " ويمكنك مشاركة أي ملفات مع المستشار من صفحة الجلسة."}`, "warning-text"),
          n.kind === "open" ? "غرفة الجلسة مفتوحة الآن 🎥" : n.kind === "1h" ? "جلستك تبدأ بعد ساعة ⏰" : "تذكير بجلستك غدًا 📅",
        ),
        n.kind === "24h" ? [icsFor(b, n.audience, ctx.now)] : [],
      );
    }

    case "welcome":
      return done(
        "مرحباً بك في الطريق المشرق - تفعيل حسابك",
        wrap(
          "تفعيل حسابك",
          `<p class="greeting">مرحباً ${esc(n.name)}! 👋</p>` +
            p("شكراً لانضمامك إلى <strong>الطريق المشرق للتدريب والتطوير</strong>. نحن سعداء جداً بوجودك معنا!") +
            p(`لقد قمت بإنشاء حساب جديد باستخدام البريد الإلكتروني: <span class="highlight">${esc(n.email)}</span>`) +
            p("لتفعيل حسابك والبدء في الاستفادة من خدماتنا، يرجى الضغط على الزر أدناه:") +
            button(n.verificationUrl, "✨ تفعيل حسابي الآن") +
            infoBox("🎯 ماذا يمكنك فعله بعد التفعيل؟", [row("📊", "إجراء اختبارات الميول المهنية"), row("👨‍💼", "حجز جلسات استشارية مع خبرائنا"), row("📚", "الوصول للكتاب الإلكتروني"), row("📈", "متابعة تقدمك ونتائجك")]) +
            p("⚠️ <strong>ملاحظة هامة:</strong> هذا الرابط صالح لمدة 24 ساعة فقط. إذا لم تتمكن من تفعيل حسابك، يمكنك طلب رابط جديد.", "warning-text") +
            `<p class="content">إذا لم تقم بإنشاء هذا الحساب، يرجى تجاهل هذه الرسالة.</p>`,
          "مرحباً بك في عائلتنا!",
        ),
      );

    case "password_reset":
      return done(
        "استعادة كلمة المرور - الطريق المشرق",
        wrap(
          "استعادة كلمة المرور",
          `<p class="greeting">مرحباً ${esc(n.name)}! 🔐</p>` +
            p("لقد تلقينا طلباً لاستعادة كلمة المرور الخاصة بحسابك في <strong>الطريق المشرق للتدريب والتطوير</strong>.") +
            p("اضغط على الزر أدناه لإنشاء كلمة مرور جديدة:") +
            button(n.resetUrl, "🔑 استعادة كلمة المرور") +
            infoBox("⏰ ملاحظات هامة", [row("صلاحية الرابط", "ساعة واحدة فقط"), row("البريد الإلكتروني", n.email)]) +
            p("⚠️ <strong>إذا لم تطلب استعادة كلمة المرور:</strong> يرجى تجاهل هذه الرسالة. حسابك آمن ولن يتم إجراء أي تغيير.", "warning-text") +
            `<p class="content" style="font-size: 14px;">إذا كان زر "استعادة كلمة المرور" لا يعمل، يمكنك نسخ الرابط التالي ولصقه في متصفحك:</p><p style="word-break: break-all; font-size: 13px; color: #1a5f7a;">${esc(n.resetUrl)}</p>`,
          "استعادة كلمة المرور",
        ),
      );

    case "login_code":
      return done(
        `رمز الدخول إلى الطريق المشرق: ${n.code}`,
        wrap(
          "رمز الدخول",
          `<p class="greeting">مرحباً! 👋</p>` +
            p("استخدم الرمز التالي لتسجيل الدخول إلى <strong>الطريق المشرق للتدريب والتطوير</strong>:") +
            `<div style="text-align: center; margin: 30px 0;"><span style="display: inline-block; font-size: 36px; letter-spacing: 10px; font-weight: 700; color: #1a5f7a; background: #f1f5f9; padding: 16px 28px; border-radius: 12px; direction: ltr;">${esc(n.code)}</span></div>` +
            infoBox("⏰ ملاحظات هامة", [row("صلاحية الرمز", `${n.minutes} دقائق`), row("الاستخدام", "مرة واحدة فقط")]) +
            p("⚠️ <strong>لا تشارك هذا الرمز مع أي أحد.</strong> فريق الطريق المشرق لن يطلبه منك أبداً. إذا لم تطلب الدخول، تجاهل هذه الرسالة وحسابك آمن.", "warning-text"),
          "رمز الدخول",
        ),
      );
  }
}
