import { Link } from "react-router-dom";
import { APP_NAME, RESUMETRIK_SCORE_DIMENSIONS } from "@resumetrik/shared";
import { useAuth } from "../context/AuthContext";

export function LandingPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link className="text-xl font-bold text-brand" to="/">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-3">
          {user ? (
            <Link
              className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white"
              to="/dashboard"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link className="px-3 py-2 text-sm font-medium" to="/login">
                Login
              </Link>
              <Link
                className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white"
                to="/register"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          AI-assisted resume intelligence
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-normal sm:text-6xl">
          Understand your resume before someone else reads it.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
          ResumeTrik will combine deterministic resume analysis with separate AI
          coaching suggestions. The ResumeTrik Score is internal, explainable,
          and not an official score from any commercial ATS.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            className="rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white"
            to={user ? "/dashboard" : "/register"}
          >
            Analyze My Resume
          </Link>
          <Link
            className="rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold"
            to="/login"
          >
            Login
          </Link>
        </div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RESUMETRIK_SCORE_DIMENSIONS.map((dimension) => (
            <div
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              key={dimension}
            >
              <p className="font-medium">{dimension}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
