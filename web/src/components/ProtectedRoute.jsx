import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const { user, isReady } = useAuth();
  const location = useLocation();

  if (!isReady) {
    return (
      <div className="flex w-full justify-center">
        <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-6 py-10 text-slate-300 shadow-[0_24px_70px_rgba(2,6,23,0.5)] backdrop-blur-xl">
          Checking your session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
