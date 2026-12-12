import { notificationEmailHandler } from "@/lib/consultant-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export const POST = (request: Request) => notificationEmailHandler(runtimeContext(), request);
export const PUT = POST;
