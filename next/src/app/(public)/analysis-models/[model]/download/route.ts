import { downloadModelFile } from "@/services/publicModels";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ model: string }> }) {
  const file = await downloadModelFile(runtimeContext(), decodeURIComponent((await params).model));
  if (!file) return new Response("Not Found", { status: 404 });
  return new Response(Buffer.from(file.bytes), {
    headers: {
      "content-type": file.contentType,
      "content-disposition": `attachment; filename="download"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "x-content-type-options": "nosniff",
    },
  });
}
