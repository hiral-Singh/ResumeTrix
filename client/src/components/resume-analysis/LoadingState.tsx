export type AnalysisStage =
  | "idle"
  | "uploading"
  | "parsing"
  | "quality"
  | "semantic"
  | "gemini"
  | "complete";

const STAGES: Array<{ id: AnalysisStage; label: string }> = [
  { id: "uploading", label: "Uploading resume" },
  { id: "parsing", label: "Parsing PDF" },
  { id: "quality", label: "Resume quality analysis" },
  { id: "semantic", label: "Semantic similarity" },
  { id: "gemini", label: "Gemini JD analysis" },
];

function getStageState(currentStage: AnalysisStage, stage: AnalysisStage) {
  const currentIndex = STAGES.findIndex((item) => item.id === currentStage);
  const stageIndex = STAGES.findIndex((item) => item.id === stage);

  if (currentStage === "complete" || stageIndex < currentIndex) return "complete";
  if (stageIndex === currentIndex) return "active";
  return "pending";
}

export function LoadingState({ currentStage }: { currentStage: AnalysisStage }) {
  return (
    <section className="fade-in glow-card rounded-2xl border border-cyan-300/15 bg-panel/85 p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
        Analysis in progress
      </p>
      <div className="mt-5 space-y-4">
        {STAGES.map((stage) => {
          const state = getStageState(currentStage, stage.id);

          return (
            <div className="flex items-center gap-3" key={stage.id}>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold ${
                  state === "complete"
                    ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-200"
                    : state === "active"
                      ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                      : "border-slate-600/40 bg-slate-800/50 text-slate-500"
                }`}
              >
                {state === "complete" ? "✓" : state === "active" ? "…" : ""}
              </span>
              <span
                className={`text-sm ${
                  state === "pending" ? "text-slate-500" : "font-medium text-slate-200"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
