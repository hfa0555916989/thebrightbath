/** JSON-LD blocks (components/schema.blade.php). */
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "الطريق المشرق للتدريب والتطوير",
  alternateName: "Bright Path Training",
  url: "https://thebrightbath.com",
  logo: "https://thebrightbath.com/images/bright-path-logo.png",
  description: "منصة متخصصة في الإرشاد المهني واختبارات الميول والاستشارات المهنية",
  foundingDate: "2024",
  address: { "@type": "PostalAddress", addressCountry: "SA", addressRegion: "المملكة العربية السعودية" },
  contactPoint: { "@type": "ContactPoint", telephone: "+966543494316", contactType: "customer service", email: "cs@thebrightbath.com", availableLanguage: ["Arabic", "English"] },
  sameAs: ["https://wa.me/966543494316"],
  areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
  serviceType: ["Career Counseling", "Aptitude Testing", "Professional Development", "Career Consultation"],
};

const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "الطريق المشرق للتدريب والتطوير",
  url: "https://thebrightbath.com",
  description: "منصة متخصصة في الإرشاد المهني واختبارات الميول والاستشارات المهنية",
  inLanguage: "ar",
  potentialAction: { "@type": "SearchAction", target: "https://thebrightbath.com/search?q={search_term_string}", "query-input": "required name=search_term_string" },
};

const LOCAL_BUSINESS = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "الطريق المشرق للتدريب والتطوير",
  image: "https://thebrightbath.com/images/bright-path-logo.png",
  url: "https://thebrightbath.com",
  telephone: "+966543494316",
  email: "cs@thebrightbath.com",
  address: { "@type": "PostalAddress", addressCountry: "SA" },
  priceRange: "$$",
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "00:00",
    closes: "23:59",
  },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "150" },
};

/** `<` is escaped so content can never close the script tag. */
export const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export const SiteSchema = () => (
  <>
    <JsonLd data={ORGANIZATION} />
    <JsonLd data={WEBSITE} />
    <JsonLd data={LOCAL_BUSINESS} />
  </>
);

export const breadcrumbSchema = (crumbs: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
});
