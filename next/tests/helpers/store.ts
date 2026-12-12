import type { PrivateStore } from "@/lib/storage/private-store";

export class MemoryStore implements PrivateStore {
  files = new Map<string, { bytes: Uint8Array; contentType: string }>();
  async put(path: string, bytes: Uint8Array, contentType: string) {
    this.files.set(path, { bytes, contentType });
  }
  async get(path: string) {
    return this.files.get(path) ?? null;
  }
  async delete(path: string) {
    this.files.delete(path);
  }
}
