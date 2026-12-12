/** Files anyone may fetch by URL (Laravel's "uploads" disk): consultant photos, site images, chapter covers. */
export interface PublicStore {
  put(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
  delete(path: string): Promise<void>;
}
