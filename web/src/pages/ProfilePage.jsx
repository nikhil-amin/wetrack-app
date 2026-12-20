import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { DEFAULT_AVATAR, subscribeToUserProfile, updateUserProfile } from "../services/users";

const avatarOptions = ["🧑", "👩", "👨", "🧑‍💻", "👩‍💻", "👨‍💻", "🧔", "👱‍♀️"];

function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToUserProfile(
      user?.uid,
      (nextProfile) => {
        setProfile(nextProfile);
        setName(nextProfile?.name || "");
        setAvatar(nextProfile?.avatar || DEFAULT_AVATAR);
        setErrorMessage("");
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load your profile right now.");
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");
      await updateUserProfile(user?.uid, { name, avatar });
      setSuccessMessage("Profile updated.");
    } catch (error) {
      setErrorMessage(error.message || "Unable to save your profile right now.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:p-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Profile</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Your account</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">Manage the identity shown inside your shared household.</p>
          </div>
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-4xl">
            {avatar}
          </div>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4 sm:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Email</p>
            <p className="mt-2 break-all text-sm text-slate-200">{profile?.email || user?.email || "-"}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4 sm:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Household</p>
            <p className="mt-2 text-sm text-slate-200">{profile?.householdId || "(not in household)"}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4 sm:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">UID</p>
            <p className="mt-2 break-all text-sm text-slate-200">{profile?.uid || user?.uid || "-"}</p>
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errorMessage ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {errorMessage}
            </div>
          ) : null}

          {successMessage ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {successMessage}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Name</span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              required
            />
          </label>

          <div>
            <p className="mb-3 text-sm font-medium text-slate-300">Avatar</p>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {avatarOptions.map((option) => (
                <button
                  key={option}
                  className={`flex h-14 items-center justify-center rounded-2xl border text-2xl transition duration-200 ${
                    avatar === option
                      ? "border-brand-500 bg-brand-500/15 shadow-[0_12px_30px_rgba(20,184,122,0.2)]"
                      : "border-white/10 bg-slate-950/55 hover:border-white/20 hover:bg-white/5"
                  }`}
                  onClick={() => setAvatar(option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            className="w-full rounded-2xl bg-brand-600 px-4 py-3.5 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
