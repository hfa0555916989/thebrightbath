# PROGRESS — Bright Path Portal

آخر تحديث: 2026-12-12

## المهمة التالية
**الاختبارات اليدوية الشاملة على بيئة Cloud**، ثم المهمة 8 (النشر).

## القرارات المعتمدة
| القرار | التاريخ |
|---|---|
| الاستضافة: Laravel Cloud (بدل Hostinger) | 2026-10-03 |
| الموقع **لم يُطلق بعد**. Hostinger كان تجربة، والدومين متوقف (Parked) عليه: لا نقل بيانات، وبيئة Cloud تصبح الإنتاج مباشرة | 2026-10-04 |
| الاختبارات على MySQL محلية منفصلة `brightpath_testing` (Docker) | 2026-10-03 |
| الاجتماعات: Daily.co، تُضمَّن داخل الموقع، وتحل محل WebRTC الحالي وكود Jitsi | 2026-10-03 |
| الإيميل: Resend، عبر Queue | 2026-10-03 |
| `APP_KEY` جديد على Laravel Cloud (لا يُنقل من Hostinger)، ومفاتيح الراجحي تُدخل بعد الانتقال | 2026-10-04 |
| رفع الملفات داخل الجلسة يبقى، كميزة منفصلة بجانب Daily.co | 2026-10-04 |
| لا تحقق ثنائي (2FA) للأدمن؛ Cloudflare Turnstile بدل reCAPTCHA في التسجيل والدخول ونسيت كلمة المرور | 2026-10-04 |
| لوحة الإدارة للأدمن فقط، ومسارها قابل للتغيير عبر `ADMIN_PATH`. تقييد IP مرفوض | 2026-10-04 |
| بوابة الدفع: مصرف الراجحي (نيوليب) بدل Paymob، والبيانات تُدخل من لوحة الإدارة | 2026-10-04 |
| دخول بلا كلمة مرور: رمز بالبريد، وGoogle، وApple (منقول من مشروع علوم حسن). البريد غير المسجل يُنشأ له حساب عميل، والمفاتيح عبر `.env` | 2026-11-15 |
| الدفع موقوف مؤقتًا: مفتاح "الدفع مطلوب" في لوحة الإدارة. إطفاؤه يجعل موافقة المستشار تؤكد الحجز مباشرة، ولا يغيّر الحجوزات السابقة | 2026-11-15 |
| الجلسات بدون دفع: أرباح المستشار والإدارة تُسجَّل صفرًا، ولا إيميل فاتورة أو أرباح | 2026-11-15 |
| إشعارات الإدارة إلى بريد يحدده الأدمن من لوحته، وكل مستشار يحدد بريد إشعاراته من ملفه (الافتراضي بريد حسابه) | 2026-11-15 |

## الخطة
| # | المهمة | الحالة | الفرع |
|---|---|---|---|
| 1 | بنية الاختبارات (PHPUnit، Factories، حارس القاعدة) | ✅ تم | `chore/test-setup` |
| 2 | أمان الدفع والجلسات | ✅ تم | `fix/payment-security` |
| 2b | بوابة الراجحي (نيوليب) بدل Paymob | ✅ تم | `feat/neoleap-payment` |
| 3 | تجهيز Laravel Cloud | ✅ تم | `chore/laravel-cloud` |
| 4 | Resend والطوابير | ✅ تم | `feat/resend-mail` |
| 5 | اجتماعات Daily.co | ✅ تم (بانتظار مفتاح Daily للتجربة الفعلية) | `feat/daily-meetings` |
| 6 | تذكيرات الجلسات | ✅ تم | `feat/session-reminders` |
| 7 | تنظيف وإصلاحات متبقية | ✅ تم | `chore/cleanup` |
| 7ب | ترقية Laravel 11 إلى 13، وحذف حزم غير مستخدمة (PDF وExcel و2FA وBreeze) | ✅ تم | `chore/laravel-13` |
| 8 | النشر | — | |
| 9 | إصلاح تنبيهات npm العالية (Vite 8) وDependabot وCI | ✅ تم | `cursor/security-audit-fixes-c69f` |
| 10 | آلية الحجز بدون دفع، وإيميلات كل مرحلة، وتنبيه "فلان دخل الجلسة" | ✅ تم (بانتظار الدمج) | `feat/booking-flow-notifications` |

### 3. تجهيز Laravel Cloud
- إرجاع الهيكل القياسي:
  - مجلد `public/` يحوي `index.php` و`favicon` و`images` و`robots.txt`.
  - حذف `.htaccess` الجذري الخاص بـ Hostinger.
- إخراج `vendor/` من Git، وإرجاع سكربتات composer القياسية (`package:discover`).
- التخزين: كل رفع ملفات عبر `Storage` بقرص قابل للتبديل بـ S3 / Object Storage. يشمل:
  - الشعار.
  - صور الاختبارات.
  - نماذج التحليل.
  - ملفات الجلسات (على قرص خاص).
- الجلسات والكاش: `database`. الطوابير: `database`.
- تحديث `.env.example` لبيئة Cloud.
- إعداد Trusted Proxies حتى يصل IP العميل الحقيقي. بوابة الراجحي ترفض العملية بدونه (ترويسة `X-FORWARDED-FOR`).
- مراجعة مجلد `uploads/` (أُضيف في commits مايو) ضمن نقل التخزين.
- تقرير بإعدادات لوحة Cloud: Build Command، Queue Worker، Scheduler.

### 4. Resend والطوابير
- ربط Resend (`MAIL_MAILER=resend`).
- كل الإيميلات `ShouldQueue`.
- إصلاح الروابط المكسورة في الإيميلات (`/client/sessions`، `/consultations/payment/{id}`) باستخدام `route()`.

### 5. اجتماعات Daily.co
- **إنشاء الغرفة:** عند تأكيد الحجز (من `BookingPaymentService`) تُنشأ غرفة خاصة لكل حجز عبر Daily REST API. تنتهي صلاحيتها بعد نهاية الجلسة بمدة قصيرة.
- **دخول الطرفين:**
  - كل طرف يحصل على meeting token خاص، صالح من 10 دقائق قبل الموعد حتى نهايته.
  - المستشار يدخل كـ owner.
- **صفحة الجلسة:** داخل الموقع، تضمّن Daily Prebuilt (`daily-js`). يظهر زر "انضم" فقط داخل نافذة الوقت.
- **الحذف:** نظام WebRTC الحالي (signals وpolling) وكود Jitsi.
- **رفع الملفات داخل الجلسة يبقى** (قرار 2026-10-04): ميزة منفصلة في صفحة الجلسة، على القرص الخاص، ولطرفي الجلسة فقط.
- **متغير جديد:** `DAILY_API_KEY` فقط (رابط الغرفة يأتي من الـ API، فلا حاجة لـ `DAILY_DOMAIN`).

### 6. التذكيرات
- أمر مجدول يرسل تذكيرًا قبل 24 ساعة وقبل ساعة، للعميل والمستشار.
- لا يتكرر الإرسال: أعمدة `reminder_24h_sent_at` و`reminder_1h_sent_at`.
- ملف `.ics` مرفق بإيميل التأكيد.

### 7. تنظيف وإصلاحات متبقية
راجع "مشاكل معروفة" أدناه، وتُنفذ كلها في هذه المهمة. **وأيضًا (قرارات 2026-10-04):**
- **لوحة الإدارة للأدمن فقط:**
  - المستشارون (دور `counselor`) يدخلون اليوم `/control-panel`؛ يُقصرون على لوحتهم `/consultant`.
  - تُراجَع شاشة محاولات الاختبار التي تعيّن مستشارين.
- **مسار لوحة الإدارة قابل للتغيير:** عبر `ADMIN_PATH`، والافتراضي `control-panel`.
- **التحقق الثنائي (2FA) للأدمن:**
  - مكتبة `pragmarx/google2fa` ودوال نموذج المستخدم موجودة، والصفحات ناقصة.
- **حذف `ADMIN_ALLOWED_IPS` من `.env.example`:**
  - غير مستخدم في الكود.
  - تقييد IP مرفوض: عناوين IP تتغير.
- **رابط "سجل المعاملات والاسترداد" في القائمة الجانبية للإدارة.**
- **صفحة تفاصيل الحجز في الإدارة (`admin.bookings.show`):**
  - غير موجودة اليوم، فتعطي خطأ 500.
  - تُبنى وفيها زر الاسترداد.

