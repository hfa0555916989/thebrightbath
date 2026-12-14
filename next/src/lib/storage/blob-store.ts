import { del, get, put } from "@vercel/blob";
import type { PrivateStore } from "./private-store";
import type { PublicStore } from "./public-store";

/**
 * Vercel Blob store created with *private* access. The project already holds the public
 * store's BLOB_READ_WRITE_TOKEN, so this store is connected with the prefix BLOB_PRIVATE and
 * authenticates through Vercel OIDC: BLOB_PRIVATE_STORE_ID names the store.
 */
const privateAuth = () => ({ storeId: process.env.BLOB_PRIVATE_STORE_ID });

export const blobPrivateStore: PrivateStore = {
  async put(path, bytes, contentType) {
    await put(path, Buffer.from(bytes), { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType, ...privateAuth() });
  },

  async get(path) {
    const result = await get(path, { access: "private", useCache: false, ...privateAuth() });
    if (!result || result.statusCode !== 200) return null;
    return { bytes: new Uint8Array(await new Response(result.stream).arrayBuffer()), contentType: result.blob.contentType };
  },

  async delete(path) {
    await del(path, { ...privateAuth() });
  },
};

/** Vercel Blob store created with *public* access, keys are the `uploads/<folder>/<file>` paths stored in the database. */
export const blobPublicStore: PublicStore = {
  async put(path, bytes, contentType) {
    await put(path, Buffer.from(bytes), { access: "public", addRandomSuffix: false, allowOverwrite: false, contentType });
  },

  async delete(path) {
    await del(path);
  },
};
