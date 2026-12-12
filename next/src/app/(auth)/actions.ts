"use server";

import { currentVisitor, finish, formValues, rememberedLoginEmail } from "@/lib/auth/actions-support";
import * as auth from "@/services/auth";
import { runtimeContext } from "@/services/runtime";

/**
 * Server Actions behind the sign-in pages. They post to the page's own URL (/auth/access,
 * /register, …), exactly like the old forms did, and work without JavaScript.
 */
export async function loginAction(data: FormData): Promise<void> {
  await finish(await auth.login(runtimeContext(), formValues(data), await currentVisitor()));
}

export async function registerAction(data: FormData): Promise<void> {
  await finish(await auth.register(runtimeContext(), formValues(data), await currentVisitor()));
}

export async function sendLoginCodeAction(data: FormData): Promise<void> {
  await finish(await auth.sendLoginCode(runtimeContext(), formValues(data), await currentVisitor()));
}

export async function verifyLoginCodeAction(data: FormData): Promise<void> {
  await finish(await auth.verifyLoginCode(runtimeContext(), await rememberedLoginEmail(), formValues(data), await currentVisitor()));
}

export async function sendResetLinkAction(data: FormData): Promise<void> {
  await finish(await auth.sendResetLink(runtimeContext(), formValues(data), await currentVisitor()));
}
