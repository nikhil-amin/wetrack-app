import { useAuth } from "../hooks/useAuth";

function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="w-full rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-panel backdrop-blur sm:p-10">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Dashboard</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
          Welcome back{user?.email ? `, ${user.email}` : ""}.
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          This is intentionally empty for now, but the route is protected and ready for your real dashboard modules.
        </p>
        <p className="mt-6 inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          Signed in with Firebase Authentication
        </p>
      </div>
    </section>
  );
}

export default DashboardPage;
