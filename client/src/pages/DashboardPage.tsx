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
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-xl font-bold text-brand" to="/dashboard">
            {APP_NAME}
          </Link>
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold"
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
        <p className="mt-4 max-w-2xl text-slate-700">
          Authentication is active. Upload a PDF resume to extract its text and
          store the parsed resume record.
        </p>
        <Link
          className="mt-8 inline-flex rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          to="/resumes/upload"
        >
          Upload resume
        </Link>
      </section>
    </main>
  );
}
