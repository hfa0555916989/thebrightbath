import { and, asc, eq, isNull } from "drizzle-orm";
import { bookings, users, videoCallMessages, videoCalls } from "@/db/schema";
import { joinClosesAt, joinOpensAt } from "@/lib/booking/domain";
import { DailyClient } from "@/lib/daily/client";
import { notifySafely } from "@/lib/notify";
import { route } from "@/lib/routes";
import { checkSessionFile, formatFileSize, sessionFilePath } from "@/lib/session-files";
import { APP_TIMEZONE } from "@/lib/time";
import { loadParties, nowOf, UserFacingError, type BookingParties, type Ctx } from "./context";

type VideoCallRow = typeof videoCalls.$inferSelect;

const logOf = (ctx: Ctx) => ctx.log ?? console;
const dailyOf = (ctx: Ctx) => new DailyClient(ctx.daily ?? {}, ctx.fetch);
const FORBIDDEN = "ليس لديك صلاحية الوصول لهذه الجلسة.";

/** Only the booking's client and consultant; returns true for the consultant. */
function authorizeParticipant(parties: BookingParties | null, userId: number): boolean {
  const isClient = parties?.booking.userId === userId;
  const isConsultant = parties?.consultantUser.id === userId;
  if (!parties || !(isClient || isConsultant)) throw new UserFacingError(FORBIDDEN, 403);
  return isConsultant;
}

/** One session per booking; the booking row is locked so two first visitors don't create two. */
export async function getOrCreateVideoCall(ctx: Ctx, bookingId: number): Promise<VideoCallRow> {
  return ctx.db.transaction(async (tx) => {
    await tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.id, bookingId)).for("update");
    const [existing] = await tx.select().from(videoCalls).where(eq(videoCalls.bookingId, bookingId)).limit(1);
    if (existing) return existing;

    const [created] = await tx.insert(videoCalls).values({ bookingId, roomToken: crypto.randomUUID().replace(/-/g, ""), status: "waiting" }).returning();
    return created!;
  });
}

/** The booking's Daily room, created on first use (the client and consultant may arrive together). */
async function roomFor(ctx: Ctx, call: VideoCallRow, parties: BookingParties): Promise<VideoCallRow> {
  if (call.dailyRoomUrl) return call;

  return ctx.db.transaction(async (tx) => {
    const [locked] = await tx.select().from(videoCalls).where(eq(videoCalls.id, call.id)).for("update");
    if (locked!.dailyRoomUrl) return locked!;

    const room = await dailyOf(ctx).createRoom(parties.booking.id, parties.booking);
    const [updated] = await tx.update(videoCalls).set({ dailyRoomName: room.name, dailyRoomUrl: room.url }).where(eq(videoCalls.id, call.id)).returning();
    return updated!;
  });
}

export type SessionState = "waiting" | "live" | "ended" | "unavailable";

export type JoinResult =
  | { kind: "redirect_payment"; message: string }
  | { kind: "not_confirmed"; message: string }
  | {
      kind: "page";
      state: SessionState;
      roomUrl: string | null;
      token: string | null;
      isConsultant: boolean;
      otherUserName: string;
      booking: BookingParties["booking"];
      videoCall: VideoCallRow;
      files: SessionFile[];
    };

/** VideoCallController::join */
export async function joinSession(ctx: Ctx, bookingId: number, userId: number): Promise<JoinResult> {
  const parties = await loadParties(ctx.db, bookingId);
  const isConsultant = authorizeParticipant(parties, userId);
  const { booking, client, consultantUser } = parties!;
  const now = nowOf(ctx);

  if (!["confirmed", "completed"].includes(booking.status)) {
    return booking.status === "approved"
      ? { kind: "redirect_payment", message: "يرجى إكمال الدفع أولاً للانضمام للجلسة." }
      : { kind: "not_confirmed", message: "لا يمكن الانضمام إلى جلسة غير مؤكدة." };
  }

  let call = await getOrCreateVideoCall(ctx, booking.id);
  const daily = dailyOf(ctx);

  let state: SessionState =
    booking.status === "completed" || now > joinClosesAt(booking) ? "ended" : now < joinOpensAt(booking) ? "waiting" : !daily.isConfigured ? "unavailable" : "live";

  let roomUrl: string | null = null;
  let token: string | null = null;

  if (state === "live") {
    try {
      call = await roomFor(ctx, call, parties!);
      const me = isConsultant ? consultantUser : client;
      token = await daily.createToken(call.dailyRoomName!, booking, { id: me.id, name: me.name }, isConsultant);
      roomUrl = call.dailyRoomUrl;
      if (call.status === "waiting") {
        const [started] = await ctx.db.update(videoCalls).set({ status: "active", startedAt: now }).where(and(eq(videoCalls.id, call.id), eq(videoCalls.status, "waiting"))).returning();
        if (started) call = started;
      }
    } catch (error) {
      logOf(ctx).error("Daily: could not open session room", { bookingId: booking.id, error: String(error) });
      state = "unavailable";
    }
  }

  if (state === "live") await announceJoin(ctx, parties!, isConsultant, now);

  return {
    kind: "page",
    state,
    roomUrl,
    token,
    isConsultant,
    otherUserName: isConsultant ? client.name : consultantUser.name,
    booking,
    videoCall: call,
    files: await listFileRows(ctx, call.id, userId),
  };
}