### 8. النشر
- نقل قاعدة البيانات من Hostinger.
- ربط الدومين.
- `APP_KEY` جديد على Cloud (قرار 2026-10-04). مفاتيح الراجحي تُدخل على Cloud بعد الانتقال؛ إن أُدخلت على Hostinger قبلها يُعاد إدخالها.
- بيانات بوابة الراجحي (إنتاج)، ومفاتيح Daily وResend.
- عملية دفع تجريبية كاملة في بيئة UAT للبنك، ثم اعتماد البنك قبل التحويل للإنتاج.

## دليل إعداد Laravel Cloud (للمهمة 8)
**الحالة (2026-10-04):** البيئة تعمل على `https://thebrightbath-production-scv4tp.laravel.cloud`. كل الفروع مدموجة في `main`، وفرع البيئة يُحوَّل إلى `main`.

**1. التطبيق والبيئة**
- اربط مستودع GitHub، الفرع `main` بعد الدمج.
- PHP 8.4.

**2. الأوامر**
- Build: `composer install --no-dev --optimize-autoloader` (لا يوجد npm build؛ Tailwind من CDN).
- Deploy: `php artisan migrate --force`.

**3. الموارد**
- قاعدة بيانات MySQL 8.
- Bucket عام باسم قرص `uploads`.
- Bucket خاص باسم قرص `private`.
- **Scheduler مفعّل**، لـ `payments:reconcile`.
- **Queue worker** على `database`. كل الإيميلات تمر عبره، فبدونه لا يُرسل أي إيميل.

**4. متغيرات البيئة**
- `APP_KEY`: مفتاح **جديد** (`php artisan key:generate --show`). الأثر الوحيد: كل المستخدمين يسجلون الدخول مرة واحدة. 2FA غير مفعّل في الموقع، فلا بيانات أخرى تتأثر.
- `APP_URL=https://thebrightbath.com`، `APP_ENV=production`، `APP_DEBUG=false`، `APP_TIMEZONE=Asia/Riyadh`، `APP_LOCALE=ar`.
- `SESSION_DRIVER=database`، `CACHE_STORE=database`، `QUEUE_CONNECTION=database`، `SESSION_SAME_SITE=lax`، `SESSION_SECURE_COOKIE=true`.
- `MAIL_MAILER=resend`، `RESEND_KEY`، `MAIL_FROM_ADDRESS=noreply@thebrightbath.com`، و`SUPERVISOR_EMAIL`.
- قبلها: توثيق نطاق `thebrightbath.com` في Resend، بإضافة سجلات DNS (SPF/DKIM) التي يعطيها Resend.

**5. المحتوى:** لا نقل بيانات (الموقع لم يُطلق).
- تعبئة البيئة بالأوامر: `db:seed --class=SiteSettingsSeeder`، ثم `ContentItemsSeeder`، ثم `AssessmentSeeder`. ✅ تم.
- حساب الأدمن.
- رفع المحتوى من لوحة الإدارة: نماذج التحليل (Excel)، والشعار، وصور المستشارين ونصوصهم.

**6. الدومين:**
- ربط `thebrightbath.com` من Settings ← Network، وتعديل DNS عند Hostinger كما يطلب Cloud. لا يهدم شيئًا، فالدومين متوقف أصلًا.
- **تحديث `APP_URL`.**
- **لا تلغِ الدومين عند Hostinger:** يُلغى فقط خطة الاستضافة إن وُجدت.

## 11. الانتقال إلى Vercel + Next.js (قيد التنفيذ)
**السبب:** التكلفة (قرار المستخدم 2026-12-12 رغم تحذيرنا من أن الإعادة أغلى من فرق الاستضافة). **الفرع:** `claude/tender-johnson-6owt70`.

**الأسلوب:** مشروع Next.js في `next/` بجانب Laravel. Laravel يبقى كما هو ومرجعًا حيًّا، ولا يُحذف إلا بعد اكتمال المراحل وتشغيل Next فعليًا. الموقع لم يُطلق، فلا ترحيل بيانات.

**القرارات:** Next.js 16 (App Router) + TypeScript + Vitest · Postgres (Neon عبر Vercel Marketplace) · الاختبارات تُنقل مع كل جزء، والمنطق الحساس يُقارَن بمخرجات PHP الفعلية (`next/tests/fixtures/php-vectors.json` يُولَّد بتشغيل نفس تعبيرات PHP).

### المرحلة 1 ✅ — النواة النقية والاختبارات (104 اختبار)
| الملف | يقابل في Laravel |
|---|---|
| `src/lib/neoleap/crypto.ts` | `NeoleapService::encrypt/decrypt/normalize` (مطابق بايتًا لـ PHP) |
| `src/lib/neoleap/callback.ts` | `handleCallback` و`applyResult` و`reconcilePending` و`refundBooking` (قرارات فقط) |
| `src/lib/booking/domain.ts` | `Booking` (نافذة الدخول، الإلغاء) و`BookingPaymentService::confirm` والأرباح |
| `src/lib/booking/reminders.ts` | `SessionReminderService` (خطة التذكير لكل حجز) |
| `src/lib/calendar/ics.ts` | `BookingCalendar` |

الاختبار المقارن اكتشف خطأ في أول نسخة (تهريب `;` في ICS) وأُصلح. التقريب كـ PHP `round()`. حدّ تذكير الساعة بالكسور كما في Carbon 3.

### المرحلة 2 ✅ — قاعدة البيانات (171 اختبار إجمالًا)
- **المخطط:** `next/src/db/schema.ts` يمثل حالة الـ 35 migration النهائية (18 جدولًا)، والـ SQL المولَّد في `next/drizzle/`. التشغيل على الإنتاج: `npm run db:migrate` (يحتاج `DATABASE_URL`).
- **الاتصال:** Neon عبر WebSocket (`neon-serverless`) لأن الـ HTTP لا يدعم transactions ولا `FOR UPDATE` اللذين يعتمد عليهما الدفع. الاختبارات على **Postgres حقيقي** (PGlite) بنفس ملفات الـ migration.
- **طبقة الوصول:**
  - `db/payments.ts`: `processGatewayCallback` (يقفل صف المعاملة، فإشعار البنك وتحويل المتصفح معًا يؤكدان مرة واحدة)، `confirmBookingPayment` (المكان الوحيد للتأكيد)، المطابقة، والاسترداد بقفل.
  - `db/bookings.ts`: توفر المستشار و`claimReminder`.
  - `db/reminders.ts`: `sendDueReminders`.
  - `db/paymentSettings.ts`: أسرار مشفرة بـ AES-256-GCM (`APP_ENCRYPTION_KEY`) بدل `APP_KEY`.
- **الاختبارات المنقولة:** سيناريوهات `NeoleapPaymentTest` و`NeoleapRefundAndInquiryTest` (منطق القاعدة) و`SessionReminderTest` و`NeoleapSettingsTest` (التشفير). جُرّبت بتخريب متعمد للكود فالتقطتها الاختبارات.
- **ما لم يُنقل بعد (المراحل اللاحقة):** استدعاءات HTTP للبنك، الإيميلات، المسارات.

**اختلافات مقصودة عن Laravel:**
- `payment_transactions.booking_id` بدل `payable_type/payable_id` (لم يُدفع إلا للحجوزات).
- حُذفت أعمدة Paymob من `payment_settings` وصار `gateway` فريدًا.
- جداول `cache` و`jobs` و`sessions` و`failed_jobs` و`password_reset_tokens` لم تُنقل (تحل محلها خدمات Vercel أو المرحلة 3).
- فهرس فريد على `lower(email)` (MySQL كان غير حساس لحالة الأحرف افتراضيًا).
- التواريخ `timestamptz` وتُخزن UTC.
- `drizzle-orm`/`drizzle-kit` على `1.0.0-rc.6` (الإصدار المستقر 0.45 لا يتوافق مع kit الخالي من الثغرات؛ `npm audit` صفر). **راجع الإصدار قبل الإنتاج.**

### المرحلة 3 ✅ — المصادقة (260 اختبارًا إجمالًا)
النواة والبيانات جاهزة ومختبرة؛ **صفحات الدخول والمسارات (HTTP) تُبنى مع اللوحات في المرحلة 8**، والإيميلات في المرحلة 6.

