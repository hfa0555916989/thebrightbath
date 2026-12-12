// Scoring of the five assessments: a line-by-line port of AssessmentsController::calculate*Result()
// and get*Interpretation(), including PHP's own quirks (stable arsort, (int) casts, isset, loose ==).
import {
  ASSESSMENTS,
  CAREER_FIT_DIMENSIONS,
  CAREER_FIT_QUESTIONS,
  HOLLAND_DIMENSIONS,
  HOLLAND_QUESTIONS,
  MBTI_QUESTIONS,
  MBTI_TYPES,
  MI_INTELLIGENCES,
  MI_QUESTIONS,
  WORK_VALUES_CARDS,
  WORK_VALUE_CATEGORIES,
} from "./data";
import type { AssessmentConfig, Question, Result } from "./types";

export type Answers = Record<string, unknown>;

export const assessmentOf = (slug: string): AssessmentConfig | null => (Object.hasOwn(ASSESSMENTS, slug) ? (ASSESSMENTS[slug] ?? null) : null);

/** PHP (int) cast of a request value */
export function phpInt(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? Math.trunc(value) : 0;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (Array.isArray(value)) return value.length > 0 ? 1 : 0;
  if (typeof value === "string") {
    const m = value.match(/^[ \t\n\r\v\f]*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/);
    return m ? Math.trunc(Number(m[0])) || 0 : 0;
  }
  return 0;
}

/** PHP `$value == '1'` for request values (strings): numeric strings compare as numbers */
function isOne(value: unknown): boolean {
  if (typeof value === "number") return value === 1;
  if (typeof value !== "string") return false;
  const s = value.replace(/[ \t\n\r\v\f]+$/, "");
  return /^[ \t\n\r\v\f]*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s) ? Number(s) === 1 : false;
}

/** `isset($list[$index])` for an index that came from a request key */
function questionAt<T>(list: T[], key: string): T | undefined {
  return /^(0|[1-9]\d*)$/.test(key) ? list[Number(key)] : undefined;
}

const entriesOf = (answers: unknown): [string, unknown][] => (answers && typeof answers === "object" ? Object.entries(answers as Answers) : []);

/** arsort(): descending by value, ties keep their order (PHP 8 sorts are stable). It reorders the array itself, so the stored scores come out sorted */
const arsort = (scores: Record<string, number>): Record<string, number> => Object.fromEntries(Object.entries(scores).sort((a, b) => b[1] - a[1]));
const topKeys = (sorted: Record<string, number>, n: number): string[] => Object.keys(sorted).slice(0, n);

function tally(questions: Question[], answers: unknown, scores: Record<string, number>): void {
  for (const [key, value] of entriesOf(answers)) {
    const q = questionAt(questions, key);
    if (q) scores[q.dimension] = (scores[q.dimension] ?? 0) + phpInt(value);
  }
}

const RIASEC = () => ({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }) as Record<string, number>;

export function hollandResult(answers: unknown): Result {
  const scores = RIASEC();
  tally(HOLLAND_QUESTIONS, answers, scores);
  const sorted = arsort(scores);
  const typeCode = topKeys(sorted, 3).join("");
  const main = HOLLAND_DIMENSIONS[typeCode.slice(0, 1)]!;
  return {
    scores: sorted,
    type_code: typeCode,
    interpretation: { main_type: main, dimension_descriptions: HOLLAND_DIMENSIONS, summary: `كود هولاند الخاص بك هو: ${typeCode}. النمط السائد لديك هو ${main.name}.` },
  };
}

export function mbtiResult(answers: unknown): Result {
  const scores: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  tally(MBTI_QUESTIONS, answers, scores);
  const typeCode = (scores.E! >= scores.I! ? "E" : "I") + (scores.S! >= scores.N! ? "S" : "N") + (scores.T! >= scores.F! ? "T" : "F") + (scores.J! >= scores.P! ? "J" : "P");
  const typeInfo = MBTI_TYPES[typeCode] ?? { name: typeCode, description: "نمط شخصيتك فريد." };
  return { scores, type_code: typeCode, interpretation: { type_info: typeInfo, summary: `نمط شخصيتك هو: ${typeCode} - ${typeInfo.name}` } };
}

