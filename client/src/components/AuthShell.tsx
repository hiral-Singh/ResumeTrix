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
          <Link className="text-xl font-bold text-brand" to="/">
            {APP_NAME}
          </Link>
          <p className="mt-12 text-sm font-semibold uppercase tracking-wide text-brand">
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-normal sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-700">
            {subtitle}
          </p>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {children}
        </section>
      </div>
    </main>
  );
}