| الوحدة | يقابل في Laravel |
|---|---|
| `lib/auth/password.ts` | تجزئة scrypt بدل bcrypt (لا مستخدمين حاليين فلا ترحيل) |
| `lib/auth/login-code.ts` + `db/loginCodes.ts` | `LoginCodeService` (الرمز يُجزَّأ بـ HMAC مفتاحي بدل bcrypt: 10⁶ احتمال تُكسر بسهولة من جدول مسرّب) |
| `lib/auth/google.ts` | `GoogleLogin` (بلا Socialite: تبادل رمز OAuth مباشرة، وحالة `state` تُقارن مع كوكي) |
| `lib/auth/apple.ts` + `jwt.ts` | `AppleLogin` + `IdTokens` (توقيع ES256 والتحقق من RS256 بمفاتيح Apple بلا مكتبات خارجية) |
| `lib/auth/turnstile.ts` | `App\Rules\Turnstile` (يفشل مغلقًا عند انقطاع Cloudflare) |
| `lib/auth/access.ts` | `homeFor` و`canAccessAdmin` و`safeRedirect` (يمنع open redirect في "intended") |
| `db/accounts.ts` | `AccountLogin` + التسجيل والتفعيل واستعادة كلمة المرور وتغييرها |
| `db/sessions.ts` | جلسات في القاعدة (تجزئة الرمز فقط)، تُلغى عند تغيير كلمة المرور |
| `db/rateLimit.ts` | `RateLimiter` بجدول مشترك: دخول 5/دقيقة لكل IP، رمز البريد 3/دقيقة لكل بريد و20/ساعة لكل IP |

**تحسينات عن Laravel:** رموز التفعيل واستعادة كلمة المرور تُخزَّن مجزأة (كانت نصًّا صريحًا)؛ إعادة تعيين كلمة المرور تُنهي كل الجلسات؛ إنشاء الحساب بالبريد متزامن آمن (لا حسابان لنفس البريد)؛ الرمز لا يُستهلك مرتين تحت الطلبات المتزامنة.

**متغيرات جديدة:** `ADMIN_PATH` و`GOOGLE_CLIENT_ID/SECRET` و`APPLE_CLIENT_ID/TEAM_ID/KEY_ID/PRIVATE_KEY` (في `next/.env.example`)، وجدولان جديدان (`sessions` و`rate_limits`) في migration جديد.

### المرحلة 4 ✅ — الحجز والدفع (364 اختبارًا إجمالًا)
المنطق والخدمات و**مسارات الدفع الثلاثة** جاهزة ومختبرة. **صفحات العرض** (نموذج الحجز، صفحتا النجاح والفشل، `POST /booking/{booking}/pay`، أزرار الموافقة/الرفض/الإلغاء) تُبنى في المرحلة 8 لأنها تحتاج واجهة ورسائل flash؛ الخدمات التي ستستدعيها جاهزة وتُرجع الرسائل العربية نفسها.

| الوحدة | يقابل في Laravel |
|---|---|
| `lib/neoleap/gateway.ts` | `NeoleapService::requestPaymentToken/supportRequest/newTrackId` (عميل HTTP بـ `fetch` مُحقَن؛ ترويسة `X-FORWARDED-FOR`) |
| `lib/client-ip.ts` | `$request->ips()` من `x-forwarded-for` ثم `x-real-ip` |
| `services/payments.ts` | `createPaymentForBooking`، `testConnection`، `handleCallback` + إيميلات التأكيد، `refundBooking`، `reconcilePending` |
| `services/bookings.ts` | `BookingFlowService` + `ConsultationController::book/cancel` + موافقة/رفض المستشار + تحديث الإدارة للحالة + استرداد الإدارة |
| `lib/payment-http.ts` | `PaymentController::neoleapCallback/getStatus` |
| `app/payment/neoleap/{response,error}/route.ts` | نفس الرابطين (GET وPOST): إشعار JSON يُؤكَّد للبنك `status 1` فقط بعد القبول، وإلا `status 2`؛ وتحويل المتصفح إلى `payment.success`/`payment.failed` |
| `app/payment/status/[transactionId]/route.ts` | `payment.status` (صاحب الحجز فقط، وإلا 404) |
| `app/api/cron/payments-reconcile/route.ts` + `vercel.json` | `payments:reconcile` (كل 10 دقائق، `Authorization: Bearer CRON_SECRET`، بلا سر = مرفوض) |
| `lib/notify.ts` | منفذ الإشعارات (يقابل Mailables): الخدمات تقول *ماذا حدث*، وتنفيذ Resend في المرحلة 6. فشل الإرسال يُسجَّل ولا يُفشل الدفع ولا الحجز |

- **رابط جديد للبنية فقط:** `/api/cron/payments-reconcile` (Laravel كان يشغّل المجدول داخليًا بلا رابط). أُضيف إلى قائمة استثناء صريحة في `tests/url-guard.test.ts`.
- **ملاحظة:** كوكي الجلسة `bp_session` (`lib/auth/session-cookie.ts`)؛ تُكتب عند بناء صفحات الدخول في المرحلة 8.
- **الاختبارات:** منقولة من `NeoleapPaymentTest` و`NeoleapRefundAndInquiryTest` و`BookingFlowTest` وجزء من `BookingApprovalTest`/`AdminBookingPageTest` (طلبات البنك المسجلة بالحقول الدقيقة، الاسترداد لا يتكرر، مدى PROCESSING، الاستعلام، إلغاء الإدارة مرة واحدة، أولوية بريد الإدارة…). جُرّب تخريب متعمد (تأكيد دائم للبنك، تعطيل قفل الاسترداد، تعطيل فحص الحالة عند الموافقة) فالتقطته الاختبارات.
- **اختلاف طفيف:** `book()` يتحقق من الحقول برسائل عربية مختصرة (Laravel كان يعتمد رسائل التحقق الافتراضية).
- **سلوك موروث لم يُغيَّر:** يمكن حجز وقت مضى اليوم نفسه (التحقق على التاريخ فقط) كما في Laravel.
- **متغيرات `.env` جديدة:** `SUPERVISOR_EMAIL` (اختياري، يقابل Laravel) في `next/.env.example`؛ `CRON_SECRET` موجود (يجب ضبطه على Vercel وإلا رُفض الـ cron). **أمر:** لا migrations جديدة.

### المرحلة 5 ✅ — جلسات Daily.co وملفات الجلسة (379 اختبارًا إجمالًا)
الخدمات والمسارات (JSON/ملفات/إنهاء) جاهزة ومختبرة. **صفحة الجلسة نفسها `GET /video-call/{booking}/join` (العرض)** تُبنى في المرحلة 8 مع الواجهات؛ الخدمة `joinSession` تعيد كل ما تحتاجه (الحالة والرابط والتوكن والملفات) أو تحويلًا للدفع.

| الوحدة | يقابل في Laravel |
|---|---|
| `lib/daily/client.ts` | `DailyService`: غرفة خاصة لكل حجز (nbf/exp = نافذة الدخول، `eject_at_room_exp`، 4 مشاركين)، توكن لكل طرف (المستشار owner)، حذف الغرفة بأفضل جهد |
| `services/sessions.ts` | `VideoCallController`: `joinSession` (waiting / live / ended / unavailable)، `announceJoin` (تنبيه الطرف الآخر مرة واحدة بتحديث مشروط)، `endSession`، القائمة والرفع والتنزيل |
| `lib/session-files.ts` | قواعد `mimes` (pdf, doc(x), xls(x), ppt(x), txt, jpg, jpeg, png) وحد 10MB |
| `lib/storage/{private-store,blob-store}.ts` | قرص `private`: Vercel Blob بوصول **خاص**؛ التنزيل يمر عبر التطبيق بعد التحقق من طرفي الجلسة |
| `lib/session-http.ts` + `app/video-call/**/route.ts` | `files` و`upload` و`download-file` و`end` بنفس الروابط |