/** First entry of each party into the open room: tell the other party once (conditional update claims it). */
async function announceJoin(ctx: Ctx, parties: BookingParties, isConsultant: boolean, now: Date): Promise<void> {
  const column = isConsultant ? bookings.consultantJoinedAt : bookings.clientJoinedAt;
  const claimed = await ctx.db
    .update(bookings)
    .set(isConsultant ? { consultantJoinedAt: now } : { clientJoinedAt: now })
    .where(and(eq(bookings.id, parties.booking.id), isNull(column)))
    .returning({ id: bookings.id });
  if (claimed.length !== 1) return;

  await notifySafely(
    ctx.notifier,
    isConsultant
      ? { type: "participant_joined", bookingId: parties.booking.id, to: parties.client.email, audience: "client" }
      : { type: "participant_joined", bookingId: parties.booking.id, to: parties.consultantEmail, audience: "consultant" },
    logOf(ctx),
  );
}

/** The consultant ends the session for everyone; the client just leaves. Returns where to go next. */
export async function endSession(ctx: Ctx, bookingId: number, userId: number): Promise<{ redirectRoute: "consultant.dashboard" | "client.dashboard" }> {
  const parties = await loadParties(ctx.db, bookingId);
  const isConsultant = authorizeParticipant(parties, userId);

  if (isConsultant) {
    const [call] = await ctx.db.update(videoCalls).set({ status: "ended", endedAt: nowOf(ctx) }).where(eq(videoCalls.bookingId, bookingId)).returning();
    if (call) await dailyOf(ctx).deleteRoom(call.dailyRoomName, logOf(ctx));
    await ctx.db.update(bookings).set({ status: "completed" }).where(and(eq(bookings.id, bookingId), eq(bookings.status, "confirmed")));
  }

  return { redirectRoute: isConsultant ? "consultant.dashboard" : "client.dashboard" };
}

// ── Shared files ───────────────────────────────────────────────────────

export interface SessionFile {
  id: number;
  name: string | null;
  size: string;
  user_name: string;
  mine: boolean;
  time: string;
  url: string;
}

const hm = (instant: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: APP_TIMEZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(instant);

const toFile = (row: { id: number; fileName: string | null; fileSize: number | null; userId: number; userName: string; createdAt: Date }, viewerId: number): SessionFile => ({
  id: row.id,
  name: row.fileName,
  size: formatFileSize(row.fileSize),
  user_name: row.userName,
  mine: row.userId === viewerId,
  time: hm(row.createdAt),
  url: route("video-call.download-file", { message: row.id }),
});

async function listFileRows(ctx: Ctx, videoCallId: number, viewerId: number): Promise<SessionFile[]> {
  const rows = await ctx.db
    .select({ id: videoCallMessages.id, fileName: videoCallMessages.fileName, fileSize: videoCallMessages.fileSize, userId: videoCallMessages.userId, userName: users.name, createdAt: videoCallMessages.createdAt })
    .from(videoCallMessages)
    .innerJoin(users, eq(users.id, videoCallMessages.userId))
    .where(and(eq(videoCallMessages.videoCallId, videoCallId), eq(videoCallMessages.type, "file")))
    .orderBy(asc(videoCallMessages.createdAt), asc(videoCallMessages.id));
  return rows.map((row) => toFile(row, viewerId));
}

async function authorizeCall(ctx: Ctx, videoCallId: number, userId: number): Promise<VideoCallRow> {
  const [call] = await ctx.db.select().from(videoCalls).where(eq(videoCalls.id, videoCallId));
  if (!call) throw new UserFacingError("غير موجود", 404);
  authorizeParticipant(await loadParties(ctx.db, call.bookingId), userId);
  return call;
}

export async function listSessionFiles(ctx: Ctx, videoCallId: number, userId: number): Promise<SessionFile[]> {
  await authorizeCall(ctx, videoCallId, userId);
  return listFileRows(ctx, videoCallId, userId);
}

export async function uploadSessionFile(ctx: Ctx, input: { videoCallId: number; userId: number; name: string; bytes: Uint8Array }): Promise<SessionFile> {
  const call = await authorizeCall(ctx, input.videoCallId, input.userId);

  const checked = checkSessionFile(input.name, input.bytes);
  if ("error" in checked) throw new UserFacingError(checked.error, 422);
  if (!ctx.store) throw new Error("No private store configured");

  const path = sessionFilePath(call.id, checked.extension);
  await ctx.store.put(path, input.bytes, checked.mime);

  const [message] = await ctx.db
    .insert(videoCallMessages)
    .values({ videoCallId: call.id, userId: input.userId, type: "file", fileName: input.name.slice(0, 255), filePath: path, fileType: checked.mime, fileSize: input.bytes.length })
    .returning();
  const [user] = await ctx.db.select({ name: users.name }).from(users).where(eq(users.id, input.userId));

  return toFile({ ...message!, userName: user!.name }, input.userId);
}

export async function downloadSessionFile(ctx: Ctx, messageId: number, userId: number): Promise<{ name: string; contentType: string; bytes: Uint8Array }> {
  const [message] = await ctx.db.select().from(videoCallMessages).where(eq(videoCallMessages.id, messageId));
  if (!message) throw new UserFacingError("غير موجود", 404);
  await authorizeCall(ctx, message.videoCallId, userId);

  const stored = message.type === "file" && message.filePath ? await ctx.store?.get(message.filePath) : null;
  if (!stored) throw new UserFacingError("غير موجود", 404);

  return { name: message.fileName ?? "file", contentType: stored.contentType, bytes: stored.bytes };
}
