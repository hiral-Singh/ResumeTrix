import type { ResumeAnalysis } from "../../api/resumeApi";
import { AlignmentCard } from "./AlignmentCard";
import { RecommendationCard } from "./RecommendationCard";
import { ResumeQualityCard } from "./ResumeQualityCard";
import { SemanticMatchCard } from "./SemanticMatchCard";

function EmptyCard({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-cyan-300/15 bg-midnight/60 p-6 text-sm text-slate-400">
      <p className="font-semibold text-slate-200">{title}</p>
      <p className="mt-2 leading-6 text-slate-400">{message}</p>
    </div>
  );
}

export function AnalysisDashboard({ analysis }: { analysis: ResumeAnalysis }) {
  const requirements = analysis.jdAlignment?.requirements ?? [];
  const strongRequirements = requirements.filter(
    (requirement) =>
      requirement.status === "supported" ||
      requirement.status === "partiallySupported",
  );
  const improvementRequirements = requirements.filter(
    (requirement) =>
      requirement.status === "notDemonstrated" ||
      requirement.status === "notAssessable" ||
      requirement.status === "partiallySupported",
  );
  const recommendations = analysis.jdAlignment?.recommendations ?? [];

  return (
    <div className="space-y-8">
      <SemanticMatchCard semanticMatch={analysis.semanticMatch} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <ResumeQualityCard resumeQualityChecks={analysis.resumeQualityChecks} />

        <section className="fade-in">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-300">
              Recommendations
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-normal text-ink">
              Next best actions
            </h2>
          </div>

          <div className="mt-6 space-y-3">
            {recommendations.length > 0 ? (
              recommendations.map((recommendation, index) => (
              <RecommendationCard
                  key={`${recommendation.requirementId}-${recommendation.type}-${index}`}
                  recommendation={recommendation}
                />
              ))
            ) : (
              <EmptyCard
                title="No recommendations yet"
                message="Gemini JD alignment did not return actionable recommendations for this analysis."
              />
            )}
          </div>
        </section>
      </div>

      <section className="fade-in">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">
              Strong Alignment
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-normal text-ink">
              Evidence-backed fit
            </h2>
          </div>
          <span className="text-sm text-slate-400">
            {strongRequirements.length} requirement{strongRequirements.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {strongRequirements.length > 0 ? (
            strongRequirements.map((requirement) => (
              <AlignmentCard key={requirement.id} requirement={requirement} />
            ))
          ) : (
            <EmptyCard
              title="No strong alignment returned"
              message="Once Gemini identifies supported requirements, they will appear here as concise evidence-backed cards."
            />
          )}
        </div>
      </section>

      <section className="fade-in">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-amber-300">
              Needs Improvement
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-normal text-ink">
              Gaps to address
            </h2>
          </div>
          <span className="text-sm text-slate-400">
            {improvementRequirements.length} requirement
            {improvementRequirements.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {improvementRequirements.length > 0 ? (
            improvementRequirements.map((requirement) => (
              <AlignmentCard key={requirement.id} requirement={requirement} />
            ))
          ) : (
            <EmptyCard
              title="No major gaps returned"
              message="Requirements marked as partial, missing, or not assessable will appear here."
            />
          )}
        </div>
      </section>
    </div>
  );
}
