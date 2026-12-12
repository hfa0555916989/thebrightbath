import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { Privacy } from "@/views/pages/Privacy";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await getView();
  return (
    <>
      <Seo title="سياسة الخصوصية" />
      <Privacy view={view} />
    </>
  );
}
