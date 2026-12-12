import type { Attachment } from "./render";

export interface MailConfig {
  apiKey?: string | null;
  fromAddress: string;
  fromName: string;
}

export const mailConfigFromEnv = (): MailConfig => ({
  apiKey: process.env.RESEND_KEY,
  fromAddress: process.env.MAIL_FROM_ADDRESS || "noreply@thebrightbath.com",
  fromName: process.env.MAIL_FROM_NAME || "الطريق المشرق",
});

/** Resend REST API. The idempotency key makes a retry after a lost answer safe. */
export async function sendViaResend(
  config: MailConfig,
  email: { id: number; to: string; subject: string; html: string; attachments: Attachment[] },
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  if (!config.apiKey) throw new Error("RESEND_KEY is not set");

  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `outbox-${email.id}` },
    body: JSON.stringify({
      from: `${config.fromName} <${config.fromAddress}>`,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      attachments: email.attachments.map((a) => ({ filename: a.filename, content: a.content, content_type: a.contentType })),
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) throw new Error(`Resend ${response.status}: ${(await response.text().catch(() => "")).slice(0, 300)}`);
}
