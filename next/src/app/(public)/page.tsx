import { getDb } from "@/db";
import { activeContent, featuredAnalysisModels } from "@/db/publicContent";
import { Home } from "@/views/Home";
import { homeSchemas } from "@/views/home-schemas";
import { getView } from "@/views/context";
import { PageViewEvent } from "@/views/pageEvent";
import { JsonLd } from "@/views/Schema";
import { Seo } from "@/views/Seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();
  const [view, stats, features, analysisModels, testimonials] = await Promise.all([
    getView(),
    activeContent(db, "stat", "home"),
    activeContent(db, "feature", "home"),
    featuredAnalysisModels(db, 4),
    activeContent(db, "testimonial", "home"),
  ]);

  return (
    <>
      <Seo />
      {homeSchemas.map((schema, i) => (
        <JsonLd key={i} data={schema} />
      ))}
      <PageViewEvent pageTitle="الصفحة الرئيسية" customName="الصفحة الرئيسية - الطريق المشرق" />
      <Home view={view} stats={stats} features={features} analysisModels={analysisModels} testimonials={testimonials} />
    </>
  );
}
