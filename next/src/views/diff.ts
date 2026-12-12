/** Carbon's `diffForHumans()` with the Arabic locale ("منذ ساعتين"). */
const UNITS = [
  { seconds: 365 * 86400, forms: ["سنة", "سنتين", "سنوات", "سنة"] },
  { seconds: 30 * 86400, forms: ["شهر", "شهرين", "أشهر", "شهر"] },
  { seconds: 7 * 86400, forms: ["أسبوع", "أسبوعين", "أسابيع", "أسبوع"] },
  { seconds: 86400, forms: ["يوم", "يومين", "أيام", "يوم"] },
  { seconds: 3600, forms: ["ساعة", "ساعتين", "ساعات", "ساعة"] },
  { seconds: 60, forms: ["دقيقة", "دقيقتين", "دقائق", "دقيقة"] },
  { seconds: 1, forms: ["ثانية", "ثانيتين", "ثوان", "ثانية"] },
] as const;

export function diffForHumans(from: Date, now: Date = new Date()): string {
  const seconds = Math.abs(Math.floor((now.getTime() - from.getTime()) / 1000));
  if (seconds === 0) return "منذ لحظات";
  const unit = UNITS.find((u) => seconds >= u.seconds)!;
  const count = Math.floor(seconds / unit.seconds);
  const phrase = count === 1 ? unit.forms[0] : count === 2 ? unit.forms[1] : count <= 10 ? `${count} ${unit.forms[2]}` : `${count} ${unit.forms[3]}`;
  return `${from > now ? "بعد" : "منذ"} ${phrase}`;
}
