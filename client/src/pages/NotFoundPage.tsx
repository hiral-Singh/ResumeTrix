import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function NotFoundPage() {
  const { user } = useAuth();
  const target = user ? "/dashboard" : "/";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-6 text-ink">
      <section className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-normal">
          Page not found
        </h1>
        <p className="mt-4 text-slate-700">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link
          className="mt-6 inline-flex rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white"
          to={target}
        >
          Go back
        </Link>
      </section>
    </main>
  );
}
