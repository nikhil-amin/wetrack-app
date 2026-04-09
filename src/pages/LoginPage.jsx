import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthFormCard from "../components/AuthFormCard";
import { useAuth } from "../hooks/useAuth";

function LoginPage() {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = (event) => {
    event.preventDefault();
    loginDemo();
    navigate(redirectPath, { replace: true });
  };

  return (
    <AuthFormCard
      title="Login"
      subtitle="Use the starter flow for now. Replace this with Firebase Auth methods when you connect real authentication."
      footer={
        <>
          Need an account?{" "}
          <Link className="font-semibold text-brand-700" to="/signup">
            Create one
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <input
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            type="email"
            placeholder="you@company.com"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
          <input
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            type="password"
            placeholder="••••••••"
            required
          />
        </label>

        <button
          className="w-full rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-100"
          type="submit"
        >
          Continue to dashboard
        </button>
      </form>
    </AuthFormCard>
  );
}

export default LoginPage;
