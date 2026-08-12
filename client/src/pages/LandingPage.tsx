import { Link } from "react-router-dom";
import { APP_NAME } from "@resumetrik/shared";
import { useAuth } from "../context/AuthContext";

const FEATURE_CARDS = [
  {
    title: "Understand your fit",
    text: "See how closely your resume aligns with a specific job description.",
  },
  {
    title: "Check your resume",
    text: "Identify important resume sections and areas that may need attention.",
  },
  {
    title: "Find what's missing",
    text: "See which parts of a job's requirements are demonstrated in your resume and which aren't.",
  },
  {
    title: "Get useful suggestions",
    text: "Receive practical recommendations for improving your resume for the role.",
  },
];

export function LandingPage() {
  const { logout, user } = useAuth();
  const analyzeTarget = user ? "/resumes/upload" : "/login";

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-10 border-b border-cyan-400/10 bg-midnight/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            className="text-xl font-bold text-cyan-200 drop-shadow-[0_0_18px_rgba(34,211,238,0.28)]"
            to="/"
          >
            {APP_NAME}
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-2 text-sm">
            {user ? (
              <>
                <Link
                  className="rounded-md px-3 py-2 font-medium text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                  to="/"
                >
                  Home
                </Link>
                <Link
                  className="rounded-md px-3 py-2 font-medium text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                  to="/dashboard"
                >
                  Dashboard
                </Link>
                <Link
                  className="rounded-md border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 font-semibold text-cyan-100 transition hover:border-cyan-300/50 hover:bg-cyan-400/15"
                  to="/resumes/upload"
                >
                  Analyze
                </Link>
                <button
                  className="rounded-md border border-cyan-300/20 bg-panel-soft/70 px-3 py-2 font-semibold text-slate-100 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
                  onClick={logout}
                  type="button"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  className="rounded-md px-3 py-2 font-medium text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-100"
                  to="/login"
                >
                  Login
                </Link>
                <Link
                  className="rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition hover:bg-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,0.35)]"
                  to="/register"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
            AI-Assisted Resume Intelligence
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-tight tracking-normal text-ink sm:text-6xl md:text-7xl">
            Understand your resume before someone else reads it.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            ResumeTrik helps you understand how well your resume fits a job,
            what stands out, what may be missing, and where you can improve.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              className="rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_26px_rgba(34,211,238,0.24)] transition hover:-translate-y-0.5 hover:bg-cyan-300 hover:shadow-[0_0_42px_rgba(34,211,238,0.42)]"
              to={analyzeTarget}
            >
              Analyze My Resume
            </Link>
            <a
              className="rounded-xl border border-cyan-300/20 bg-panel-soft/70 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
              href="#learn-more"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10" id="learn-more">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-violet-300">
            What ResumeTrik does
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-ink">
            What ResumeTrik can help you with
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_CARDS.map((feature) => (
            <article
              className="glow-card rounded-2xl border border-cyan-300/15 bg-panel/85 p-5 transition hover:-translate-y-0.5"
              key={feature.title}
            >
              <h3 className="text-base font-semibold tracking-normal text-cyan-100">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="glow-card rounded-2xl border border-violet-300/15 bg-panel/80 p-6 md:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-violet-300">
            About the ResumeTrik score
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-normal text-ink">
            About the ResumeTrik score
          </h2>
          <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-300">
            ResumeTrik's match score is an internal measure designed to help you
            understand the similarity between your resume and a specific job
            description.
          </p>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-400">
            It is not an official ATS score, hiring probability, or
            industry-standard rating. Different employers and applicant tracking
            systems may evaluate resumes differently.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-6 py-10 text-center shadow-[0_0_48px_rgba(34,211,238,0.08)]">
          <h2 className="text-3xl font-semibold tracking-normal text-ink">
            Ready to see how your resume fits the role?
          </h2>
          <Link
            className="mt-7 inline-flex rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_26px_rgba(34,211,238,0.24)] transition hover:-translate-y-0.5 hover:bg-cyan-300 hover:shadow-[0_0_42px_rgba(34,211,238,0.42)]"
            to={analyzeTarget}
          >
            Analyze My Resume
          </Link>
        </div>
      </section>
    </main>
  );
}
