import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { subscribeToHouseholdMembers } from "../services/householdMembers";
import { subscribeToUserProfile } from "../services/users";
import { removeMemberFromHousehold, leaveHousehold } from "../services/households";

function MembersPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [members, setMembers] = useState([]);
  const [memberProfiles, setMemberProfiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  // Subscribe to current user profile
  useEffect(() => {
    const unsubscribe = subscribeToUserProfile(
      user?.uid,
      (nextProfile) => {
        setProfile(nextProfile);
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load profile.");
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  // Subscribe to household members
  useEffect(() => {
    if (!profile?.householdId) {
      setMembers([]);
      setMemberProfiles({});
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToHouseholdMembers(
      profile.householdId,
      (nextMembers) => {
        setMembers(nextMembers);
        setLoading(false);
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load members.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [profile?.householdId]);

  // Subscribe to member profiles
  useEffect(() => {
    const unsubscribers = members.map((member) =>
      subscribeToUserProfile(
        member.uid,
        (nextProfile) => {
          setMemberProfiles((prev) => ({
            ...prev,
            [member.uid]: nextProfile,
          }));
        },
        (error) => {
          console.error(`Unable to load profile for ${member.uid}:`, error);
        }
      )
    );

    return () => {
      unsubscribers.forEach((unsub) => unsub?.());
    };
  }, [members]);

  const handleRemoveMember = async () => {
    if (!confirmRemove) return;

    try {
      setIsRemoving(true);
      setErrorMessage("");
      await removeMemberFromHousehold(
        user.uid,
        confirmRemove.memberUid,
        profile.householdId
      );
      setConfirmRemove(null);
    } catch (error) {
      setErrorMessage(error.message || "Unable to remove member.");
      setConfirmRemove(null);
    } finally {
      setIsRemoving(false);
    }
  };

  const handleLeaveHousehold = async () => {
    if (!confirmRemove) return;

    try {
      setIsRemoving(true);
      setErrorMessage("");
      await leaveHousehold(user.uid, profile.householdId);
      setConfirmRemove(null);
    } catch (error) {
      setErrorMessage(error.message || "Unable to leave household.");
      setConfirmRemove(null);
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Household</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Members</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {members.length} {members.length === 1 ? "member" : "members"} in this household
          </p>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {errorMessage}
          </div>
        ) : null}

        {loading ? (
          <div className="flex justify-center py-12">
            <p className="text-slate-400">Loading members...</p>
          </div>
        ) : members.length === 0 ? (
          <div className="flex justify-center py-12">
            <p className="text-slate-400">No members found.</p>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => {
              const memberProfile = memberProfiles[member.uid];
              const isCurrentUser = member.uid === user?.uid;
              const isTargetOwner = member.role === "owner";

              // Determine current user's role
              const currentUserMember = members.find((m) => m.uid === user?.uid);
              const isCurrentUserOwner = currentUserMember?.role === "owner";

              // Only show remove button if:
              // 1. Current user is owner
              // 2. Target member is not owner
              // 3. Target is not current user
              const canRemoveThisMember =
                isCurrentUserOwner && !isTargetOwner && !isCurrentUser;

              // Show leave button if:
              // 1. This is the current user
              // 2. They are not the owner
              const canLeaveHousehold = isCurrentUser && !isTargetOwner;

              const cardBgClass = isTargetOwner
                ? "border-amber-500/40 bg-gradient-to-br from-amber-950/30 to-slate-950/55 hover:from-amber-950/50 hover:to-slate-950/70"
                : "border-white/10 bg-slate-950/55 hover:border-white/20 hover:bg-white/5";

              return (
                <div
                  key={member.uid}
                  className={`relative rounded-2xl border p-6 transition-all duration-200 ${cardBgClass}`}
                >
                  {/* Owner Badge */}
                  {isTargetOwner && (
                    <div className="absolute right-4 top-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/25 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-500/50">
                        👑 Owner
                      </span>
                    </div>
                  )}

                  {/* Current User Badge (only if not owner) */}
                  {isCurrentUser && !isTargetOwner && (
                    <div className="absolute right-4 top-4">
                      <span className="inline-flex items-center rounded-full bg-brand-500/20 px-3 py-1 text-xs font-medium text-brand-300 ring-1 ring-brand-500/50">
                        You
                      </span>
                    </div>
                  )}

                  {/* Avatar & Name Section */}
                  <div className="mb-5 flex items-start gap-4">
                    <div
                      className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl text-3xl ring-2 ${
                        isTargetOwner
                          ? "bg-amber-500/15 ring-amber-500/40"
                          : "border border-white/10 bg-white/5 ring-white/20"
                      }`}
                    >
                      {memberProfile?.avatar || "🧑"}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <h3 className="truncate text-lg font-semibold text-white">
                        {memberProfile?.name || "Unknown"}
                      </h3>
                      {/* Role display: Owner | Partner */}
                      {member.role && (
                        <p className="mt-2 text-sm font-medium text-slate-300">
                          {member.role === "owner" ? "Owner" : member.role === "member" ? "Partner" : (member.role.charAt(0).toUpperCase() + member.role.slice(1))}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Divider */}
                  <div
                    className={`mb-4 h-px ${
                      isTargetOwner ? "bg-amber-500/20" : "bg-white/5"
                    }`}
                  ></div>

                  {/* Email */}
                  {memberProfile?.email && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Email
                      </p>
                      <p className="mt-2 truncate text-xs text-slate-400">{memberProfile.email}</p>
                    </div>
                  )}

                  {/* Remove Button */}
                  {canRemoveThisMember && (
                    <button
                      onClick={() => setConfirmRemove({ memberUid: member.uid, memberName: memberProfile?.name })}
                      className="mt-5 w-full rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition-all duration-200 hover:border-rose-500/60 hover:bg-rose-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={isRemoving}
                    >
                      Remove
                    </button>
                  )}

                  {/* Leave Button */}
                  {canLeaveHousehold && (
                    <button
                      onClick={() => setConfirmRemove({ memberUid: user.uid, memberName: "yourself", isLeaving: true })}
                      className="mt-5 w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-300 transition-all duration-200 hover:border-amber-500/60 hover:bg-amber-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={isRemoving}
                    >
                      Leave Household
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Confirmation Dialog */}
        {confirmRemove && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-white">
                {confirmRemove.isLeaving ? "Leave household?" : "Remove member?"}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {confirmRemove.isLeaving
                  ? "Are you sure you want to leave this household? You can rejoin with an invite code."
                  : `Are you sure you want to remove ${confirmRemove.memberName} from this household?`}
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setConfirmRemove(null)}
                  disabled={isRemoving}
                  className="flex-1 rounded-lg border border-white/10 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition-all duration-200 hover:border-white/20 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRemove.isLeaving ? handleLeaveHousehold : handleRemoveMember}
                  disabled={isRemoving}
                  className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
                    confirmRemove.isLeaving
                      ? "bg-amber-600 hover:bg-amber-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {isRemoving ? (confirmRemove.isLeaving ? "Leaving..." : "Removing...") : (confirmRemove.isLeaving ? "Leave" : "Remove")}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default MembersPage;
