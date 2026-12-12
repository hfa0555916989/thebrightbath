import "server-only";
import { redirect } from "next/navigation";
import { getView, type View } from "@/views/context";
import { googleEnabled, googleFromEnv } from "./google";
import { appleEnabled, appleFromEnv } from "./apple";

/** The `guest` middleware: signed-in visitors are sent to the home page (Laravel's default). */
export async function guestView(): Promise<View> {
  const view = await getView();
  if (view.user) redirect("/");
  return view;
}

export const socialProviders = () => ({ google: googleEnabled(googleFromEnv()), apple: appleEnabled(appleFromEnv()) });
