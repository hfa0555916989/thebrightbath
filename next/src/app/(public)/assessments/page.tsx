import { getDb } from "@/db";
import { assessmentImages } from "@/db/publicAssessments";
import { ASSESSMENTS } from "@/lib/assessments/data";
import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { AssessmentsIndex } from "@/views/public/AssessmentsIndex";
export const dynamic = "force-dynamic";

export default async function Page() {
  const [view, images] = await Promise.all([getView(), assessmentImages(getDb(), Object.keys(ASSESSMENTS))]);
  return (
    <>
      <Seo />
      <AssessmentsIndex view={view} dbImages={images} />
    </>
  );
}
