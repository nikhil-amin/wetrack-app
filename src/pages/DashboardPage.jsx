import { useAuth } from "../hooks/useAuth";

function DashboardPage() {
  const { logoutDemo, user } = useAuth();

  return (
    <section className="w-full rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-panel backdrop-blur sm:p-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Dashboard</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
            Welcome back{user?.name ? `, ${user.name}` : ""}.
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            This is intentionally empty for now, but the route is protected and ready for your real dashboard modules.
          </p>
        </div>

        <button
          className="rounded-2xl border border-slate-200 px-4 py-3 font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          onClick={logoutDemo}
          type="button"
        >
          Sign out
        </button>
      </div>
    </section>
  );
}

export default DashboardPage;
