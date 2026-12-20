import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { DEFAULT_AVATAR, subscribeToUserProfile } from "../services/users";

const navLinkClassName = ({ isActive }) =>
  `w-full rounded-full px-4 py-3 text-center text-sm font-semibold transition duration-200 sm:w-auto ${
    isActive
      ? "bg-brand-600 text-white shadow-[0_12px_32px_rgba(20,184,122,0.3)]"
      : "text-slate-300 hover:bg-white/10 hover:text-white"
  }`;

function AppLayout() {
  const { isReady, logout, user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToUserProfile(
      user?.uid,
      (nextProfile) => {
        setProfile(nextProfile);
      },
      () => {
        setProfile(null);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <Link to="/" className="flex items-center gap-3 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-lg font-bold shadow-[0_16px_36px_rgba(20,184,122,0.35)]">
              {user ? profile?.avatar || DEFAULT_AVATAR : "W"}
            </span>
            <span>
              <span className="block text-2xl font-bold tracking-tight">WeTrack</span>
              <span className="block text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
                Household finance
              </span>
            </span>
          </Link>

          <nav className="grid w-full gap-2 sm:flex sm:justify-end lg:w-auto lg:gap-2">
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
            {user ? (
              <NavLink to="/members" className={navLinkClassName}>
                Members
              </NavLink>
            ) : null}
            {user ? (
              <NavLink to="/profile" className={navLinkClassName}>
                <span className="inline-flex items-center gap-2">
                  <span>{profile?.avatar || DEFAULT_AVATAR}</span>
                  <span>Profile</span>
                </span>
              </NavLink>
            ) : null}
            {isReady && user ? (
              <button
                className="rounded-full border border-white/12 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white"
                onClick={handleLogout}
                type="button"
              >
                Logout
              </button>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-130px)] w-full max-w-7xl items-start px-4 py-6 sm:px-6 sm:py-8 lg:min-h-[calc(100vh-89px)] lg:px-8 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
