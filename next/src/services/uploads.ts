import { randomInt } from "node:crypto";
import { UserFacingError, type Ctx } from "./context";

export interface UploadedFile {
  name: string;
  type: string;
  bytes: Uint8Array;
}

/** store_upload(): never accept anything a web server could execute or render as script (svg). */
export const UPLOAD_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp", "ico", "pdf"] as const;
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"];
export const MAX_IMAGE_BYTES = 2048 * 1024;

const ALPHANUMERIC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomName = (length: number): string => Array.from({ length }, () => ALPHANUMERIC[randomInt(ALPHANUMERIC.length)]).join("");

export const extensionOf = (name: string): string => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

/** The Laravel `image` + `max:2048` rules; returns the error to show or null. */
export function imageError(file: UploadedFile): string | null {
  if (!file.type.startsWith("image/") || !IMAGE_EXTENSIONS.includes(extensionOf(file.name))) return "يجب أن يكون الملف صورة";
  if (file.bytes.byteLength > MAX_IMAGE_BYTES) return "حجم الصورة يجب ألا يتجاوز 2 ميجابايت";
  return null;
}

/** Saves a file to the public store and returns the path kept in the database: `uploads/<folder>/<file>`. */
export async function storeUpload(ctx: Ctx, file: UploadedFile, folder: string): Promise<string> {
  const extension = extensionOf(file.name);
  if (!(UPLOAD_EXTENSIONS as readonly string[]).includes(extension)) throw new UserFacingError("نوع الملف غير مسموح", 422);
  if (!ctx.uploads) throw new Error("public upload store is not configured");
  const path = `uploads/${folder}/${randomName(40)}.${extension}`;
  await ctx.uploads.put(path, file.bytes, file.type || "application/octet-stream");
  return path;
}

/** delete_upload(): external URLs and empty paths are ignored. */
export async function deleteUpload(ctx: Ctx, path: string | null | undefined): Promise<void> {
  if (!path || path.startsWith("http")) return;
  await ctx.uploads?.delete(path);
}

/** The file of a form field, or null when none was chosen. */
export async function fileOf(data: FormData, key: string): Promise<UploadedFile | null> {
  const value = data.get(key);
  if (!(value instanceof File) || value.size === 0) return null;
  return { name: value.name, type: value.type, bytes: new Uint8Array(await value.arrayBuffer()) };
}
