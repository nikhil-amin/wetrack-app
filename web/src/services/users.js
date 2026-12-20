import { apiRequest, get, mutate, subscribe } from "./api";

const DEFAULT_AVATAR = "🧑";

async function loadProfile(uid) {
  const me = await apiRequest("/api/me");

  if (me.uid === uid) {
    return me;
  }

  // Someone else's profile: only your partner's is visible, through your household.
  try {
    const profiles = await apiRequest("/api/household/profiles");
    return profiles.find((profile) => profile.uid === uid) || null;
  } catch (error) {
    if (error?.status === 404) {
      return null;
    }
    throw error;
  }
}

export function subscribeToUserProfile(uid, onProfile, onError) {
  if (!uid) {
    onProfile?.(null);
    return () => {};
  }

  return subscribe(() => loadProfile(uid), onProfile, onError);
}

export function subscribeToHouseholdProfiles(householdId, onProfiles, onError) {
  if (!householdId) {
    onProfiles?.([]);
    return () => {};
  }

  return subscribe(get("/api/household/profiles"), onProfiles, onError, { whenMissing: [] });
}

export async function updateUserProfile(uid, updates) {
  if (!uid) {
    throw new Error("User is missing.");
  }

  const body = {};

  if (typeof updates?.name === "string") {
    if (!updates.name.trim()) {
      throw new Error("Name is required.");
    }
    body.name = updates.name.trim();
  }

  if (typeof updates?.avatar === "string") {
    body.avatar = updates.avatar || DEFAULT_AVATAR;
  }

  await mutate("/api/me", { method: "PATCH", body });
}

export { DEFAULT_AVATAR };