- **الغرفة تُنشأ مرة واحدة** حتى لو دخل الطرفان معًا (قفل صف الحجز والغرفة؛ مجرَّب بدخول متزامن). الغريب لا يصل لشيء ولا يُستدعى Daily له.
- **تحسين عن Laravel:** نوع الملف يُفحص بمحتواه (الترويسة magic bytes) لا باسمه فقط: `fake.pdf` فيه PHP يُرفض (Laravel `mimes` يفعل ذلك أيضًا عبر تخمين MIME). التنزيل بترويسة `attachment` و`nosniff`.
- **تنبيه:** مجلد المسار الديناميكي الموحد `[id]` لأن Next لا يقبل اسمين مختلفين (`[booking]`/`[videoCall]`) في نفس الموضع؛ الروابط الفعلية كما هي.
- **حزمة جديدة:** `@vercel/blob` (2.9). `npm audit` أظهر 4 ثغرات عالية عبر `zod` المتفرعة منها، فأُضيف `overrides: { zod: "^4.6.6" }` في `next/package.json` والنتيجة **صفر ثغرات**. أعد الفحص عند تحديث الحزمة.
- **متغيرات `.env` جديدة:** `DAILY_API_URL` (افتراضي مذكور) و`BLOB_READ_WRITE_TOKEN` (متجر Blob بوصول private، ينشئه المستخدم من لوحة Vercel). `DAILY_API_KEY` موجود سابقًا. لا migrations جديدة.
- **غير مختبر فعليًا:** `blobPrivateStore` (يحتاج متجرًا حقيقيًا) واستدعاءات Daily الحقيقية؛ المختبَر بنسخ مزيفة تسجل الطلبات بحقولها الدقيقة. جرّبهما يدويًا عند النشر.
- **اختبارات منقولة:** `DailySessionTest` و`SessionJoinAlertTest` (ما عدا اختبارات العرض). جُرّب تخريب (إزالة حجز التنبيه، إزالة فحص المحتوى، إزالة فحص الطرفين) فالتقطته الاختبارات.

### المرحلة 6 ✅ — البريد عبر Resend (419 اختبارًا إجمالًا)
**كل الـ 13 Mailable في Laravel لها قالب ونوع إشعار** (اختبار يقرأ `app/Mail/*.php` ويفشل إن نقص واحد): طلب الموافقة، طلب الإدارة، قيد المراجعة، الموافقة/الرفض، التأكيد (مع `session.ics`)، الفاتورة، أرباح المستشار، إلغاء/عدم حضور، دخول الطرف الآخر، التذكير (24h مع `.ics`)، الترحيب، استعادة كلمة المرور، رمز الدخول.

**بديل الطابور (قرار):** بدل خدمة طابور خارجية، جدول `email_outbox` (migration جديد) يعمل كطابور `jobs` القديم:
1. `OutboxNotifier` يرسم القالب ويخزّن الإيميل (الموضوع، HTML، المرفقات base64).
2. بعد انتهاء الرد مباشرة (`after()` في Next) يُسلَّم عبر Resend.
3. ما فشل يُعاد بتأخير متزايد (1، 5، 15، 60، 240 دقيقة) حتى 5 محاولات ثم `failed` مع سبب الفشل، عبر `/api/cron/emails-flush` كل 5 دقائق.
4. الاستلام بتحديث مشروط (عاملان متزامنان لا يأخذان الإيميل نفسه) ومفتاح `Idempotency-Key: outbox-<id>` عند Resend فلا يتكرر الإرسال لو ضاع الرد. بلا `RESEND_KEY` لا يضيع شيء: يبقى معلقًا.

| الوحدة | ملاحظة |
|---|---|
| `lib/email/render.ts` + `html.ts` + `format.ts` | القوالب دوال نقية. **كل نص ديناميكي يمر عبر `esc()`** (Blade كان يفعل ذلك تلقائيًا؛ اختبار حقن `<script>`). الروابط كلها عبر `route()` واختبار يتحقق أن كل رابط في كل إيميل صفحة موجودة في المانيفست |
| `services/mail.ts` | `buildRenderContext` (يحمّل الحجز/الدفعة/الإعدادات) و`deliverPending` |
| `lib/email/resend.ts` | REST مباشر بلا حزمة (لا اعتماديات جديدة) |
| `app/api/cron/emails-flush` | رابط بنية فقط (أُضيف لاستثناءات حارس الروابط) |

**فروق مقصودة عن Laravel:**
- إيميل الأرباح كان يطبع `نسبة العمولة` فارغة (العمود غير موجود في Laravel، انظر "مشاكل معروفة")؛ النسخة الجديدة تطبع النسبة الفعلية أو الافتراضية 20%.
- الوقت في "قيد المراجعة" يطبع `10:00 - 10:30` بدل `10:00:00 - 10:30:00`.
- الشعار في الإيميل `public/images/logo-white.png` عبر `APP_URL` (إعداد صورة الموقع من لوحة الإدارة يأتي في المرحلة 9).
- التاريخ العربي الطويل من `Intl` ("السبت 10 أكتوبر 2026") يطابق Carbon.

**ما لم يُربط بعد:** إرسال الترحيب/استعادة كلمة المرور/رمز الدخول يحتاج صفحات الدخول (المرحلة 8)؛ القوالب والأنواع جاهزة (`welcome`, `password_reset`, `login_code`). التذكيرات تنتظر الـ cron في المرحلة 7 (النوع `session_reminder` والقالب جاهزان، و`sendDueReminders` جاهز).
**متغيرات `.env` جديدة:** `MAIL_FROM_ADDRESS` و`MAIL_FROM_NAME` (`RESEND_KEY` موجود). **أمر:** `npm run db:migrate` لإنشاء `email_outbox`.
**غير مختبر فعليًا:** إرسال حقيقي عبر Resend (النسخة المزيفة تفحص الطلب بحقوله الدقيقة)؛ جرّب إيميلًا حقيقيًا عند النشر، وتأكد من توثيق نطاق المرسل في Resend. جُرّب تخريب (إلغاء التهريب، إلغاء مفتاح الـ idempotency، إلغاء حد المحاولات) فالتقطته الاختبارات.

### المرحلة 7 ✅ — المهام المجدولة Cron (431 اختبارًا إجمالًا)
Laravel كان فيه أمران مجدولان فقط (`routes/console.php`)، وكلاهما نُقل، وأُضيفت مهمتان للبنية:

| المهمة | التكرار | يقابل |
|---|---|---|
| `/api/cron/payments-reconcile` | كل 10 دقائق | `payments:reconcile` |
| `/api/cron/session-reminders` | كل 5 دقائق | `sessions:send-reminders` (24h و1h وفتح الغرفة) |
| `/api/cron/emails-flush` | كل 5 دقائق | عامل الطابور القديم (إعادة إرسال الفاشل) |
| `/api/cron/maintenance` | يوميًا 03:30 UTC | تنظيف الجلسات المنتهية ورموز الدخول القديمة وعدادات الحد من الطلبات وإيميلات `sent` الأقدم من 30 يومًا |

- **المصدر الواحد:** `src/lib/cron-jobs.ts`. اختبار يفرض أن `vercel.json` يطابقه حرفيًا، ولكل مهمة ملف route، ولا route في `api/cron` خارج القائمة، **وأن كل أمر `Schedule::command` في Laravel له مهمة بنفس التكرار** (إن أُضيف أمر في Laravel أثناء التعايش فشل الاختبار).
- **الحماية:** كل مسار يتطلب `Authorization: Bearer $CRON_SECRET` (مقارنة ثابتة الزمن)، وبلا سر مضبوط يُرفض الجميع. Vercel يرسل الترويسة تلقائيًا عند ضبط `CRON_SECRET` في المتغيرات.
- **عدم التكرار:** `withoutOverlapping` في Laravel يقابله هنا الحجز الشرطي لكل تذكير ولكل إيميل (تشغيلان متداخلان لا يرسلان مرتين). المطابقة تقفل صف المعاملة.
- **المتطلب المهم:** تكرار أقل من مرة يوميًا **يتطلب خطة Vercel Pro**. على Hobby سيرفض النشر أو يقيّد الجدول. هذا قيد تكلفة يجب أن يُحسب مع قرار الانتقال.
- **الروابط:** المسارات الأربعة روابط بنية فقط (بلا مقابل في Laravel) في قائمة استثناء صريحة بحارس الروابط (مشتقة من `CRON_JOBS`).
- **اختبارات منقولة:** `SessionReminderTest` على مستوى الخدمة الكاملة (حجز في القاعدة ← إشعارات للطرفين بالعناوين الصحيحة)، وجُرّب تخريب (تجاهل من دخل الغرفة، حذف عدادات حيّة، تعطيل فحص السر) فالتقطته الاختبارات.
- **غير مختبر فعليًا:** تشغيل Vercel Cron نفسه (يُجرَّب بعد النشر من لوحة Vercel: Cron Jobs ← Run).

