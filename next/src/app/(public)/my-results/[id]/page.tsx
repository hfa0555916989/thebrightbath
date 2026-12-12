import { getDb } from "@/db";
import { attemptById } from "@/db/client";
import { idParam, ownedOrNotFound, requireUser } from "@/lib/auth/guard";
import { interpretationFor } from "@/lib/client/interpretation";
import { Seo } from "@/views/Seo";
import { ClientResultDetail } from "@/views/client/ResultDetail";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = idParam((await params).id);
  const view = await requireUser();
  const attempt = ownedOrNotFound(await attemptById(getDb(), id), view.user.id);
  return (
    <>
      <Seo title="تفاصيل نتيجة الاختبار" noindex />
      <ClientResultDetail view={view} attempt={attempt} interpretation={interpretationFor(attempt.assessment_slug, attempt.type_code)} />
    </>
  );
}
