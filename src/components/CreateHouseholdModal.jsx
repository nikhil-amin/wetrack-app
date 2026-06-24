import { useState } from "react";

function CreateHouseholdModal({ isOpen, onClose, onSubmit, isSubmitting = false }) {
  const [householdName, setHouseholdName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = householdName.trim();
    if (!trimmedName) {
      setError("Household name is required.");
      return;
    }

    try {
      await onSubmit(trimmedName);
      setHouseholdName("");
    } catch (err) {
      setError(err.message || "Failed to create household. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden bg-black/50 px-4 py-6">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 shadow-2xl">
        <h2 className="mb-2 text-2xl font-bold text-white">Create Your Household</h2>
        <p className="mb-6 text-sm text-slate-400">
          Give your household a name so you can organize your expenses with your partner.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              required
              disabled={isSubmitting}
              autoFocus
            />
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-2xl border border-white/10 px-4 py-3.5 font-semibold text-slate-300 transition-all duration-200 hover:bg-slate-800/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
            >
              {isSubmitting ? "Creating..." : "Create Household"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateHouseholdModal;
