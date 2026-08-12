import { Link, useNavigate } from "react-router-dom";
import { APP_NAME } from "@resumetrik/shared";
import { useAuth } from "../context/AuthContext";

export function DashboardPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="border-b border-cyan-400/10 bg-midnight/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-xl font-bold text-cyan-200 drop-shadow-[0_0_18px_rgba(34,211,238,0.28)]" to="/">
            {APP_NAME}
          </Link>
          <button
            className="rounded-md border border-cyan-300/20 bg-panel-soft/70 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/45 hover:bg-cyan-400/10 hover:text-cyan-100"
            onClick={handleLogout}
            type="button"
          >
            Logout
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          Protected workspace
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-normal">
          Welcome, {user?.name}.
        </h1>
        <p className="mt-4 max-w-2xl text-slate-300">
          Authentication is active. Upload a PDF resume to extract its text and
          store the parsed resume record.
        </p>
        <Link
          className="mt-8 inline-flex rounded-md bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition hover:bg-cyan-300"
          to="/resumes/upload"
        >
          Upload resume
        </Link>
      </section>
    </main>
  );
}
