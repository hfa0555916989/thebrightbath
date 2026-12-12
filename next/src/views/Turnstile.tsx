import { turnstileEnabled, turnstileFromEnv } from "@/lib/auth/turnstile";
import type { View } from "./context";

/** Cloudflare Turnstile widget (components/turnstile.blade.php): hidden when TURNSTILE_* keys are not set. */
export function TurnstileWidget({ view, config = turnstileFromEnv() }: { view: View; config?: ReturnType<typeof turnstileFromEnv> }) {
  if (!turnstileEnabled(config)) return null;
  const error = view.errors["cf-turnstile-response"]?.[0];
  return (
    <>
      <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      <div className="flex justify-center">
        <div className="cf-turnstile" data-sitekey={config.siteKey} data-language="ar" data-theme="light" />
      </div>
      {error ? <p className="text-red-500 text-sm text-center">{error}</p> : null}
    </>
  );
}
