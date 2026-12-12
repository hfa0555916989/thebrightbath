import { activeModelBySlug, incrementDownloads } from "@/db/publicModels";
import type { Ctx } from "./context";

/**
 * GET /analysis-models/{model}/download: the original spreadsheet, from the private store.
 * null (a 404) for an unknown or inactive model, one without a file, or a file that is gone.
 */
export async function downloadModelFile(ctx: Ctx, slug: string): Promise<{ bytes: Uint8Array; contentType: string; name: string } | null> {
  const model = await activeModelBySlug(ctx.db, slug);
  if (!model?.filePath) return null;
  const file = await ctx.store?.get(model.filePath);
  if (!file) return null;
  await incrementDownloads(ctx.db, model.id);
  return { bytes: file.bytes, contentType: file.contentType, name: model.originalFileName ?? "model" };
}