### المرحلة 8 (الجزء أ) ✅ — الموقع العام وصفحات الدخول (521 اختبارًا إجمالًا)
**ما بُني:** الشكل العام (`PublicShell`/`PublicChrome`: نفس الـ head وTailwind CDN بألوان الإعدادات ونفس السكربتات والهيدر والفوتر)، الصفحات: `/` ، `/about` ، `/vision-mission` ، `/strategic-goals` ، `/values` ، `/services` ، `/terms` ، `/privacy` ، `/contact`، وصفحات الدخول: `/auth/access` ، `/register` ، `/auth/code` ، `/auth/code/verify` ، `/forgot-password` ، `/reset-password/{token}`، ومسارات `POST /logout` ، `GET /verify-email/{token}` ، `POST /resend-verification` ، `POST /reset-password` ، Google/Apple (الأربعة)، وخرائط الموقع الأربع. روابط كلها كما هي.
- **التحويل:** سكربت لمرة واحدة `next/scripts/blade-to-tsx.mjs` + `gen-views.mjs` يحوّل Blade إلى TSX (يُستخدم لباقي الواجهات في الأجزاء القادمة)، ثم تُراجَع الملفات يدويًا. ما لا يفهمه يترك علامة `TODO(blade)` ولا يُسقط شيئًا بصمت.
- **السياق (`src/views/context.ts`):** `getView()` لكل طلب: الإعدادات (`setting`, `site_image`) والمستخدم وflash، بأسماء Blade نفسها (`route`, `old`, `errors`...). **Flash:** كوكي `bp_flash` يمرّره `proxy.ts` للصفحة ثم يحذفه (رسالة تظهر مرة واحدة). المدخلات القديمة لا تحفظ كلمة المرور أبدًا.
- **الدخول (`src/services/auth.ts` + `social.ts`):** كل قواعد الحسابات خدمة مختبرة بلا متصفح: دخول، تسجيل، تفعيل، إعادة إرسال، رمز البريد، نسيت/استعادة كلمة المرور، خروج، وGoogle/Apple. النماذج تُرسل بـ **Server Actions إلى الرابط نفسه** (تعمل دون JavaScript)، والروابط الأخرى route handlers. حماية CSRF: Origin يقارَن في المسارات المستقلة، وبوابة Apple مستثناة وتعتمد على `state` المشفّر.
- **Throttle والبوت:** كما في Laravel (5 محاولات/دقيقة للدخول، 3 رموز/دقيقة للبريد)، وTurnstile فاشل-مغلق.
- **رسائل التحقق:** كلها بالعربية (Laravel كان يعرض الإنجليزية الافتراضية لبعض القواعد لعدم وجود `lang/ar`). تُعرض رسالة واحدة لكل حقل.
- **إيميلات الدخول موصولة الآن:** `welcome` و`password_reset` و`login_code` عبر `OutboxNotifier`.
- **اختلافات مقصودة:** `login_code_email` يُحفظ في كوكي HttpOnly لعشر دقائق (كان في الجلسة)؛ `/reset-password/{token}` غير الصالح يحوّل إلى `/forgot-password?notice=reset_invalid` (الصفحة لا تكتب كوكي)؛ صفحة التواصل في group مستقل لإخفاء النشرة.
- **مشكلة معروفة (من Laravel، نُقلت كما هي):** قالب `layouts/public` يقارن `role === 'consultant'` والقيمة الفعلية `counselor`، فيرى المستشار رابط لوحة العميل في القائمة العلوية. لم أصلحها لأن الهدف نقل حرفي؛ تصحيحها سطر واحد في `PublicChrome.tsx`.
- **`@push('schema')`/`@push('analytics')`:** نُقلت يدويًا (FAQ والمنظمة للرئيسية، وحدث GA للرئيسية والتواصل).
- **ما بقي من المرحلة 8:** لوحات العميل والمستشار والإدارة، الاختبارات/المكتبة/نماذج التحليل/الاستشارات والحجز، صفحات الدفع (نجاح/فشل/انتظار)، صفحة غرفة الجلسة، و`intended` الذي يكتبه حارس الصفحات المحمية (الكوكي `bp_intended` تقرأه خدمة الدخول بالفعل).
- **لم يُجرَّب فعليًا:** الإرسال الحقيقي من Resend، وTurnstile وGoogle/Apple الحقيقية (اختُبرت بمحاكاة)، وعرض الصفحات في متصفح حقيقي (شُغّل `next start` وفُحص HTML).

### المرحلة 8 (الجزء ب) ✅ — الاستشارات والحجز والدفع (566 اختبارًا إجمالًا)
**ما بُني (كله بالروابط نفسها):** `/consultations` (12 في الصفحة، المميز ثم الأعلى تقييمًا) و`/consultations/{id}` (404 لغير النشط) و`POST /consultations/{id}/book` و`/booking/{id}/waiting-approval|payment|confirmation` و`DELETE /booking/{id}/cancel` (يقبل POST أيضًا لأن النماذج القديمة ترسل `_method`) و`POST /booking/{id}/pay` و`/my-bookings` و`/payment/success` و`/payment/failed`.
- **المواعيد المتاحة:** `lib/booking/slots.ts` دالة صافية تطابق `getAvailableSlots` (شرائح 30 دقيقة، تجاوز ما يقل عن ساعة اليوم، الحجوزات تحجب بالتطابق التام لوقت البداية).
- **حارس `auth`:** `proxy.ts` يحوّل زائر أي صفحة GET محمية (القائمة من المانيفست: `lib/auth/protected.ts`) إلى `/auth/access` ويحفظ المسار في `bp_intended` ليعود إليه بعد الدخول. معالجات POST تتحقق من الجلسة بنفسها.
- **رسائل بعد التحويل:** الصفحات لا تكتب كوكيز، فتحوّل بـ `?notice=<رمز>` والـ proxy يحوّل الرمز المعروف إلى رسالة (`views/notices.ts`)، ولا يُعرض أي نص يأتي من الرابط. معالجات POST تستخدم كوكي `bp_flash`.
- **ملكية الحجز:** حجز غير صاحبه يعطي 404 في الصفحات (كان 403 في Laravel) و403 في معالجات POST.
- **مشاكل أُصلحت أثناء النقل:** (1) سمات Alpine `@click`/`@submit`/`@change` كانت تسقط بصمت لأن React لا يقبل `@` في أسماء السمات، فتعطّل زر الإلغاء/اختيار الموعد وزر في صفحة التواصل (الجزء أ)؛ صارت `x-on:` والمحوّل يفعل ذلك تلقائيًا، وفي الاختبارات حارس يفشل إذا حذف React أي سمة. (2) صفحات الدفع كانت تربط `/bookings` وهو رابط غير موجود، فصار `consultations.my-bookings`. (3) `route('meeting.join')` غير المعرّف في قالب حجوزاتي صار `video-call.join`.
- **ما بقي من المرحلة 8:** `/dashboard` وبقية صفحات العميل (النتائج، الجلسات، الفواتير، الملف الشخصي)، صفحة غرفة الجلسة `/video-call/{id}/join`، لوحة المستشار، لوحة الإدارة، الاختبارات والمكتبة ونماذج التحليل.

### قاعدة الروابط: لا يتغير أي رابط (قرار 2026-12-12)
**كل روابط الموقع القديم تبقى كما هي حرفيًا** (156 رابطًا: 155 من `routes/*.php` + `/up`)، بأسمائها وطرقها، ومنها روابط الدفع (`/payment/neoleap/response`) والدخول (`/auth/access`) والإيميلات المرسلة سابقًا.
- **المصدر الواحد:** `next/src/lib/route-manifest.ts` مولَّد آليًا من ملفات Laravel بـ `node scripts/generate-routes.mjs` (مستخرج يقرأ المجموعات والـ prefix وresource وmatch، ويرمي خطأ على أي بناء لا يفهمه بدل تجاهله).
- **البناء:** `route(name, params)` مطلق بـ `APP_URL` (للإيميلات)، و`routePath()` نسبي (للصفحات)، بأنواع تمنع اسمًا خاطئًا أو باراميترًا ناقصًا وقت البناء. **ممنوع كتابة رابط يدويًا.**
- **الحراسة (`tests/routes.test.ts` و`tests/url-guard.test.ts`):** المانيفست يطابق ملفات Laravel، وكل `route('...')` مستخدم في عروض Laravel وكوده معرَّف، و29 رابطًا محوريًا بالحرف، ولا يجوز لأي page في Next أن تقدّم رابطًا ليس في المانيفست.
- **مسار الإدارة:** الصفحات تحت `src/app/internal-admin/` ويحوّلها `src/proxy.ts` من `ADMIN_PATH` (يُقرأ وقت التشغيل، والمقطع الداخلي مغلق). جُرّب فعليًا. (اسم يبدأ بـ `_` لا يصلح: Next يعدّه مجلدًا خاصًا.)
- **الملفات الثابتة:** `favicon.png` و`robots.txt` و`images/*` نُسخت إلى `next/public/` بنفس الروابط. روابط `/uploads/...` ستبقى أيضًا: تُحوَّل إلى Vercel Blob بـ rewrite في المرحلة 9 دون تغيير ما هو مخزن في القاعدة.
- **الـ HTTP methods:** تبقى كما هي (مثل `payment/neoleap/*` تقبل GET وPOST، وإشعار Apple يُستثنى من CSRF).
- عند تعديل أي route في Laravel أثناء التعايش: أعد توليد المانيفست وإلا فشل الاختبار.

