import type { ResumeQualityChecks } from "../../api/resumeApi";

function getBarColor(score: number) {
  if (score >= 80) return "bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.7)]";
  if (score >= 60) return "bg-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.65)]";
  return "bg-rose-400 shadow-[0_0_18px_rgba(251,113,133,0.65)]";
}

export function ResumeQualityCard({
  resumeQualityChecks,
}: {
  resumeQualityChecks: ResumeQualityChecks;
}) {
  const strongCount = resumeQualityChecks.sectionQuality.filter(
    (section) => section.score >= 80,
  ).length;
  const attentionCount = resumeQualityChecks.sectionQuality.filter(
    (section) => section.detected && section.score < 80,
  ).length;

  return (
    <section className="fade-in glow-card rounded-2xl border border-cyan-300/15 bg-panel/90 p-6 transition hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
            Resume Quality
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-normal text-ink">
            Section health
          </h2>
        </div>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
          {strongCount} strong
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {resumeQualityChecks.sectionQuality.map((section) => (
          <div key={section.section}>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="font-medium text-slate-200">{section.section}</span>
              <span className="tabular-nums text-slate-400">{section.score}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800/80">
              <div
                className={`progress-fill h-full rounded-full ${getBarColor(section.score)}`}
                style={{ width: `${section.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-sm text-slate-400">
        {attentionCount > 0
          ? `${attentionCount} detected section${attentionCount === 1 ? "" : "s"} need attention.`
          : "Detected sections are in good shape."}
      </p>
    </section>
  );
}
