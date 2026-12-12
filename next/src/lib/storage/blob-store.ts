import { get, put } from "@vercel/blob";
import type { PrivateStore } from "./private-store";

/** Vercel Blob store created with *private* access; token from BLOB_READ_WRITE_TOKEN. */
export const blobPrivateStore: PrivateStore = {
  async put(path, bytes, contentType) {
    await put(path, Buffer.from(bytes), { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType });
  },

  async get(path) {
    const result = await get(path, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    return { bytes: new Uint8Array(await new Response(result.stream).arrayBuffer()), contentType: result.blob.contentType };
  },
};
