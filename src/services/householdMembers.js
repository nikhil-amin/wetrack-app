import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db } from "./firebase";
import { HOUSEHOLD_ID } from "./expenses";

const HOUSEHOLD_MEMBERS_COLLECTION = "householdMembers";

export async function syncHouseholdMember(user) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!user?.uid) {
    return;
  }

  await setDoc(
    doc(db, HOUSEHOLD_MEMBERS_COLLECTION, user.uid),
    {
      householdId: HOUSEHOLD_ID,
      uid: user.uid,
      email: user.email || "",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeToHouseholdMembers(onMembers, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  const membersQuery = query(
    collection(db, HOUSEHOLD_MEMBERS_COLLECTION),
    where("householdId", "==", HOUSEHOLD_ID)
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
