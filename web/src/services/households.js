import { get, mutate, subscribe } from "./api";

export async function createHousehold(userId, householdName) {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  const name = householdName?.trim();
  if (!name) {
    throw new Error("Household name is required.");
  }

  return mutate("/api/households", { method: "POST", body: { name } });
}

export function subscribeToHouseholdDetails(householdId, onHousehold, onError) {
  if (!householdId) {
    onHousehold?.(null);
    return () => {};
  }

  return subscribe(get("/api/household"), onHousehold, onError, { whenMissing: null });
}

// The API keeps invite codes itself, so there is nothing to repair here any more.
export async function ensureInviteCodeLookup() {}

export async function joinHouseholdWithInviteCode(userId, inviteCode) {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  const code = inviteCode?.trim().toUpperCase();
  if (!code || code.length !== 6) {
    throw new Error("Invalid invite code format.");
  }

  return mutate("/api/households/join", { method: "POST", body: { inviteCode: code } });
}

export async function removeMemberFromHousehold(currentUserId, memberUidToRemove, householdId) {
  if (!currentUserId || !memberUidToRemove || !householdId) {
    throw new Error("Current user ID, member ID, and household ID are required.");
  }

  if (currentUserId === memberUidToRemove) {
    throw new Error("Cannot remove yourself.");
  }

  await mutate(`/api/household/members/${encodeURIComponent(memberUidToRemove)}`, { method: "DELETE" });
}

export async function leaveHousehold(userId, householdId) {
  if (!userId || !householdId) {
    throw new Error("User ID and household ID are required.");
  }

  await mutate("/api/household/leave", { method: "POST" });
}
