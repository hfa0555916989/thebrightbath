import { Contact } from "@/views/Contact";
import { getView } from "@/views/context";
import { PageViewEvent } from "@/views/pageEvent";
import { Seo } from "@/views/Seo";

export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { email } = await searchParams;
  const view = await getView();
  return (
    <>
      <Seo
        title="تواصل معنا - الطريق المشرق للتدريب والتطوير"
        description="تواصل مع الطريق المشرق للتدريب والتطوير للاستفسار عن خدماتنا واختباراتنا المهنية"
        keywords="تواصل معنا، الطريق المشرق، استفسارات، حجز جلسة"
      />
      <PageViewEvent pageTitle="صفحة التواصل" customName="صفحة تواصل معنا" />
      <Contact view={view} email={typeof email === "string" ? email : ""} />
    </>
  );
}
