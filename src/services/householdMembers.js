import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db } from "./firebase";

const HOUSEHOLD_MEMBERS_COLLECTION = "householdMembers";

export async function syncHouseholdMember(user, householdId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!user?.uid) {
    return;
  }

  if (!householdId) {
    throw new Error("Household ID is missing.");
  }

  await setDoc(
    doc(db, HOUSEHOLD_MEMBERS_COLLECTION, user.uid),
    {
      householdId,
      uid: user.uid,
      email: user.email || "",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeToHouseholdMembers(householdId, onMembers, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!householdId) {
    onMembers?.([]);
    return () => {};
  }

  const membersQuery = query(
    collection(db, HOUSEHOLD_MEMBERS_COLLECTION),
    where("householdId", "==", householdId)
  );

  return onSnapshot(
    membersQuery,
    (snapshot) => {
      const members = snapshot.docs.map((memberDoc) => ({
        id: memberDoc.id,
        ...memberDoc.data(),
      }));

      onMembers(members);
    },
    (error) => {
      onError?.(error);
    }
  );
}
