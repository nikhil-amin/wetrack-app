import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { joinHouseholdWithInviteCode } from "../services/households";
import { subscribeToUserProfile } from "../services/users";

const RELATION_OPTIONS = [
  { value: "spouse", label: "Spouse" },
  { value: "father", label: "Father" },
  { value: "mother", label: "Mother" },
  { value: "son", label: "Son" },
  { value: "daughter", label: "Daughter" },
  { value: "friend", label: "Friend" },
  { value: "colleague", label: "Colleague" },
  { value: "other", label: "Other" },
];

function JoinHousehold() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [relation, setRelation] = useState("spouse");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToUserProfile(
      user.uid,
      (profile) => {
        setUserProfile(profile);
        setIsLoadingProfile(false);
      },
      (error) => {
        console.error("Failed to load user profile:", error);
        setIsLoadingProfile(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (userProfile?.householdId) {
      setError("You are already part of a household.");
      return;
    }

    const trimmedCode = inviteCode.trim().toUpperCase();
    if (!trimmedCode) {
      setError("Invite code is required.");
      return;
    }

    if (trimmedCode.length !== 6) {
      setError("Invite code must be exactly 6 characters.");
      return;
    }

    if (!relation) {
      setError("Please select a relation.");
      return;
    }

    if (!user?.uid) {
      setError("You need to be signed in.");
      return;
    }

    try {
      setIsSubmitting(true);
      await joinHouseholdWithInviteCode(user.uid, trimmedCode, relation);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to join household. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-8 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl">
          <div className="mb-8 space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Join Household</p>
            <h1 className="text-3xl font-bold tracking-tight text-white">Join a Household</h1>
            <p className="text-sm leading-6 text-slate-400">
              Enter the invite code from the household owner and select your relation to them.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            {userProfile?.householdId && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                You are already part of a household. Please contact support if you need to switch households.
              </div>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-300">Invite Code</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-center font-mono text-2xl tracking-widest text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                type="text"
                placeholder="A7X9K2"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                disabled={isSubmitting || userProfile?.householdId}
                maxLength="6"
                required
                autoFocus
              />
              <p className="mt-2 text-xs text-slate-500">6 characters (letters and numbers)</p>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-300">Your Relation</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                disabled={isSubmitting || userProfile?.householdId}
                required
              >
                {RELATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-500">How are you related to the household owner?</p>
            </label>

            <div className="space-y-3 pt-4">
              <button
                className="w-full rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
                disabled={isSubmitting || userProfile?.householdId}
                type="submit"
              >
                {isSubmitting ? "Joining..." : "Join Household"}
              </button>

              <button
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 font-semibold text-slate-300 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSubmitting}
                onClick={handleCancel}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>

          <div className="mt-6 space-y-3 rounded-2xl border border-brand-500/20 bg-brand-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">How to get an invite code:</p>
            <ol className="space-y-2 text-xs text-brand-200/80">
              <li>1. Ask the household owner to share their invite code</li>
              <li>2. You can find it in the dashboard header next to the household name</li>
              <li>3. Enter it here and select your relation</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JoinHousehold;
