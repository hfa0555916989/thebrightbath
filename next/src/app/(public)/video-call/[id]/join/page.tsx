import { notFound, redirect } from "next/navigation";
import { idParam, requireUser } from "@/lib/auth/guard";
import { JOIN_OPENS_MINUTES_BEFORE, joinOpensAt } from "@/lib/booking/domain";
import { routePath } from "@/lib/routes";
import { UserFacingError } from "@/services/context";
import { runtimeContext } from "@/services/runtime";
import { joinSession } from "@/services/sessions";
import { Seo } from "@/views/Seo";
import { withNotice } from "@/views/notices";
import { VideoRoom } from "@/views/video-call/Room";

export const dynamic = "force-dynamic";

/** VideoCallController::join. Opening the page also creates the room and announces the join, as before. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const bookingId = idParam((await params).id);
  const view = await requireUser();

  let result;
  try {
    result = await joinSession(runtimeContext(), bookingId, view.user.id);
  } catch (error) {
    if (error instanceof UserFacingError && error.status === 403) notFound();
    throw error;
  }
  if (result.kind === "redirect_payment") redirect(withNotice(routePath("consultations.payment", { booking: bookingId }), "session_pay_first"));
  if (result.kind === "not_confirmed") redirect(withNotice(routePath("consultations.my-bookings"), "session_not_confirmed"));

  const { booking } = result;
  return (
    <>
      <Seo title={"غرفة الجلسة - " + booking.bookingNumber} noindex />
      <VideoRoom
        view={view}
        booking={{ id: booking.id, booking_number: booking.bookingNumber, booking_date: booking.bookingDate, start_time: booking.startTime, end_time: booking.endTime, join_opens_at: joinOpensAt(booking) }}
        videoCallId={result.videoCall.id}
        state={result.state}
        roomUrl={result.roomUrl}
        token={result.token}
        isConsultant={result.isConsultant}
        otherUserName={result.otherUserName}
        files={result.files}
        joinOpensMinutesBefore={JOIN_OPENS_MINUTES_BEFORE}
      />
    </>
  );
}