### المراحل المتبقية (بالترتيب)
| # | المرحلة | ملاحظات |
|---|---|---|
| 8 | (أ) الموقع العام والدخول ✅ — (ب) بقية الصفحات: العميل، المستشار، الإدارة، الاختبارات، المكتبة، الحجز والدفع | `AdminBookingPageTest` `SeoTest` وغيرهما |
| 9 | رفع الملفات (Blob) والإعدادات والصور | `CloudStorageTest` |
| 10 | النشر على Vercel، ثم حذف Laravel وتحديث `CLAUDE.md` | بموافقة المستخدم |

### مخاطر مفتوحة
- **IP ثابت لبوابة الراجحي:** تأكد من متطلبات البنك. Vercel لا يعطي IP ثابتًا افتراضيًا (Static IPs مدفوع)، وبدونه قد يرفض البنك الطلبات.
- **`X-FORWARDED-FOR` عند الدفع:** على Vercel يُقرأ من ترويسة `x-forwarded-for` الواردة، وتوضع في طلب الدفع كما هو الآن.
- **الـ Cron:** الخطة المجانية مرة يوميًا فقط.
- الاختبارات الحالية (Laravel) تبقى المرجع حتى تُنقل سلوكياتها كلها.

## مشاكل معروفة (اكتُشفت أثناء النقل — في Laravel)
- `resources/views/consultations/my-bookings.blade.php:64` يستخدم `route('meeting.join')` وهذا المسار **غير معرَّف** (يرمي `RouteNotFoundException` عند عرضه). الصحيح `video-call.join`، وهو ما سيُستخدم في Next.
- `routes/api.php` فيه `/api/user` بحارس `auth:sanctum` والحزمة غير مثبتة: مسار ميت، لم يُنقل.

- `Consultant::commission_rate` مذكور في `$fillable` ويُقرأ في `BookingPaymentService`، **لكن لا migration تنشئ العمود**، فالعمولة تقع دائمًا على الافتراضي 20%. وصفحة إعدادات العمولة في الإدارة (`FinanceController::updateSettings`) لا تحفظ شيئًا. النسخة الجديدة فيها العمود فعلًا.
- `Consultant::isAvailableAt` يعدّ جلسة تبدأ لحظة انتهاء أخرى تعارضًا (حدود شاملة). نُقل كما هو؛ قرّر إن كان مقصودًا.

## مشاكل معروفة (خارج نطاق ما تم)
- **حفظ الملف الشخصي للمستشار يفشل** (`ConsultantController::updateProfile`): يحفظ `name` و`phone` في جدول `consultants`، وهو لا يحوي هذين العمودين (الاسم في `users`). اكتُشف في المهمة 10؛ بريد الإشعارات له نموذج مستقل فلا يتأثر.
- `DatabaseSeeder` يشمل `AnalysisModelSeeder`، الذي يتخطى نفسه بلا ملف. نماذج التحليل تُرفع من لوحة الإدارة.
- **`composer audit` (2026-11-15):** 11 تنبيهًا أمنيًا جديدًا في 8 حزم موجودة مسبقًا (`laravel/framework` < 13.40، وحزم Symfony، و`phpunit` 13.4.0). صدرت بعد فحص 2026-10-23، وليست من الحزم المضافة لتسجيل الدخول. لذلك يفشل فحص `composer audit` في GitHub Actions (`audit.yml`) حتى تُحدَّث. العلاج: `composer update` في مهمة مستقلة، ثم تشغيل الاختبارات.
- **npm متوسط (ليس عاليًا):** `tailwindcss` 3.4 عبر `postcss-selector-parser` (GHSA-rj75-hqrm-r3gf). الإصلاح الوحيد هو Tailwind 4، ويغيّر مخرجات CSS. صفحات الموقع الحي تحمّل Tailwind من CDN ولا تستهلك حزمة Vite، فتُرك كما هو. `npm audit --audit-level=high` ينجح.

## سجل الإنجاز
- **2026-10-03:** المهمة 1. PHPUnit مع MySQL في Docker، وFactories، وحارس يمنع لمس قاعدة التطوير أو الإنتاج.
- **2026-10-03:** المهمة 2. إغلاق الدفع الوهمي، وإصلاح الدفع الحقيقي عبر Paymob (المبلغ، HMAC، عدم تكرار المعالجة، التحقق من المبلغ)، و`BookingPaymentService`، وحذف تجاوز المستشار التجريبي، والمالية وإعدادات الدفع للأدمن فقط، وصلاحيات جلسات الفيديو، وحذف `run-setup.php`. 30 اختبارًا ناجحًا.
  - **قبل الإنتاج:** تعبئة HMAC Secret في إعدادات الدفع، وتجربة دفع Sandbox.
- **2026-10-04:** دمج المهمتين 1 و2 في `main` ورفعها لـ GitHub، بعد rebase فوق 13 commit من مايو كانت على GitHub فقط. حجب ملفات `.md` و`phpunit.xml` من الويب في `.htaccess`.
- **2026-10-04:** المهمة 2b. استبدال Paymob ببوابة مصرف الراجحي (نيوليب)، تكامل Bank Hosted حسب دليل REST v1.31:
  - التشفير، وطلب صفحة الدفع مع `X-FORWARDED-FOR`.
  - معالجة الإشعار والتحويل، والتحقق (paymentId وtrackId والمبلغ وCAPTURED)، وعدم تكرار المعالجة.
  - لوحة إعدادات جديدة: الأسرار مشفرة ولا تُعرض، مع اختبار الاتصال.
  - حذف كل كود Paymob. 42 اختبارًا ناجحًا.
  - **مطلوب:** تشغيل migration جديد، وإدخال بيانات UAT من البنك.
- **2026-10-04:** إكمال 2b:
  - **الاسترداد (action 2):** تلقائي عند إلغاء العميل لحجز مدفوع، وزر استرداد للأدمن في سجل المعاملات. محمي من التكرار، ويدعم حالة مدى (PROCESSING).
  - **الاستعلام (action 8):** أمر مجدول `payments:reconcile` كل 10 دقائق، يحسم الدفعات المعلقة (عميل دفع ثم أغلق الصفحة).
  - حقل جديد في الإعدادات لرابط Tranportal (الاسترداد والاستعلام).
  - 52 اختبارًا ناجحًا.
  - **ملاحظة:** الأمر المجدول يحتاج Scheduler يعمل (Laravel Cloud، أو cron على Hostinger).
- **2026-10-04:** المهمة 3 (`chore/laravel-cloud`، مبني فوق `feat/neoleap-payment`):
  - **الهيكل القياسي:** `public/` و`public/index.php`، وحذف `.htaccess` وسكربتات Hostinger وأدوات الصيانة على الويب.
  - **`vendor/`** خارج Git، وسكربتات composer القياسية، وإضافة `league/flysystem-aws-s3-v3`.
  - **التخزين:** قرصا `uploads` و`private` يحل محلهما Cloud تلقائيًا. الشعار وصور الموقع صارت في الإعدادات (وأُصلح خطأ الشعار الأبيض). رفع الملفات بامتدادات آمنة فقط.
  - **الإعدادات:** Trusted proxies، و`.env.example` جاهز لـ Cloud (database للجلسات والكاش والطوابير، و`SESSION_SAME_SITE=lax`).
  - 61 اختبارًا ناجحًا.
