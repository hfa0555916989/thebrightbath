/** Files only the app may read (Laravel's "private" disk): session files, analysis models. */
export interface PrivateStore {
  put(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
  /** null when there is no such file */
  get(path: string): Promise<{ bytes: Uint8Array; contentType: string } | null>;
  /** removing a file that is not there is not an error */
  delete(path: string): Promise<void>;
}
