import type { JdRecommendation } from "../../api/resumeApi";

const RECOMMENDATION_LABELS: Record<JdRecommendation["type"], string> = {
  emphasizeExistingEvidence: "Emphasize existing evidence",
  addIfTrue: "Add if true",
  developmentOpportunity: "Development opportunity",
};

export function RecommendationCard({
  recommendation,
}: {
  recommendation: JdRecommendation;
}) {
  return (
    <article className="rounded-xl border border-violet-300/15 bg-panel/85 p-4 transition hover:-translate-y-0.5 hover:border-violet-300/35 hover:shadow-[0_0_28px_rgba(139,92,246,0.14)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-violet-300">
        {RECOMMENDATION_LABELS[recommendation.type]}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-300">{recommendation.text}</p>
    </article>
  );
}