- **2026-10-04:** دمج `feat/neoleap-payment` في `main` ورفعه.
  - **مطلوب على Hostinger:** تشغيل الـ migration الجديد من زر "تحديث قاعدة البيانات" في الإعدادات.
- **2026-10-04:** المهمة 4 (`feat/resend-mail`، فوق `chore/laravel-cloud`):
  - Resend كمرسل البريد (`resend/resend-php`، وتحققت أن الربط يصل لـ Resend فعليًا).
  - كل الإيميلات الثمانية عبر الطابور (`ShouldQueue`).
  - إصلاح 3 روابط مكسورة في الإيميلات (الجلسات، الفواتير، الدفع)، وكل الروابط صارت عبر `route()`.
  - اختبار يتحقق أن كل رابط في كل إيميل يفتح صفحة موجودة.
  - 67 اختبارًا ناجحًا.
- **2026-10-04:** بيئة تجربة على Laravel Cloud تعمل: `https://thebrightbath-production-scv4tp.laravel.cloud`.
  - الإعداد: فرع `feat/resend-mail`، وMySQL 8.4 (Dev)، وbucketان `uploads` و`private`، وScheduler، وعامل طابور.
  - **إصلاح:** `AnalysisModelSeeder` كان ينسخ ملفًا من مسار على جهاز المطور ففشل على السيرفر. صار يتخطاه بتحذير، ويحفظ على القرص الخاص.
- **2026-10-04:** تبيّن أن الموقع لم يُطلق، وأن `thebrightbath.com` يعرض صفحة Parked من Hostinger. أُلغي نقل البيانات من الخطة.
- **2026-10-04:** دمج `chore/laravel-cloud` و`feat/resend-mail` في `main` ورفعه، بموافقة المستخدم.
- **2026-10-04:** المهمة 5 (`feat/daily-meetings`):
  - **Daily.co بدل WebRTC وJitsi:** غرفة خاصة لكل حجز تُنشأ عند أول دخول، وتوكن لكل طرف (المستشار owner)، ونافذة دخول من 10 دقائق قبل البداية حتى 30 دقيقة بعد النهاية.
  - **صفحة الجلسة بأربع حالات:** انتظار مع عداد، ومباشرة، ومنتهية، وغير متاحة. المستشار ينهي الجلسة فتُغلق الغرفة ويكتمل الحجز.
  - **رفع الملفات:** يبقى على القرص الخاص، لطرفي الجلسة فقط، وبأنواع آمنة. ولم يعد يعرض روابط عامة.
  - حذف `MeetingController` ونموذج الإشارات ونقاط WebRTC.
  - 81 اختبارًا ناجحًا.
  - **مطلوب:** `DAILY_API_KEY` في Cloud لتجربة فعلية.
- **2026-10-04:** المهمة 6 (`feat/session-reminders`):
  - **تذكيرات للعميل والمستشار:** قبل 24 ساعة وقبل ساعة، عبر الأمر المجدول `sessions:send-reminders` كل 5 دقائق.
  - **لا يتكرر الإرسال:** أعمدة `reminder_24h_sent_at` و`reminder_1h_sent_at` مع حجز ذري.
  - **لا يُرسل تذكير الـ24 ساعة** إن دُفع الحجز قبل أقل من ساعتين، لأن إيميل التأكيد وصل للتو.
  - **ملف تقويم `.ics`:** مع إيميل التأكيد وتذكير الـ24 ساعة.
  - **إصلاح بيانات الإيميلات:** اسم المستشار كان فارغًا في كل الإيميلات (لا عمود `name`)، ومدة الجلسة فارغة، وقيمة الجلسة في إيميل الأرباح دائمًا 0.
  - 93 اختبارًا ناجحًا.
- **2026-10-04:** المهمة 7 (`chore/cleanup`):
  - **لوحة الإدارة للأدمن فقط**، ومسار قابل للتغيير (`ADMIN_PATH`).
  - **صفحة تفاصيل الحجز في الإدارة** (كانت خطأ 500)، مع زر الاسترداد، ورابط "المعاملات والاسترداد" في القائمة.
  - **Cloudflare Turnstile بدل reCAPTCHA** (كان يستخدم مفاتيح Google التجريبية العامة)، في التسجيل والدخول ونسيت كلمة المرور.
  - **إصلاح استعادة كلمة المرور:** كانت معطلة بسبب عمود مفقود، والآن عليها تحقق.
  - حذف صفحات الأمان الفارغة وصفحة الإعدادات الوهمية والمهام المجدولة لأوامر غير موجودة.
  - **seeder المحتوى لا يمسح**، و`DatabaseSeeder` يشمل الاختبارات.
  - حذف حقل رابط Zoom وجدول إشارات WebRTC، وتصحيح صفحة الدفع، ورقم واتساب من الإعدادات.
  - 133 اختبارًا ناجحًا.
- **2026-10-04:** المهمة 7ب (`chore/laravel-13`):
  - **ترقية Laravel 11.47 إلى 13.34** (PHP ^8.3)، وPHPUnit 10 إلى 13، وPhpSpreadsheet 1 إلى 5.
  - **حذف حزم غير مستخدمة:** `barryvdh/laravel-dompdf` (لا يوجد إنشاء PDF في الموقع)، و`maatwebsite/excel`، و`pragmarx/google2fa`، و`laravel/breeze`.
  - **`composer audit`:** صفر ثغرات (كانت 46 في 13 حزمة).
  - **إصلاح كسرتين كشفتهما الاختبارات:** رفع نماذج التحليل (`getCellByColumnAndRow` حُذفت في PhpSpreadsheet 5)، وصيغة `#[DataProvider]`.
  - 133 اختبارًا ناجحًا بلا تحذيرات.
- **2026-10-04:** دمج الترقية في `main`.
  - **خلل بعد النشر:** الصفحات العامة أعطت 500، لأن Laravel 12+ أضاف توجيه Blade اسمه `@context` فكسر مفاتيح JSON-LD `"@context"`.
  - **الإصلاح:** `@@context`.
  - **اختبار جديد:** `ProductionLikeRenderTest` يفتح كل الصفحات العامة بإعدادات الإنتاج، وكل القوالب الـ111 تُترجم بلا أخطاء.
  - 153 اختبارًا ناجحًا، والموقع على Cloud يعمل.
- **2026-10-04:** ربط `thebrightbath.com` بـ Laravel Cloud (A إلى 103.133.1.1، وwww يحوّل للدومين الأساسي، وSSL يعمل).
- **2026-10-04:** إصلاح SEO (`fix/seo`):
  - **الـ sitemap:** كان يسرد روابط عربية غير موجودة (كلها 404)، وصار يُبنى بـ `route()`، ويشمل المستشارين وفصول المكتبة ونماذج التحليل.
  - **robots.txt:** نظيف، ولا يعلن مسار لوحة الإدارة.
  - **العناوين:** كل صفحة صار لها عنوانها، بعد أن كانت كلها تحمل العنوان الافتراضي.
  - **noindex** للصفحات التي تتطلب تسجيل دخول، و`og:type`، وأيقونة Apple.
  - 157 اختبارًا ناجحًا.
- **2026-10-23:** إصلاح التنبيهات الأمنية العالية (`cursor/security-audit-fixes-c69f`):
  - **npm:** Vite `5.4.21` → `8.3.5`، و`laravel-vite-plugin` `1.3.0` → `3.2.0`. كانت التنبيهات العالية في خادم التطوير (`GHSA-fx2h-pf6j-xcff` و`GHSA-587h-7wmj-h5pm` وما يتبعها حتى `<=6.4.3`). `npm audit --audit-level=high` نظيف.
  - **Composer:** `composer audit` بلا تنبيهات (عالية أو غيرها). لم يُمس `composer.lock`. لا migration ولا متغير `.env` جديد.
  - **البناء:** `resources/js/app.js` كان مفقودًا ففشل `npm run build`. أُضيف مدخل فارغ. `@apply` كان يستخدم `brand-DEFAULT` وهي ليست صنف Tailwind صالحًا؛ صارت `brand` (نفس لون `DEFAULT`). الصفحات العامة لا تستدعي `@vite`؛ Tailwind وAlpine وChart تبقى من CDN.
  - **CI:** `.github/workflows/audit.yml` يشغّل `npm audit --audit-level=high` و`composer audit`. Dependabot أسبوعي لـ npm وcomposer وgithub-actions، مع تجميع minor/patch.
  - أُضيف `package-lock.json` حتى يعمل `npm ci`.
  - **التحقق:** `npm run build` ينجح، و`npm audit --audit-level=high` و`composer audit` نظيفان، و157 اختبارًا ناجحًا (629 assertion).
