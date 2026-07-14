export const APP_NAME = "ResumeTrik";

export const RESUMETRIK_SCORE_DIMENSIONS = [
  "ATS Compatibility",
  "Keyword Coverage",
  "Semantic Match",
  "Resume Completeness",
] as const;

export type ResumeTrikScoreDimension =
  (typeof RESUMETRIK_SCORE_DIMENSIONS)[number];
