/**
 * Illuminate\Support\Str::slug for titles in Arabic or English: transliterate to ASCII
 * (the same letter values Laravel's ASCII table gives Arabic), lowercase, runs of anything
 * else become one dash. Arabic marks (harakat, tatweel) are dropped.
 */
const ARABIC: Record<string, string> = {
  ا: "a", أ: "a", إ: "i", آ: "a", ٱ: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh",
  ص: "s", ض: "d", ط: "t", ظ: "z", ع: "", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "h", و: "w", ؤ: "o", ي: "y", ى: "a",
  ئ: "e", ء: "", ک: "k", پ: "p", چ: "ch", ژ: "zh", گ: "g", ی: "y",
};
const DIGITS: Record<string, string> = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };

export function slugify(title: string): string {
  const ascii = [...title.normalize("NFKD")]
    .map((ch) => ARABIC[ch] ?? DIGITS[ch] ?? ch)
    .join("")
    .replace(/[ً-ٰٟـ]/g, "");
  return ascii
    .toLowerCase()
    .replace(/@/g, "-at-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