export function miResult(answers: unknown): Result {
  const scores: Record<string, number> = { linguistic: 0, logical: 0, spatial: 0, musical: 0, kinesthetic: 0, interpersonal: 0, intrapersonal: 0, naturalistic: 0 };
  tally(MI_QUESTIONS, answers, scores);
  const sorted = arsort(scores);
  const topThree = topKeys(sorted, 3);
  const top = topThree.map((k) => MI_INTELLIGENCES[k]!);
  return {
    scores: sorted,
    type_code: topThree.join("-"),
    interpretation: { top_intelligences: top, all_intelligences: MI_INTELLIGENCES, summary: "ذكاءاتك الأقوى هي: " + top.map((t) => t.name).join("، ") },
  };
}

export function careerFitResult(answers: unknown): Result {
  const scores = RIASEC();
  for (const [key, value] of entriesOf(answers)) {
    const q = questionAt(CAREER_FIT_QUESTIONS, key);
    if (q && isOne(value)) scores[q.dimension] = (scores[q.dimension] ?? 0) + 1;
  }
  const sorted = arsort(scores);
  const typeCode = topKeys(sorted, 3).join("");
  const main = CAREER_FIT_DIMENSIONS[typeCode.slice(0, 1)] ?? CAREER_FIT_DIMENSIONS.S!;
  const maxScore = Math.max(...Object.values(sorted)) || 1;
  return {
    scores: sorted,
    type_code: typeCode,
    interpretation: { main_type: main, dimensions: CAREER_FIT_DIMENSIONS, max_score: maxScore, summary: `نمطك المهني: ${typeCode} — النمط السائد لديك هو ${main.name}.` },
  };
}

/** PHP round($total / $count, 1): half away from zero, on exact integers */
const roundTenth = (total: number, count: number): number => {
  const q = Math.floor((Math.abs(total) * 20 + count) / (2 * count));
  return (total < 0 ? -q : q) / 10;
};

export function workValuesResult(answers: unknown): Result {
  const given = answers && typeof answers === "object" ? (answers as Answers) : {};
  const raw: Record<string, number> = {};
  WORK_VALUES_CARDS.forEach((card, index) => {
    const v = given[String(index)];
    raw[card.id] = v !== undefined && v !== null ? phpInt(v) : 1;
  });
  const scores = arsort(raw);
  const topFive = topKeys(scores, 5);
  const cardMap = new Map(WORK_VALUES_CARDS.map((c) => [c.id, c]));
  const topCards = topFive.map((id) => cardMap.get(id)!);

  const categoryScores: Record<string, number> = { economic: 0, social: 0, autonomy: 0, development: 0 };
  const categoryCounts: Record<string, number> = { economic: 0, social: 0, autonomy: 0, development: 0 };
  for (const card of WORK_VALUES_CARDS) {
    categoryScores[card.category]! += scores[card.id] ?? 1;
    categoryCounts[card.category]!++;
  }
  const averages: Record<string, number> = {};
  for (const [cat, total] of Object.entries(categoryScores)) averages[cat] = categoryCounts[cat]! > 0 ? roundTenth(total, categoryCounts[cat]!) : 0;
  const ordered = Object.entries(averages).sort((a, b) => b[1] - a[1]);
  const sortedAverages: Record<string, number> = Object.fromEntries(ordered);

  return {
    scores,
    type_code: topFive.join("-"),
    interpretation: {
      top_cards: topCards,
      categories: WORK_VALUE_CATEGORIES,
      category_averages: sortedAverages,
      dominant_category: ordered[0]?.[0],
      summary: "أهم قيمك المهنية: " + topCards.map((c) => c.title).join("، "),
    },
  };
}

const CALCULATORS: Record<string, (answers: unknown) => Result> = { holland: hollandResult, mbti: mbtiResult, mi: miResult, "career-fit": careerFitResult, "work-values": workValuesResult };

/** the slug is known (checked by the caller); anything else would be scored as Holland, as in the old default branch */
export const calculate = (slug: string, answers: unknown): Result => (CALCULATORS[slug] ?? hollandResult)(answers);

/** the questions the form shows (`show()`'s switch) */
export function questionsOf(slug: string): Question[] | typeof WORK_VALUES_CARDS {
  switch (slug) {
    case "mbti":
      return MBTI_QUESTIONS;
    case "mi":
      return MI_QUESTIONS;
    case "career-fit":
      return CAREER_FIT_QUESTIONS;
    case "work-values":
      return WORK_VALUES_CARDS;
    default:
      return HOLLAND_QUESTIONS;
  }
}
