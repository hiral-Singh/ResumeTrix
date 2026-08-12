import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { APP_NAME } from "@resumetrik/shared";

export function AuthShell({
  children,
  eyebrow,
  title,
  subtitle,
}: {
  children: ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <main className="min-h-screen bg-surface text-ink">
      <div className="mx-auto grid min-h-screen max-w-6xl gap-10 px-6 py-8 lg:grid-cols-[1fr_440px] lg:items-center">
        <section>
          <Link className="text-xl font-bold text-cyan-200 drop-shadow-[0_0_18px_rgba(34,211,238,0.28)]" to="/">
            {APP_NAME}
          </Link>
          <p className="mt-12 text-sm font-semibold uppercase tracking-wide text-cyan-300">
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-normal sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
            {subtitle}
          </p>
        </section>
        <section className="glow-card rounded-2xl border border-cyan-300/15 bg-panel/85 p-6">
          {children}
        </section>
      </div>
    </main>
  );
}
