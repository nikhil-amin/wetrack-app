import { Link, useNavigate } from "react-router-dom";
import AuthFormCard from "../components/AuthFormCard";
import { useAuth } from "../hooks/useAuth";

function SignupPage() {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    loginDemo();
    navigate("/dashboard", { replace: true });
  };

  return (
    <AuthFormCard
      title="Signup"
      subtitle="This starter screen is ready for Firebase email/password signup once auth flows are added."
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-brand-700" to="/login">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Full name</span>
          <input
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            type="text"
            placeholder="Alex Johnson"
            required
          />
        </label>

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
            placeholder="Create a secure password"
            required
          />
        </label>

        <button
          className="w-full rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-100"
          type="submit"
        >
          Create account
        </button>
      </form>
    </AuthFormCard>
  );
}

export default SignupPage;