- **2026-11-15:** دخول بلا كلمة مرور (`feat/email-code-social-login`):
  - **رمز بالبريد:** صفحة `auth/code`، رمز من 6 أرقام صالح 10 دقائق ولمرة واحدة، ويُحفظ مشفرًا (hash). يتعطل بعد 5 محاولات خاطئة، والرمز الأحدث فقط صالح. الإرسال محمي بـ Turnstile وحد 3 في الدقيقة لكل بريد و20 في الساعة لكل IP.
  - **Google وApple:** منقولان من مشروع علوم حسن. الربط بمعرّف الحساب (`google_id` و`apple_id`)، ثم بالبريد الموثّق. رد Apple يصل POST من موقعه، فاستُثني من CSRF ويحميه state مشفر وnonce.
  - **الأزرار** في صفحتي الدخول والتسجيل. زرا Google وApple يظهران فقط بعد ضبط مفاتيحهما، ومساراتهما 404 قبل ذلك.
  - كل طريقة تثبت ملكية البريد، فالبريد الجديد يحصل على حساب عميل موثّق، والحساب غير المفعّل يُفعَّل. الأدمن والمستشار يحتفظان بدورهما.
  - **حزم جديدة:** `laravel/socialite` ^5.31 و`firebase/php-jwt` ^7.0.
  - **migration:** جدول `login_codes`، وعمودا `google_id` و`apple_id` في `users`.
  - **متغيرات `.env`:** `GOOGLE_CLIENT_ID` و`GOOGLE_CLIENT_SECRET` و`APPLE_CLIENT_ID` و`APPLE_TEAM_ID` و`APPLE_KEY_ID` و`APPLE_PRIVATE_KEY`.
  - 191 اختبارًا ناجحًا (34 جديدًا).
- **2026-11-15:** تشخيص فشل Apple على الإنتاج (`fix/apple-login-diagnostics`):
  - كان الدخول ينتهي بـ "تعذر التحقق" بلا سبب في السجل. صار يُسجَّل warning بالسبب: رفض Apple لتبادل الرمز (مثل `invalid_client`)، أو مفتاح `.p8` تالف، أو سبب رفض ID token (issuer/audience/nonce/التوقيع). لا تُسجَّل أي قيمة سرية.
  - المفاتيح في Apple: `8VTXJLQH58` (علوم حسن) و`2X8TZBQD5T` (Bright Path SIWA، جديد). كلاهما Sign in with Apple على `com.hassanide.app`.
  - 194 اختبارًا ناجحًا (3 جديدة).
  - **السبب على الإنتاج:** Apple يرد `invalid_client`، مع أن ملف المفتاح وكود الموقع يُقبَلان عند تجربتهما محليًا بنفس المعرّفات. إذن القيم المخزنة في Laravel Cloud غير المتوقعة.
  - (`fix/apple-login-key-check`) سجل الرفض صار يضم `client_id` و`team_id` و`key_id` وبصمة الجزء العام من المفتاح (`AppleLogin::keyFingerprint()`)، للمقارنة بدون كشف المفتاح. بصمة `2X8TZBQD5T` هي `304c6ef828f2`.
  - **الحل:** السجل أظهر أن القيم المخزنة صحيحة. ثم جُرِّب رمز دخول حقيقي من Apple محليًا: المفتاح `2X8TZBQD5T` يُرفض (`invalid_client`) والمفتاح `JPALH9463X` يُقبل. صار الإنتاج على `APPLE_KEY_ID=JPALH9463X` (بصمته `73aa034d16dc`)، والدخول بـ Apple يعمل.
  - **درس للتشخيص:** Apple يفحص الرمز قبل المفتاح. فتجربة `/auth/token` برمز وهمي تعيد `invalid_grant` حتى مع مفتاح خاطئ، ولا تثبت شيئًا. الاختبار الصحيح برمز حقيقي.
  - **متبقٍ (اختياري):** إلغاء المفتاح غير الصالح `2X8TZBQD5T` من Apple Developer → Keys.
- **2026-11-15:** المهمة 10 (`feat/booking-flow-notifications`):
  - **مفتاح "الدفع مطلوب قبل الجلسة"** في لوحة الإدارة ← إعدادات الدفع ← "الحجز والإشعارات". مفعّل افتراضيًا (لا تغيير عند النشر).
    - موقوف: موافقة المستشار تؤكد الحجز مباشرة (`BookingFlowService::confirmWithoutPayment()`)، وحالة الدفع `waived` ("بدون دفع")، والأرباح صفر، ويصل الطرفين إيميل التأكيد مع ملف التقويم.
    - مفعّل: المسار القديم كما هو. `BookingPaymentService::confirm()` يبقى المكان الوحيد الذي يؤكد الحجوزات المدفوعة، وكود نيوليب لم يتغير.
    - تغيير المفتاح لا يمس الحجوزات الموجودة، ونصوص "إتمام الدفع" في صفحة الانتظار وإيميلات الطلب تتبع المفتاح.
  - **إيميلات المراحل الجديدة:**
    - طلب حجز جديد → الإدارة (`AdminBookingRequest`).
    - إلغاء العميل → المستشار. إلغاء أو "لم يحضر" من الإدارة، أو استرداد وإلغاء → الطرفان (`BookingStatusNotice`).
    - "غرفة الجلسة مفتوحة الآن" → الطرفان، مرة واحدة، من فتح الغرفة حتى بداية الجلسة. يغني عن أي تذكير لم يُرسل بعد، ولا يُرسل لمن دخل الغرفة.
    - تذكير الـ24 ساعة يُتخطى أيضًا إن تأكد الحجز بدون دفع قبل أقل من ساعتين (`confirmed_at`).
  - **تنبيه "فلان دخل الجلسة":** عند أول دخول لكل طرف إلى الغرفة المفتوحة يصل الطرف الآخر إيميل (`ParticipantJoined`) مع زر "انضم الآن". مرة واحدة لكل طرف في كل حجز (`client_joined_at` و`consultant_joined_at` بتحديث مشروط)، ولا يُرسل خارج نافذة الدخول، ولا إن تعذر فتح الغرفة، ولا للشخص نفسه. وفي لوحتي العميل والمستشار شارة "المستشار/العميل في الجلسة الآن".
  - **بريد الإشعارات:** الأدمن يحدد بريد إشعارات الإدارة من نفس البطاقة (وإن تُرك فارغًا يُستخدم `SUPERVISOR_EMAIL`، وإلا لا يُرسل). المستشار يحدد بريده من ملفه الشخصي (`consultants.notification_email`)، وكل إيميلات المستشار تمر عبر `Consultant::notificationEmail()`.
  - **migration:** `2026_11_15_000002_add_session_flow_to_bookings_table` (قيمة `waived`، و`confirmed_at` و`room_open_sent_at` و`client_joined_at` و`consultant_joined_at` في `bookings`، و`notification_email` في `consultants`).
  - لا متغيرات `.env` جديدة (`SUPERVISOR_EMAIL` كان في `.env.example` وصار مستخدمًا كاحتياطي).
  - 229 اختبارًا ناجحًا (35 جديدًا).
  - **بعد النشر:** إطفاء "الدفع مطلوب" وإدخال بريد الإدارة من لوحة الإدارة.

## قائمة ما قبل الإطلاق (المتبقي)
1. الاختبارات اليدوية (القائمة في المحادثة: الحساب، الإدارة، المستشار، الحجز، الجلسة، التذكيرات، الاختبارات).
2. **مفاتيح الراجحي UAT:** تجربة الدفع والاسترداد، ثم اعتماد البنك، ثم مفاتيح الإنتاج.
3. **المحتوى من لوحة الإدارة:** المستشارون وجداولهم، والشعار، ونماذج التحليل، ونصوص الموقع.
4. **البنية في Cloud:**
   - قاعدة البيانات Dev إلى Prod.
   - إيقاف Scale to zero.
   - `APP_URL=https://thebrightbath.com`.
   - سجل `_dmarc` في DNS.
5. **Google Search Console:** توثيق الدومين، وإرسال `https://thebrightbath.com/sitemap.xml`.
