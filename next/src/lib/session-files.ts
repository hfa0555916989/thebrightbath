import { randomBytes } from "node:crypto";

/** Files people may share in a session (VideoCallController::FILE_TYPES), 10 MB max. */
export const MAX_FILE_BYTES = 10240 * 1024;

export const FILE_MIME_ERROR = "نوع الملف غير مسموح. المسموح: PDF وWord وExcel وPowerPoint والصور والنصوص.";
export const FILE_SIZE_ERROR = "حجم الملف يتجاوز 10 ميجابايت.";

const starts = (bytes: Uint8Array, ...signature: number[]) => signature.every((b, i) => bytes[i] === b);

const OLE = [0xd0, 0xcf, 0x11, 0xe0]; // legacy Word/Excel/PowerPoint
const ZIP = [0x50, 0x4b]; // docx/xlsx/pptx

const TYPES: Record<string, { mime: string; matches: (bytes: Uint8Array) => boolean }> = {
  pdf: { mime: "application/pdf", matches: (b) => starts(b, 0x25, 0x50, 0x44, 0x46) },
  doc: { mime: "application/msword", matches: (b) => starts(b, ...OLE) },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", matches: (b) => starts(b, ...ZIP) },
  xls: { mime: "application/vnd.ms-excel", matches: (b) => starts(b, ...OLE) },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", matches: (b) => starts(b, ...ZIP) },
  ppt: { mime: "application/vnd.ms-powerpoint", matches: (b) => starts(b, ...OLE) },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", matches: (b) => starts(b, ...ZIP) },
  txt: { mime: "text/plain", matches: (b) => !b.subarray(0, 8000).includes(0) },
  jpg: { mime: "image/jpeg", matches: (b) => starts(b, 0xff, 0xd8, 0xff) },
  jpeg: { mime: "image/jpeg", matches: (b) => starts(b, 0xff, 0xd8, 0xff) },
  png: { mime: "image/png", matches: (b) => starts(b, 0x89, 0x50, 0x4e, 0x47) },
};

export const extensionOf = (name: string): string => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

/**
 * Laravel's `mimes:` rule judges the file's *content*, not its name; a renamed shell
 * script must not pass. Returns an Arabic error, or null and the stored mime type.
 */
export function checkSessionFile(name: string, bytes: Uint8Array): { error: string } | { mime: string; extension: string } {
  if (bytes.length > MAX_FILE_BYTES) return { error: FILE_SIZE_ERROR };

  const extension = extensionOf(name);
  const type = TYPES[extension];
  if (!type || bytes.length === 0 || !type.matches(bytes)) return { error: FILE_MIME_ERROR };

  return { mime: type.mime, extension };
}

/** `session-files/<callId>/<40 random chars>.<ext>` */
export const sessionFilePath = (videoCallId: number, extension: string): string =>
  `session-files/${videoCallId}/${randomBytes(30).toString("base64url").replace(/[^a-zA-Z0-9]/g, "a").slice(0, 40)}.${extension}`;

/** VideoCallMessage::file_size_formatted */
export function formatFileSize(size: number | null | undefined): string {
  if (!size) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1048576) return `${Math.round((size / 1024) * 10) / 10} KB`;
  return `${Math.round((size / 1048576) * 10) / 10} MB`;
}
