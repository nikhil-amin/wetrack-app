import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createHousehold } from "../services/households";

function HouseholdSetupModal({ userId, onSuccess, onClose }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("choose"); // choose, create
  const [householdName, setHouseholdName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateHousehold = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = householdName.trim();
    if (!trimmedName) {
      setError("Household name is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      await createHousehold(userId, trimmedName);
      onSuccess();
    } catch (err) {
      setError(err.message || "Failed to create household. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinHousehold = () => {
    navigate("/join-household");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden bg-black/50 px-4 py-6">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 shadow-2xl">
        {mode === "choose" ? (
          <>
            <h2 className="mb-2 text-2xl font-bold text-white">Welcome to WeTrack</h2>
            <p className="mb-8 text-sm text-slate-400">
              You need to be part of a household to track expenses. Would you like to create a new one or join an existing household?
            </p>

            <div className="space-y-3">
              <button
                onClick={() => setMode("create")}
                className="w-full rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                type="button"
              >
                🏠 Create New Household
              </button>

              <button
                onClick={handleJoinHousehold}
                className="w-full rounded-2xl border border-brand-500/20 bg-brand-500/10 px-4 py-3.5 font-semibold text-brand-100 transition-all duration-200 hover:border-brand-500/40 hover:bg-brand-500/20 focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                type="button"
              >
                🔗 Join with Invite Code
              </button>
            </div>

            <button
              onClick={onClose}
              className="mt-4 w-full rounded-2xl border border-white/10 px-4 py-2 font-semibold text-slate-300 transition-all duration-200 hover:bg-slate-800/50 hover:text-white"
              type="button"
            >
              Close
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setMode("choose")}
              className="mb-4 text-sm text-slate-400 hover:text-slate-200"
              type="button"
            >
              ← Back
            </button>

            <h2 className="mb-6 text-2xl font-bold text-white">Create Household</h2>

            <form onSubmit={handleCreateHousehold} className="space-y-4">
              {error && (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {error}
                </div>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Household Name</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
                  type="text"
                  placeholder="e.g., My Home"
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  disabled={isSubmitting}
                  required
                  autoFocus
                />
              </label>

              <p className="text-xs text-slate-400">
                You'll be the owner and can invite others using a unique code.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
              >
                {isSubmitting ? "Creating..." : "Create Household"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default HouseholdSetupModal;
