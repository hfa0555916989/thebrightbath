export interface AssessmentConfig {
  name: string;
  name_en: string;
  description: string;
  duration: string;
  questions_count: number;
  dimensions?: string[];
  dimension_names?: Record<string, string>;
}
export interface Question {
  text: string;
  dimension: string;
  opposite?: string;
}
export interface ValueCard {
  id: string;
  title: string;
  description: string;
  category: string;
}
export interface DimensionInfo {
  name: string;
  description: string;
  careers: string[];
}

export interface Result {
  scores: Record<string, number>;
  type_code: string;
  interpretation: Interpretation;
}
/** the `interpretation` of a result: the keys differ per assessment, the summary is always there */
export type Interpretation = { summary: string } & Record<string, unknown>;
