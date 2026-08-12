import type { JdRequirement, RequirementStatus } from "../../api/resumeApi";

const STATUS_LABELS: Record<RequirementStatus, string> = {
  supported: "Supported",
  partiallySupported: "Partially supported",
  notDemonstrated: "Not demonstrated",
  notAssessable: "Not assessable",
};

const STATUS_STYLES: Record<RequirementStatus, string> = {
  supported: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
  partiallySupported: "border-amber-300/25 bg-amber-400/10 text-amber-200",
  notDemonstrated: "border-rose-300/25 bg-rose-400/10 text-rose-200",
  notAssessable: "border-slate-500/30 bg-slate-700/30 text-slate-300",
};

export function AlignmentCard({ requirement }: { requirement: JdRequirement }) {
  return (
    <article className="rounded-xl border border-cyan-300/12 bg-panel/85 p-5 transition hover:-translate-y-0.5 hover:border-cyan-300/30 hover:shadow-[0_0_30px_rgba(34,211,238,0.1)]">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[requirement.status]}`}
        >
          {STATUS_LABELS[requirement.status]}
        </span>
        <span className="rounded-full border border-cyan-300/10 bg-midnight/70 px-2.5 py-1 text-xs font-medium capitalize text-slate-400">
          {requirement.type}
        </span>
      </div>
      <h3 className="mt-4 text-base font-semibold tracking-normal text-ink">
        {requirement.requirement}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">{requirement.reason}</p>
    </article>
  );
}
