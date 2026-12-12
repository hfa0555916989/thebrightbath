import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guard";
import { assessmentOf } from "@/lib/assessments/score";
import { RESULT_COOKIE, verifyResultToken } from "@/lib/assessments/token";
import { encryptionKeyFromEnv } from "@/lib/crypto/secret";
import { routePath } from "@/lib/routes";
import { attemptResult } from "@/services/assessments";
import { runtimeContext } from "@/services/runtime";
import { Seo } from "@/views/Seo";
import { AssessmentResult } from "@/views/public/AssessmentResult";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = await requireUser();
  if (!assessmentOf(slug)) notFound();
  // no (or someone else's, or another test's) result: back to the test, as the old controller did
  const attemptId = verifyResultToken(encryptionKeyFromEnv(), (await cookies()).get(RESULT_COOKIE)?.value);
  const result = attemptId === null ? null : await attemptResult(runtimeContext(), slug, attemptId);
  if (!result) redirect(routePath("assessments.show", { slug }));
  return (
    <>
      <Seo title="نتيجة الاختبار" noindex />
      <AssessmentResult view={view} result={result} />
    </>
  );
}
