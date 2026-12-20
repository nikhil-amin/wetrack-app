import { get, subscribe } from "./api";

// The API keeps each member's details with the household, so there is nothing to copy over.
export async function syncHouseholdMember() {}

export function subscribeToHouseholdMembers(householdId, onMembers, onError) {
  if (!householdId) {
    onMembers?.([]);
    return () => {};
  }

  return subscribe(get("/api/household/members"), onMembers, onError, { whenMissing: [] });
}
