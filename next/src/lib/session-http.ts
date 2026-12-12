import { currentUser } from "@/lib/auth/session-cookie";
import { route } from "@/lib/routes";
import { nowOf, UserFacingError, type Ctx } from "@/services/context";
import { downloadSessionFile, endSession, listSessionFiles, uploadSessionFile } from "@/services/sessions";

const json = (body: unknown, status = 200) => Response.json(body, { status });
const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to } });

/** Signed-in user, else 401; UserFacingError becomes its status with the Arabic message. */
async function withUser(ctx: Ctx, request: Request, run: (userId: number) => Promise<Response>): Promise<Response> {
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) return json({ message: "Unauthenticated." }, 401);

  try {
    return await run(user.id);
  } catch (error) {
    if (error instanceof UserFacingError) {
      return json(error.status === 422 ? { message: error.message, errors: { file: [error.message] } } : { message: error.message }, error.status);
    }
    throw error;
  }
}

const idOf = (value: string): number => (/^\d+$/.test(value) ? Number(value) : 0);

/** GET /video-call/{videoCall}/files */
export const filesHandler = (ctx: Ctx, request: Request, videoCallId: string) =>
  withUser(ctx, request, async (userId) => json({ files: await listSessionFiles(ctx, idOf(videoCallId), userId) }));

/** POST /video-call/{videoCall}/upload (multipart, field "file") */
export const uploadHandler = (ctx: Ctx, request: Request, videoCallId: string) =>
  withUser(ctx, request, async (userId) => {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw new UserFacingError("The file field is required.", 422);

    const saved = await uploadSessionFile(ctx, { videoCallId: idOf(videoCallId), userId, name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) });
    return json({ success: true, file: saved });
  });

/** GET /video-call/files/{message}: attachment, participants only. */
export const downloadHandler = (ctx: Ctx, request: Request, messageId: string) =>
  withUser(ctx, request, async (userId) => {
    const file = await downloadSessionFile(ctx, idOf(messageId), userId);
    return new Response(Buffer.from(file.bytes), {
      headers: {
        "content-type": file.contentType,
        "content-disposition": `attachment; filename="download"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "x-content-type-options": "nosniff",
      },
    });
  });

/** POST /video-call/{booking}/end */
export const endHandler = (ctx: Ctx, request: Request, bookingId: string) =>
  withUser(ctx, request, async (userId) => redirect(route((await endSession(ctx, idOf(bookingId), userId)).redirectRoute)));
