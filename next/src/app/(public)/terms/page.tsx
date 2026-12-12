import { getView } from "@/views/context";
import { Seo } from "@/views/Seo";
import { Terms } from "@/views/pages/Terms";

export const dynamic = "force-dynamic";

export default async function Page() {
  const view = await getView();
  return (
    <>
      <Seo title="الشروط والأحكام" />
      <Terms view={view} />
    </>
  );
}
