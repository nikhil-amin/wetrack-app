import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthFormCard from "../components/AuthFormCard";
import HouseholdSetupModal from "../components/HouseholdSetupModal";
import { useAuth } from "../hooks/useAuth";

function getAuthMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    default:
      return error?.message || "Unable to create your account right now. Please try again.";
  }
}

function SignupPage() {
  const { authError, clearAuthError, hasFirebaseConfig, isReady, signup, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showHouseholdModal, setShowHouseholdModal] = useState(false);

  if (isReady && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      clearAuthError();
      await signup(name, email, password);
      setShowHouseholdModal(true);
    } catch (error) {
      setErrorMessage(getAuthMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHouseholdSetupSuccess = () => {
    navigate("/dashboard", { replace: true });
  };

  const handleHouseholdSetupClose = () => {
    navigate("/dashboard", { replace: true });
  };

  return (
    <>
      <AuthFormCard
        title="Signup"
        subtitle="Create your WeTrack account with Firebase email and password authentication."
        footer={
          <>
            Already have an account?{" "}
            <Link className="font-semibold text-brand-400" to="/login">
              Log in
            </Link>
          </>
        }
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          {!hasFirebaseConfig && authError ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              {authError}
            </div>
          ) : null}

          {errorMessage ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {errorMessage}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Name</span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Email</span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Password</span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
              type="password"
              placeholder="Create a secure password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button
            className="w-full rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
            disabled={!hasFirebaseConfig || isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating account..." : "Signup"}
          </button>
        </form>
      </AuthFormCard>

      {showHouseholdModal && (
        <HouseholdSetupModal
          userId={user?.uid}
          onSuccess={handleHouseholdSetupSuccess}
          onClose={handleHouseholdSetupClose}
        />
      )}

    </>
  );
}

export default SignupPage;
