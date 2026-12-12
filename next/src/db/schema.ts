/**
 * Postgres schema — the end state of the 35 Laravel migrations (database/migrations),
 * minus what Laravel itself needed (cache, jobs, sessions, failed_jobs: replaced by
 * Vercel services) and minus dead columns (Paymob fields, video_call_signals).
 *
 * Money is numeric (returned as string, converted in the data layer); dates are
 * "YYYY-MM-DD" strings and times "HH:MM:SS" strings, as in MySQL; instants are
 * timestamptz and always UTC at rest.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

const id = () => integer().primaryKey().generatedByDefaultAsIdentity();
const instant = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => instant("created_at").notNull().defaultNow();
const updatedAt = () => instant("updated_at").notNull().defaultNow().$onUpdate(() => new Date());

// ── Enums ──────────────────────────────────────────────────────────────

export const userRole = pgEnum("user_role", ["admin", "counselor", "client"]);

export const bookingStatus = pgEnum("booking_status", [
  "pending_approval",
  "approved",
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "rejected",
  "no_show",
]);

export const bookingPaymentStatus = pgEnum("booking_payment_status", ["pending", "paid", "refunded", "failed", "waived"]);

export const paymentStatus = pgEnum("payment_status", ["pending", "processing", "completed", "failed", "refunded", "cancelled"]);

export const attemptStatus = pgEnum("attempt_status", ["new", "viewed", "reviewed", "in_progress", "completed"]);

export const contactStatus = pgEnum("contact_status", ["new", "read", "replied"]);

export const videoCallStatus = pgEnum("video_call_status", ["waiting", "active", "ended"]);

export const videoMessageType = pgEnum("video_message_type", ["text", "file"]);

// ── Users & auth ───────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: id(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    googleId: varchar("google_id", { length: 255 }).unique(),
    appleId: varchar("apple_id", { length: 255 }).unique(),
    phone: varchar({ length: 255 }),
    emailVerifiedAt: instant("email_verified_at"),
    password: varchar({ length: 255 }).notNull(),
    passwordChangedAt: instant("password_changed_at"),
    role: userRole().notNull().default("client"),
    hasBookAccess: boolean("has_book_access").notNull().default(false),
    verificationToken: varchar("verification_token", { length: 255 }),
    verificationTokenExpiresAt: instant("verification_token_expires_at"),
    passwordResetToken: varchar("password_reset_token", { length: 255 }),
    passwordResetExpiresAt: instant("password_reset_expires_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("users_email_lower_idx").on(sql`lower(${t.email})`)],
);

/** One-time sign-in codes sent by email. Only the hash is stored. */
export const loginCodes = pgTable(
  "login_codes",
  {
    id: id(),
    email: varchar({ length: 255 }).notNull(),
    codeHash: varchar("code_hash", { length: 255 }).notNull(),
    attempts: smallint().notNull().default(0),
    ipAddress: varchar("ip_address", { length: 45 }),
    expiresAt: instant("expires_at").notNull(),
    consumedAt: instant("consumed_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("login_codes_email_idx").on(t.email)],
);

/**
 * Server-side sessions: the cookie holds a random token, only its SHA-256 is stored here,
 * so a leaked table cannot be replayed and any session can be revoked (logout, password change).
 */
export const sessions = pgTable(
  "sessions",
  {
    /** sha256(token), hex */
    id: varchar({ length: 64 }).primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: varchar("user_agent", { length: 255 }),
    expiresAt: instant("expires_at").notNull(),
    lastActiveAt: instant("last_active_at").notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId), index("sessions_expires_idx").on(t.expiresAt)],
);

/** Fixed-window counters shared by all serverless instances (login and code throttling). */
export const rateLimits = pgTable("rate_limits", {
  key: varchar({ length: 255 }).primaryKey(),
  count: integer().notNull(),
  resetAt: instant("reset_at").notNull(),
});

// ── Consultants & bookings ─────────────────────────────────────────────

export const consultants = pgTable("consultants", {
  id: id(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  /** Where booking/session emails go; falls back to the account email. */
  notificationEmail: varchar("notification_email", { length: 255 }),
  specialization: varchar({ length: 255 }).notNull(),
  specializationAr: varchar("specialization_ar", { length: 255 }).notNull(),
  bio: text(),
  bioAr: text("bio_ar"),
  photo: varchar({ length: 255 }),
  pricePer30Min: numeric("price_per_30_min", { precision: 8, scale: 2 }).notNull().default("115.00"),
  pricePer60Min: numeric("price_per_60_min", { precision: 8, scale: 2 }).notNull().default("200.00"),
  experienceYears: integer("experience_years").notNull().default(0),
  certifications: jsonb(),
  meetingLink: varchar("meeting_link", { length: 255 }),
  bankName: varchar("bank_name", { length: 255 }),
  bankAccountName: varchar("bank_account_name", { length: 255 }),
  bankAccountNumber: varchar("bank_account_number", { length: 255 }),
  bankIban: varchar("bank_iban", { length: 255 }),
  /**
   * Platform commission in percent; null means the default (20).
   * NOTE: Laravel's Consultant model lists this field but no migration ever created it.
   */
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }),
  isActive: boolean("is_active").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  totalSessions: integer("total_sessions").notNull().default(0),
  rating: numeric({ precision: 2, scale: 1 }).notNull().default("5.0"),
  reviewsCount: integer("reviews_count").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const consultantSchedules = pgTable(
  "consultant_schedules",
  {
    id: id(),
    consultantId: integer("consultant_id")
      .notNull()
      .references(() => consultants.id, { onDelete: "cascade" }),
    /** 0 = Sunday … 6 = Saturday */
    dayOfWeek: smallint("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    isAvailable: boolean("is_available").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("cs_consultant_day_idx").on(t.consultantId, t.dayOfWeek)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: id(),
    bookingNumber: varchar("booking_number", { length: 255 }).notNull().unique(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    consultantId: integer("consultant_id")
      .notNull()
      .references(() => consultants.id, { onDelete: "cascade" }),
    bookingDate: date("booking_date", { mode: "string" }).notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(30),
    price: numeric({ precision: 8, scale: 2 }).notNull(),
    consultantEarnings: numeric("consultant_earnings", { precision: 10, scale: 2 }).notNull().default("0"),
    adminEarnings: numeric("admin_earnings", { precision: 10, scale: 2 }).notNull().default("0"),
    status: bookingStatus().notNull().default("pending_approval"),
    clientNotes: text("client_notes"),
    consultantNotes: text("consultant_notes"),
    meetingLink: varchar("meeting_link", { length: 255 }),
    paymentStatus: bookingPaymentStatus("payment_status").notNull().default("pending"),
    paymentReference: varchar("payment_reference", { length: 255 }),
    paymentMethod: varchar("payment_method", { length: 255 }),
    paymentData: jsonb("payment_data"),
    transactionId: varchar("transaction_id", { length: 255 }),
    paidAt: instant("paid_at"),
    confirmedAt: instant("confirmed_at"),
    reminder24hSentAt: instant("reminder_24h_sent_at"),
    reminder1hSentAt: instant("reminder_1h_sent_at"),
    roomOpenSentAt: instant("room_open_sent_at"),
    clientJoinedAt: instant("client_joined_at"),
    consultantJoinedAt: instant("consultant_joined_at"),
    cancelledAt: instant("cancelled_at"),
    cancellationReason: varchar("cancellation_reason", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("bookings_consultant_date_status_idx").on(t.consultantId, t.bookingDate, t.status),
    index("bookings_user_status_idx").on(t.userId, t.status),
    index("bookings_date_time_idx").on(t.bookingDate, t.startTime),
  ],
);

// ── Payments ───────────────────────────────────────────────────────────

/** Customer-facing payment record, created only when the gateway confirms a payment. */
export const payments = pgTable(
  "payments",
  {
    id: id(),
    paymentId: varchar("payment_id", { length: 255 }).notNull().unique(),
    bookingId: integer("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: numeric({ precision: 10, scale: 2 }).notNull(),
    currency: varchar({ length: 255 }).notNull().default("SAR"),
    status: paymentStatus().notNull().default("pending"),
    paymentMethod: varchar("payment_method", { length: 255 }),
    gateway: varchar({ length: 255 }),
    gatewayTransactionId: varchar("gateway_transaction_id", { length: 255 }),
    gatewayResponse: jsonb("gateway_response"),
    cardBrand: varchar("card_brand", { length: 255 }),
    cardLastFour: varchar("card_last_four", { length: 255 }),
    description: text(),
    ipAddress: varchar("ip_address", { length: 255 }),
    userAgent: varchar("user_agent", { length: 255 }),
    completedAt: instant("completed_at"),
    refundedAt: instant("refunded_at"),
    refundAmount: numeric("refund_amount", { precision: 10, scale: 2 }),
    refundReason: varchar("refund_reason", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("payments_status_created_idx").on(t.status, t.createdAt), index("payments_user_status_idx").on(t.userId, t.status)],
);

/**
 * One row per gateway attempt. Laravel stored a polymorphic payable; only bookings
 * were ever payable, so this is a plain booking_id.
 */
export const paymentTransactions = pgTable(
  "payment_transactions",
  {
    id: id(),
    /** trackId at first; replaced by the gateway's transId once paid. */
    transactionId: varchar("transaction_id", { length: 255 }).notNull().unique(),
    /** The gateway's paymentId. */
    orderId: varchar("order_id", { length: 255 }),
    bookingId: integer("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    amount: numeric({ precision: 10, scale: 2 }).notNull(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    currency: varchar({ length: 255 }).notNull().default("SAR"),
    /** pending | success | failed | refunded */
    status: varchar({ length: 255 }).notNull().default("pending"),
    paymentMethod: varchar("payment_method", { length: 255 }),
    cardType: varchar("card_type", { length: 255 }),
    cardLastFour: varchar("card_last_four", { length: 255 }),
    gatewayResponse: jsonb("gateway_response").$type<Record<string, unknown>>(),
    errorMessage: text("error_message"),
    customerEmail: varchar("customer_email", { length: 255 }),
    customerPhone: varchar("customer_phone", { length: 255 }),
    paidAt: instant("paid_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("payment_transactions_status_created_idx").on(t.status, t.createdAt),
    index("payment_transactions_order_idx").on(t.orderId),
    index("payment_transactions_booking_idx").on(t.bookingId),
  ],
);

/**
 * Gateway credentials entered from the admin panel. `tranportalPassword` and
 * `resourceKey` hold AES-GCM ciphertext (see lib/crypto/secret.ts), never plain text.
 * Laravel's Paymob-era columns (api_key, hmac_secret, …) are gone with Paymob.
 */
export const paymentSettings = pgTable("payment_settings", {
  id: id(),
  gateway: varchar({ length: 255 }).notNull().default("neoleap").unique(),
  tranportalId: varchar("tranportal_id", { length: 255 }),
  tranportalPassword: text("tranportal_password"),
  resourceKey: text("resource_key"),
  endpointUrl: varchar("endpoint_url", { length: 500 }),
  supportEndpointUrl: varchar("support_endpoint_url", { length: 500 }),
  currency: varchar({ length: 255 }).notNull().default("SAR"),
  isSandbox: boolean("is_sandbox").notNull().default(true),
  isActive: boolean("is_active").notNull().default(false),
  supportedMethods: jsonb("supported_methods"),
  extraSettings: jsonb("extra_settings"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ── Video sessions ─────────────────────────────────────────────────────

export const videoCalls = pgTable(
  "video_calls",
  {
    id: id(),
    bookingId: integer("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    roomToken: varchar("room_token", { length: 64 }).notNull().unique(),
    dailyRoomName: varchar("daily_room_name", { length: 255 }),
    dailyRoomUrl: varchar("daily_room_url", { length: 500 }),
    status: videoCallStatus().notNull().default("waiting"),
    startedAt: instant("started_at"),
    endedAt: instant("ended_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("video_calls_booking_status_idx").on(t.bookingId, t.status)],
);

export const videoCallMessages = pgTable(
  "video_call_messages",
  {
    id: id(),
    videoCallId: integer("video_call_id")
      .notNull()
      .references(() => videoCalls.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: videoMessageType().notNull().default("text"),
    content: text(),
    fileName: varchar("file_name", { length: 255 }),
    /** Path on the private store, only reachable by the two parties. */
    filePath: varchar("file_path", { length: 255 }),
    fileType: varchar("file_type", { length: 255 }),
    fileSize: integer("file_size"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("video_call_messages_call_created_idx").on(t.videoCallId, t.createdAt)],
);

// ── Assessments ────────────────────────────────────────────────────────

export const assessments = pgTable("assessments", {
  id: id(),
  slug: varchar({ length: 255 }).notNull().unique(),
  type: varchar({ length: 255 }),
  name: varchar({ length: 255 }).notNull(),
  description: text(),
  isActive: boolean("is_active").notNull().default(true),
  configJson: jsonb("config_json"),
  icon: varchar({ length: 255 }),
  image: varchar({ length: 255 }),
  estimatedMinutes: integer("estimated_minutes").notNull().default(15),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const assessmentQuestions = pgTable(
  "assessment_questions",
  {
    id: id(),
    assessmentId: integer("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    code: varchar({ length: 255 }).notNull(),
    textAr: text("text_ar").notNull(),
    dimensionKey: varchar("dimension_key", { length: 255 }).notNull(),
    order: integer().notNull().default(0),
    optionsJson: jsonb("options_json"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [unique("assessment_questions_assessment_code_unique").on(t.assessmentId, t.code)],
);

export const assessmentAttempts = pgTable(
  "assessment_attempts",
  {
    id: id(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    guestName: varchar("guest_name", { length: 255 }),
    guestEmail: varchar("guest_email", { length: 255 }),
    guestPhone: varchar("guest_phone", { length: 255 }),
    assessmentSlug: varchar("assessment_slug", { length: 255 }),
    assessmentName: varchar("assessment_name", { length: 255 }),
    /** Nullable since 2024-12-21: attempts may reference a file-based assessment by slug. */
    assessmentId: integer("assessment_id").references(() => assessments.id, { onDelete: "cascade" }),
    answersJson: jsonb("answers_json"),
    scoresJson: jsonb("scores_json"),
    typeCode: varchar("type_code", { length: 50 }),
    summary: text(),
    summaryLevel: varchar("summary_level", { length: 255 }),
    reportPath: varchar("report_path", { length: 255 }),
    status: attemptStatus().notNull().default("new"),
    counselorId: integer("counselor_id").references(() => users.id, { onDelete: "set null" }),
    counselorNotes: text("counselor_notes"),
    ipAddress: varchar("ip_address", { length: 255 }),
    userAgent: varchar("user_agent", { length: 255 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("assessment_attempts_assessment_status_idx").on(t.assessmentId, t.status), index("assessment_attempts_created_idx").on(t.createdAt)],
);

export const analysisModels = pgTable("analysis_models", {
  id: id(),
  name: varchar({ length: 255 }).notNull(),
  slug: varchar({ length: 255 }).notNull().unique(),
  description: text(),
  icon: varchar({ length: 255 }).notNull().default("fa-file-alt"),
  color: varchar({ length: 255 }).notNull().default("#D4AF37"),
  originalFileName: varchar("original_file_name", { length: 255 }),
  /** Path on the private store. */
  filePath: varchar("file_path", { length: 255 }),
  structure: jsonb(),
  data: jsonb(),
  settings: jsonb(),
  isActive: boolean("is_active").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  order: integer().notNull().default(0),
  viewsCount: integer("views_count").notNull().default(0),
  downloadsCount: integer("downloads_count").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ── Content ────────────────────────────────────────────────────────────

export const bookChapters = pgTable("book_chapters", {
  id: id(),
  title: varchar({ length: 255 }).notNull(),
  slug: varchar({ length: 255 }).notNull().unique(),
  excerpt: text(),
  order: integer().notNull().default(0),
  isFree: boolean("is_free").notNull().default(false),
  contentHtml: text("content_html"),
  cover: varchar({ length: 255 }),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const contactMessages = pgTable("contact_messages", {
  id: id(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull(),
  phone: varchar({ length: 255 }),
  subject: varchar({ length: 255 }),
  message: text().notNull(),
  status: contactStatus().notNull().default("new"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const contentItems = pgTable(
  "content_items",
  {
    id: id(),
    /** stat, feature, service, step, testimonial, value, goal, team, faq, process_step */
    type: varchar({ length: 255 }).notNull(),
    /** home, about, services, assessments, consultations, contact, global */
    page: varchar({ length: 255 }).notNull().default("home"),
    title: varchar({ length: 255 }),
    subtitle: varchar({ length: 255 }),
    body: text(),
    image: varchar({ length: 255 }),
    icon: varchar({ length: 255 }),
    color: varchar({ length: 255 }),
    link: varchar({ length: 255 }),
    order: integer().notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    meta: jsonb(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("content_items_lookup_idx").on(t.type, t.page, t.isActive, t.order)],
);

export const siteSettings = pgTable("site_settings", {
  id: id(),
  group: varchar({ length: 255 }).notNull().default("general"),
  key: varchar({ length: 255 }).notNull().unique(),
  value: text(),
  type: varchar({ length: 255 }).notNull().default("text"),
  label: varchar({ length: 255 }),
  description: varchar({ length: 255 }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ── Email outbox (replaces Laravel's jobs table for mail) ──────────────

/**
 * Every email is written here first and then delivered (right away, and again by the
 * cron job if that failed): nothing is lost when Resend is down, like the old queue.
 */
export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: id(),
    type: varchar({ length: 64 }).notNull(),
    toEmail: varchar("to_email", { length: 255 }).notNull(),
    subject: varchar({ length: 500 }).notNull(),
    html: text().notNull(),
    attachments: jsonb().$type<{ filename: string; contentType: string; content: string }[]>().notNull().default([]),
    /** pending → sent, or failed after too many attempts */
    status: varchar({ length: 16 }).notNull().default("pending"),
    attempts: integer().notNull().default(0),
    lastError: text("last_error"),
    nextAttemptAt: instant("next_attempt_at").notNull().defaultNow(),
    sentAt: instant("sent_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("email_outbox_due_idx").on(t.status, t.nextAttemptAt)],
);
