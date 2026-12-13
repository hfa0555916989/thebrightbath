import { del, get, put } from "@vercel/blob";
import type { PrivateStore } from "./private-store";
import type { PublicStore } from "./public-store";

/**
 * Vercel Blob store created with *private* access. A project can hold only one BLOB_READ_WRITE_TOKEN
 * (the public store's), so this store is connected with the prefix BLOB_PRIVATE and its token is
 * read from BLOB_PRIVATE_READ_WRITE_TOKEN.
 */
const privateToken = () => process.env.BLOB_PRIVATE_READ_WRITE_TOKEN;

export const blobPrivateStore: PrivateStore = {
  async put(path, bytes, contentType) {
    await put(path, Buffer.from(bytes), { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType, token: privateToken() });
  },

  async get(path) {
    const result = await get(path, { access: "private", useCache: false, token: privateToken() });
    if (!result || result.statusCode !== 200) return null;
    return { bytes: new Uint8Array(await new Response(result.stream).arrayBuffer()), contentType: result.blob.contentType };
  },

  async delete(path) {
    await del(path, { token: privateToken() });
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
