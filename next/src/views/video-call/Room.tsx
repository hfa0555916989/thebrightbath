// Hand-ported from resources/views/video-call/room.blade.php (the inline scripts are kept as they were).
import type { SessionFile } from "@/services/sessions";
import type { SessionState } from "@/services/sessions";
import type { View } from "@/views/context";
import { PhpDate, twelveHourOf } from "@/views/helpers";

export interface RoomBooking {
  id: number;
  booking_number: string;
  /** "YYYY-MM-DD" */
  booking_date: string;
  start_time: string;
  end_time: string;
  /** when the room opens / ms since epoch */
  join_opens_at: Date;
}

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

/** Carbon's `->locale('ar')->translatedFormat('l j F Y')`, Latin digits like Carbon. */
export function arabicLongDate(isoDate: string): string {
  const [y = 0, m = 1, d = 1] = isoDate.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]} ${d} ${MONTHS[m - 1]} ${y}`;
}

/** JSON safe to place inside an inline <script>. */
const js = (value: unknown): string => JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export interface RoomProps {
  view: View;
  booking: RoomBooking;
  videoCallId: number;
  state: SessionState;
  roomUrl: string | null;
  token: string | null;
  isConsultant: boolean;
  otherUserName: string;
  files: SessionFile[];
  joinOpensMinutesBefore: number;
}

export function VideoRoom({ view, booking, videoCallId, state, roomUrl, token, isConsultant, otherUserName, files, joinOpensMinutesBefore }: RoomProps) {
  const { route } = view;
  const confirmEnd = "if(!confirm('إنهاء الجلسة للطرفين وإغلاق الغرفة؟')) $event.preventDefault()";
  const dailyScript = `(function () {
        const callFrame = window.DailyIframe.createFrame(document.getElementById('daily-frame'), {
            iframeStyle: { width: '100%', height: '100%', border: '0' },
            showLeaveButton: true,
            showFullscreenButton: true,
        });
        callFrame.join({ url: ${js(roomUrl)}, token: ${js(token)} });
        callFrame.on('left-meeting', function () {
            document.getElementById('daily-frame').classList.add('hidden');
            document.getElementById('left-meeting').classList.remove('hidden');
        });
    })();`;
  const countdownScript = `(function () {
        const opensAt = ${booking.join_opens_at.getTime()};
        const el = document.getElementById('countdown');
        function tick() {
            const left = Math.max(0, Math.floor((opensAt - Date.now()) / 1000));
            if (left === 0) { location.reload(); return; }
            const d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600),
                  m = Math.floor(left % 3600 / 60), s = left % 60;
            el.textContent = (d ? d + 'd ' : '') + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        }
        tick();
        setInterval(tick, 1000);
    })();`;
  const filesScript = `(function () {
        const listUrl = ${js(route("video-call.files", { videoCall: videoCallId }))};
        const uploadUrl = ${js(route("video-call.upload-file", { videoCall: videoCallId }))};
        const list = document.getElementById('file-list');
        const empty = document.getElementById('no-files');
        const errorEl = document.getElementById('upload-error');

        function render(files) {
            list.innerHTML = '';
            empty.classList.toggle('hidden', files.length > 0);
            files.forEach(function (f) {
                const li = document.createElement('li');
                li.className = 'flex items-start justify-between gap-2 border-b border-brand-border pb-2';
                const info = document.createElement('div');
                const link = document.createElement('a');
                link.href = f.url;
                link.textContent = f.name;
                link.className = 'text-brand-dark font-medium hover:text-brand-gold break-all';
                const meta = document.createElement('p');
                meta.className = 'text-xs text-brand-textMuted';
                meta.textContent = (f.mine ? 'أنت' : f.user_name) + ' · ' + f.size + ' · ' + f.time;
                info.append(link, meta);
                li.append(info);
                list.append(li);
            });
        }

        function refresh() {
            fetch(listUrl, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
                .then(function (r) { return r.json(); })
                .then(function (data) { render(data.files); })
                .catch(function () {});
        }

        document.getElementById('upload-form').addEventListener('submit', function (e) {
            e.preventDefault();
            const input = document.getElementById('file-input');
            if (!input.files.length) return;
            const button = document.getElementById('upload-button');
            const body = new FormData();
            body.append('file', input.files[0]);
            button.disabled = true;
            button.textContent = 'جاري الرفع...';
            errorEl.classList.add('hidden');

            fetch(uploadUrl, { method: 'POST', headers: { 'Accept': 'application/json' }, credentials: 'same-origin', body: body })
                .then(function (r) { return r.json().then(function (data) { return { ok: r.ok, data: data }; }); })
                .then(function (res) {
                    if (!res.ok) {
                        errorEl.textContent = (res.data.errors && res.data.errors.file && res.data.errors.file[0]) || res.data.message || 'تعذر رفع الملف';
                        errorEl.classList.remove('hidden');
                        return;
                    }
                    input.value = '';
                    refresh();
                })
                .catch(function () {
                    errorEl.textContent = 'تعذر رفع الملف';
                    errorEl.classList.remove('hidden');
                })
                .finally(function () {
                    button.disabled = false;
                    button.textContent = 'رفع الملف';
                });
        });

        render(${js(files)});
        setInterval(refresh, 15000);
    })();`;
  const other = isConsultant ? "العميل" : "المستشار";

  return (
    <>
      <section className="bg-gray-50 py-8" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-brand-dark">جلسة مع {otherUserName}</h1>
              <p className="text-brand-textMuted mt-1">
                {arabicLongDate(booking.booking_date)} · {twelveHourOf(booking.start_time)} - {twelveHourOf(booking.end_time)} · حجز {booking.booking_number}
              </p>
            </div>
            {state === "live" && isConsultant ? (
              <form method="POST" action={route("video-call.end", { booking: booking.id })} {...{ "x-data": "", "x-on:submit": confirmEnd }}>
                <button type="submit" className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition">
                  إنهاء الجلسة
                </button>
              </form>
            ) : null}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              {state === "live" ? (
                <>
                  <div id="daily-frame" className="w-full bg-black rounded-2xl overflow-hidden" style={{ height: "70vh", minHeight: 420 }}></div>
                  <div id="left-meeting" className="hidden mt-4 bg-white rounded-2xl p-6 text-center border border-brand-border">
                    <p className="text-brand-dark font-bold mb-3">غادرت الجلسة</p>
                    <button type="button" id="rejoin" className="bg-brand-gold text-brand-dark px-5 py-2.5 rounded-xl font-bold">العودة للجلسة</button>
                  </div>
                </>
              ) : state === "waiting" ? (
                <div className="bg-white rounded-2xl p-10 text-center border border-brand-border">
                  <div className="text-5xl mb-4">⏳</div>
                  <h2 className="text-xl font-bold text-brand-dark mb-2">الجلسة لم تبدأ بعد</h2>
                  <p className="text-brand-textMuted mb-6">
                    تُفتح الغرفة قبل الموعد بـ {joinOpensMinutesBefore} دقائق، الساعة {new PhpDate(booking.join_opens_at).format("h:i A")}.
                  </p>
                  <p className="text-3xl font-bold text-brand-gold" id="countdown" dir="ltr"></p>
                  <p className="text-sm text-brand-textMuted mt-6">يمكنك مشاركة الملفات مع {other} الآن من القائمة الجانبية.</p>
                </div>
              ) : state === "ended" ? (
                <div className="bg-white rounded-2xl p-10 text-center border border-brand-border">
                  <div className="text-5xl mb-4">✅</div>
                  <h2 className="text-xl font-bold text-brand-dark mb-2">انتهت الجلسة</h2>
                  <p className="text-brand-textMuted">الملفات المشتركة ما زالت متاحة للتحميل من القائمة الجانبية.</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-10 text-center border border-red-200">
                  <div className="text-5xl mb-4">⚠️</div>
                  <h2 className="text-xl font-bold text-brand-dark mb-2">تعذر فتح غرفة الجلسة حاليًا</h2>
                  <p className="text-brand-textMuted mb-6">حدّث الصفحة بعد لحظات. إن استمرت المشكلة تواصل معنا.</p>
                  <button type="button" id="reload-room" className="bg-brand-gold text-brand-dark px-5 py-2.5 rounded-xl font-bold">تحديث</button>
                </div>
              )}
            </div>

            <aside className="bg-white rounded-2xl border border-brand-border p-5 h-fit">
              <h3 className="font-bold text-brand-dark mb-4">📎 ملفات الجلسة</h3>
              <ul id="file-list" className="space-y-3 mb-5 text-sm"></ul>
              <p id="no-files" className="text-sm text-brand-textMuted mb-5">لا توجد ملفات بعد.</p>
              <form id="upload-form" className="space-y-3">
                <input type="file" name="file" id="file-input" required accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png" className="block w-full text-sm text-brand-textMuted file:ml-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-brand-gold/20 file:text-brand-dark" />
                <button type="submit" id="upload-button" className="w-full bg-brand-gold text-brand-dark py-2.5 rounded-xl font-bold hover:bg-brand-goldDeep transition">
                  رفع الملف
                </button>
                <p className="text-xs text-brand-textMuted">PDF أو Word أو Excel أو PowerPoint أو صور، حتى 10 ميجابايت. لا يراها إلا طرفا الجلسة.</p>
                <p id="upload-error" className="hidden text-xs text-red-600"></p>
              </form>
            </aside>
          </div>
        </div>
      </section>

      {state === "live" ? (
        <>
          <script src="https://unpkg.com/@daily-co/daily-js"></script>
          <script dangerouslySetInnerHTML={{ __html: dailyScript }} />
        </>
      ) : null}
      {state === "waiting" ? <script dangerouslySetInnerHTML={{ __html: countdownScript }} /> : null}
      {state === "live" || state === "unavailable" ? (
        <script dangerouslySetInnerHTML={{ __html: `document.getElementById('rejoin')?.addEventListener('click',function(){location.reload()});document.getElementById('reload-room')?.addEventListener('click',function(){location.reload()});` }} />
      ) : null}
      <script dangerouslySetInnerHTML={{ __html: filesScript }} />
    </>
  );
}
