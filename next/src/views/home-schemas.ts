// JSON-LD of the home page (resources/views/home.blade.php @push(schema)).
export const homeSchemas: unknown[] = [
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "ما هي اختبارات الميول المهنية؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "اختبارات الميول المهنية هي أدوات علمية تساعدك على اكتشاف ميولك وقدراتك الطبيعية، وتوجيهك نحو المجالات المهنية الأنسب لشخصيتك. نقدم اختبارات هولاند، MBTI، والذكاءات المتعددة."
        }
      },
      {
        "@type": "Question",
        "name": "كيف يمكنني حجز استشارة مهنية؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "يمكنك حجز استشارة مهنية بسهولة من خلال صفحة الاستشارات الفورية، اختر المستشار المناسب، حدد الموعد والوقت، ثم أكمل عملية الحجز والدفع."
        }
      },
      {
        "@type": "Question",
        "name": "هل الاختبارات مجانية؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "نعم، نقدم بعض الاختبارات مجاناً للمستخدمين المسجلين. كما نوفر اختبارات متقدمة مع تقارير تفصيلية لمساعدتك في اتخاذ قرارات مهنية أفضل."
        }
      },
      {
        "@type": "Question",
        "name": "من هم المستشارون في الموقع؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "مستشارونا هم خبراء معتمدون في الإرشاد المهني والتطوير الذاتي، لديهم خبرة واسعة في مساعدة الأفراد على اكتشاف مساراتهم المهنية."
        }
      }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Career Counseling",
    "name": "خدمات الإرشاد المهني",
    "description": "خدمات متكاملة للإرشاد المهني تشمل اختبارات الميول واستشارات فردية مع خبراء متخصصين",
    "provider": {
      "@type": "Organization",
      "name": "الطريق المشرق للتدريب والتطوير",
      "url": "https://thebrightbath.com"
    },
    "areaServed": {
      "@type": "Country",
      "name": "المملكة العربية السعودية"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "خدماتنا",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "اختبارات الميول المهنية",
            "description": "اختبارات علمية لاكتشاف ميولك وقدراتك"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "استشارات مهنية فورية",
            "description": "جلسات استشارية مباشرة مع خبراء الإرشاد المهني"
          }
        }
      ]
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "الطريق المشرق للتدريب والتطوير",
    "alternateName": "Bright Path",
    "url": "https://thebrightbath.com",
    "logo": "https://thebrightbath.com/images/bright-path-logo.png",
    "description": "رواد في التدريب والتطوير المهني والإرشاد الوظيفي",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "SA"
    }
  }
];
