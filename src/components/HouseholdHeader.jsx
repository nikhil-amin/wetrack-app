import { useState } from "react";

function HouseholdHeader({ household, isLoading = false }) {
  const [inviteCodeCopied, setInviteCodeCopied] = useState(false);

  const handleCopyInviteCode = async () => {
    if (!household?.inviteCode) return;

    try {
      await navigator.clipboard.writeText(household.inviteCode);
      setInviteCodeCopied(true);
      setTimeout(() => setInviteCodeCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy invite code:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/60 to-slate-950/60 p-6 shadow-lg backdrop-blur-sm">
        <div className="animate-pulse space-y-3">
          <div className="h-8 w-32 rounded-lg bg-slate-800" />
          <div className="h-5 w-48 rounded-lg bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-6 shadow-lg backdrop-blur-sm">
        <p className="text-sm text-amber-200">
          Household information is loading... If this persists, please refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 to-brand-600/5 p-6 shadow-lg backdrop-blur-sm transition-all duration-200 hover:border-brand-500/30 hover:shadow-[0_12px_32px_rgba(20,184,122,0.15)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/20 text-2xl">
            🏠
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              {household.name}
            </h3>
            <p className="text-sm text-slate-400">Household</p>
          </div>
        </div>

        <button
          onClick={handleCopyInviteCode}
          className="inline-flex w-full items-center gap-2 rounded-2xl border border-brand-500/20 bg-brand-500/10 px-4 py-2.5 text-sm font-semibold text-brand-100 transition-all duration-200 hover:border-brand-500/40 hover:bg-brand-500/20 active:scale-95 focus:outline-none focus:ring-4 focus:ring-brand-500/20 sm:w-auto"
          type="button"
        >
          <span className="text-lg">{'🔗'}</span>
          <span>
            {inviteCodeCopied ? "Copied!" : `Invite Code: ${household.inviteCode}`}
          </span>
        </button>
      </div>
    </div>
  );
}

export default HouseholdHeader;
