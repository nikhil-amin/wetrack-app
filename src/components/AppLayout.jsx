import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const navLinkClassName = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-brand-600 text-white shadow-lg shadow-brand-500/20"
      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
  }`;

function AppLayout() {
  const { isReady, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="text-2xl font-bold tracking-tight text-slate-950">
            WeTrack
          </Link>

          <nav className="flex items-center gap-2">
            {!user ? (
              <>
                <NavLink to="/login" className={navLinkClassName}>
                  Login
                </NavLink>
                <NavLink to="/signup" className={navLinkClassName}>
                  Signup
                </NavLink>
              </>
            ) : null}
            <NavLink to="/dashboard" className={navLinkClassName}>
              Dashboard
            </NavLink>
            {isReady && user ? (
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-81px)] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
