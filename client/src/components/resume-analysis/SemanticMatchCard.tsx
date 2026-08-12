import { useEffect, useState } from "react";
import type { SemanticMatch } from "../../api/resumeApi";

function getMatchLabel(score: number) {
  if (score >= 80) return "Strong role-level similarity";
  if (score >= 60) return "Moderate role-level similarity";
  if (score >= 40) return "Developing role-level similarity";
  return "Limited role-level similarity";
}

export function SemanticMatchCard({ semanticMatch }: { semanticMatch: SemanticMatch }) {
  const targetScore = Math.round(semanticMatch.score);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let frameId = 0;
    const startedAt = performance.now();
    const duration = 900;

    function animate(now: number) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayScore(Math.round(targetScore * easedProgress));

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    }

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [targetScore]);

  return (
    <section className="fade-in glow-card rounded-2xl border border-cyan-300/20 bg-panel/90 p-8 transition hover:-translate-y-0.5 md:p-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
            Semantic Match
          </p>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-7xl font-semibold tracking-normal text-cyan-100 drop-shadow-[0_0_32px_rgba(34,211,238,0.34)] md:text-8xl">
              {displayScore}
            </span>
            <span className="pb-3 text-3xl font-semibold text-cyan-300">%</span>
          </div>
          <p className="mt-4 text-lg font-medium text-slate-200">
            {getMatchLabel(targetScore)}
          </p>
        </div>

        <div className="rounded-xl border border-cyan-300/15 bg-midnight/70 px-4 py-3 text-sm text-slate-300">
          <p className="font-medium text-cyan-100">MiniLM semantic similarity</p>
          <p className="mt-1 text-slate-400">{semanticMatch.model}</p>
        </div>
      </div>
    </section>
  );
}
