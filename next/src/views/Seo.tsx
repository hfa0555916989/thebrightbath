import { headers } from "next/headers";
import { getView } from "./context";
import { PATH_HEADER } from "./flash";

const DEFAULT_TITLE = "الطريق المشرق للتدريب والتطوير - Bright Path";
const DEFAULT_DESCRIPTION = "الطريق المشرق للتدريب والتطوير - اختبارات الميول المهنية والإرشاد الوظيفي في المملكة العربية السعودية";
const DEFAULT_KEYWORDS = "اختبار الميول المهنية، هولاند، MBTI، الذكاءات المتعددة، الإرشاد المهني، التدريب، التطوير، الطريق المشرق";

export const appUrl = (): string => (process.env.APP_URL ?? "https://thebrightbath.com").replace(/\/+$/, "");
const absolute = (url: string): string => (url.startsWith("http") ? url : appUrl() + url);

export interface SeoProps {
  title?: string | null;
  description?: string | null;
  keywords?: string | null;
  image?: string | null;
  canonical?: string | null;
  type?: string | null;
  /** Pages behind a login are never indexed. */
  noindex?: boolean;
}

/** Meta tags of a page (components/seo.blade.php). React hoists them into <head>. */
export async function Seo({ title, description, keywords, image, canonical, type, noindex }: SeoProps) {
  const view = await getView();
  const path = (await headers()).get(PATH_HEADER) ?? "/";

  const pageTitle = title ? (title.includes("الطريق المشرق") ? title : `${title} | الطريق المشرق`) : DEFAULT_TITLE;
  const pageDescription = description ?? DEFAULT_DESCRIPTION;
  const pageKeywords = keywords ?? DEFAULT_KEYWORDS;
  const pageImage = absolute(image ?? view.site_image("site_og_image", "images/og-image.jpg"));
  const pageCanonical = canonical ?? appUrl() + (path === "/" ? "" : path);
  const pageType = type || "website";
  const favicon = view.site_image("site_favicon", "favicon.png");

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="title" content={pageTitle} />
      <meta name="description" content={pageDescription} />
      <meta name="keywords" content={pageKeywords} />
      <meta name="author" content="الطريق المشرق للتدريب والتطوير" />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />
      <meta name="language" content="Arabic" />
      <link rel="canonical" href={pageCanonical} />
      <meta property="og:type" content={pageType} />
      <meta property="og:url" content={pageCanonical} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:image" content={pageImage} />
      <meta property="og:locale" content="ar_SA" />
      <meta property="og:site_name" content="الطريق المشرق للتدريب والتطوير" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={pageCanonical} />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={pageImage} />
      <link rel="icon" type="image/png" href={favicon} />
      <link rel="apple-touch-icon" href={favicon} />
      <meta name="theme-color" content="#1F3A63" />
      <meta name="msapplication-TileColor" content="#1F3A63" />
    </>
  );
}
