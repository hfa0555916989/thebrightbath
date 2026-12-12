/** ClientController::getInterpretation — the explanations shown under a saved assessment result. */

export interface Dimension { name: string; description: string; careers: string[] }
export interface Intelligence { name: string; description: string; careers: string[] }

export type Interpretation =
  | { type: "holland"; main_type: Dimension | null; dimension_descriptions: Record<string, Dimension>; summary: string | null }
  | { type: "mbti"; type_info: { name?: string; description: string }; summary: string }
  | { type: "mi"; top_intelligences: Intelligence[]; all_intelligences: Record<string, Intelligence>; summary: string | null };

export const HOLLAND: Record<string, Dimension> = {
  R: {
    name: "الواقعي (Realistic)",
    description: "تميل إلى العمل مع الأشياء والآلات، وتفضل الأنشطة البدنية والعملية.",
    careers: ["مهندس", "فني", "ميكانيكي", "طيار", "مزارع", "كهربائي", "نجار"],
  },
  I: {
    name: "الباحث (Investigative)",
    description: "تحب التفكير والتحليل والبحث، وتستمتع بحل المشكلات العلمية.",
    careers: ["عالم", "باحث", "طبيب", "محلل بيانات", "مهندس برمجيات", "صيدلي"],
  },
  A: {
    name: "الفني (Artistic)",
    description: "تميل إلى الإبداع والتعبير عن النفس، وتقدر الجمال والفن.",
    careers: ["مصمم", "فنان", "كاتب", "مخرج", "موسيقي", "مصور", "معماري"],
  },
  S: {
    name: "الاجتماعي (Social)",
    description: "تحب العمل مع الناس ومساعدتهم، ولديك مهارات تواصل قوية.",
    careers: ["معلم", "مرشد", "أخصائي اجتماعي", "ممرض", "موارد بشرية", "مدرب"],
  },
  E: {
    name: "المقدام (Enterprising)",
    description: "تحب القيادة والتأثير، ولديك طموح للنجاح والإنجاز.",
    careers: ["مدير", "رائد أعمال", "مسوق", "محامي", "سياسي", "مندوب مبيعات"],
  },
  C: {
    name: "التقليدي (Conventional)",
    description: "تفضل النظام والتنظيم، وتجيد العمل مع البيانات والتفاصيل.",
    careers: ["محاسب", "إداري", "سكرتير", "مدقق", "أمين مكتبة", "موظف بنك"],
  },
};

const MBTI: Record<string, { name: string; description: string }> = {
  INTJ: { name: "المهندس المعماري", description: "مفكر استراتيجي، مبدع، ومستقل. يحب التخطيط طويل المدى." },
  INTP: { name: "المنطقي", description: "محب للمعرفة، تحليلي، ومبتكر. يستمتع بحل المشكلات المعقدة." },
  ENTJ: { name: "القائد", description: "قائد طبيعي، حازم، وطموح. يجيد اتخاذ القرارات." },
  ENTP: { name: "المناظر", description: "مبدع، ذكي، ويحب التحدي. يستمتع بالنقاشات الفكرية." },
  INFJ: { name: "المدافع", description: "مثالي، متعاطف، ومبدع. يسعى لمساعدة الآخرين." },
  INFP: { name: "الوسيط", description: "مثالي، حساس، ومبدع. يقدر القيم والمعتقدات." },
  ENFJ: { name: "البطل", description: "قائد ملهم، متعاطف، وكاريزمي. يحب مساعدة الآخرين على النمو." },
  ENFP: { name: "المناصر", description: "متحمس، مبدع، واجتماعي. يحب الاحتمالات الجديدة." },
  ISTJ: { name: "اللوجستي", description: "عملي، موثوق، ومنظم. يقدر التقاليد والمسؤولية." },
  ISFJ: { name: "المدافع", description: "متعاطف، موثوق، ومتفان. يهتم برفاهية الآخرين." },
  ESTJ: { name: "المدير التنفيذي", description: "منظم، عملي، وحازم. يجيد إدارة المشاريع." },
  ESFJ: { name: "القنصل", description: "اجتماعي، متعاون، ومهتم. يحب رعاية الآخرين." },
  ISTP: { name: "الحرفي", description: "عملي، مرن، ومحلل. يجيد حل المشكلات التقنية." },
  ISFP: { name: "المغامر", description: "فني، حساس، ومرن. يقدر الجمال والتناغم." },
  ESTP: { name: "رائد الأعمال", description: "نشيط، عملي، ومغامر. يحب الإثارة والتحديات." },
  ESFP: { name: "المؤدي", description: "عفوي، نشيط، وممتع. يحب الترفيه ومشاركة الآخرين." },
};

export const INTELLIGENCES: Record<string, Intelligence> = {
  linguistic: { name: "الذكاء اللغوي", description: "قدرة متميزة على استخدام الكلمات والتعبير اللغوي.", careers: ["كاتب", "محامي", "صحفي", "معلم لغات"] },
  logical: { name: "الذكاء المنطقي-الرياضي", description: "قدرة على التفكير المنطقي وحل المسائل الرياضية.", careers: ["مهندس", "عالم", "محاسب", "مبرمج"] },
  spatial: { name: "الذكاء المكاني", description: "قدرة على التفكير بالصور والتصور المكاني.", careers: ["مهندس معماري", "فنان", "طيار", "مصمم"] },
  musical: { name: "الذكاء الموسيقي", description: "حساسية للإيقاعات والألحان والأصوات.", careers: ["موسيقي", "مغني", "منتج موسيقي", "معلم موسيقى"] },
  kinesthetic: { name: "الذكاء الجسدي-الحركي", description: "قدرة على استخدام الجسم بمهارة.", careers: ["رياضي", "راقص", "جراح", "حرفي"] },
  interpersonal: { name: "الذكاء الاجتماعي", description: "قدرة على فهم الآخرين والتواصل معهم.", careers: ["مرشد", "مدير", "معالج نفسي", "مسوق"] },
  intrapersonal: { name: "الذكاء الذاتي", description: "قدرة على فهم الذات والمشاعر الداخلية.", careers: ["كاتب", "فيلسوف", "مستشار", "رائد أعمال"] },
  naturalistic: { name: "الذكاء الطبيعي", description: "قدرة على فهم الطبيعة والكائنات الحية.", careers: ["عالم أحياء", "مزارع", "طبيب بيطري", "عالم بيئة"] },
};

export function interpretationFor(slug: string | null, typeCode: string | null): Interpretation | null {
  if (slug === "holland") {
    const top = typeCode ? typeCode.slice(0, 1) : null;
    const main = top ? HOLLAND[top] ?? null : null;
    return {
      type: "holland",
      main_type: main,
      dimension_descriptions: HOLLAND,
      summary: main ? `كود هولاند الخاص بك هو: ${typeCode}. النمط السائد لديك هو ${main.name}.` : null,
    };
  }
  if (slug === "mbti") {
    const info = typeCode ? MBTI[typeCode] : undefined;
    const type_info = info ?? { name: typeCode ?? "", description: "نمط شخصيتك فريد." };
    return { type: "mbti", type_info, summary: `نمط شخصيتك هو: ${typeCode} - ${type_info.name}` };
  }
  if (slug === "mi") {
    const top = (typeCode ? typeCode.split("-") : []).map((k) => INTELLIGENCES[k]).filter((x): x is Intelligence => x !== undefined);
    return {
      type: "mi",
      top_intelligences: top,
      all_intelligences: INTELLIGENCES,
      summary: top.length > 0 ? "ذكاءاتك الأقوى هي: " + top.map((t) => t.name).join("، ") : null,
    };
  }
  return null;
}
