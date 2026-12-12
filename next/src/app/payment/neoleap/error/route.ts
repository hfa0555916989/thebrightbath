import { neoleapCallback } from "@/lib/payment-http";
import { runtimeContext } from "@/services/runtime";

export const dynamic = "force-dynamic";
export const GET = (request: Request) => neoleapCallback(runtimeContext(), request);
export const POST = GET;
