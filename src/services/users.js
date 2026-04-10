import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db } from "./firebase";

const USERS_COLLECTION = "users";
const DEFAULT_AVATAR = "🧑";
const HOUSEHOLD_ID = "wetrack-home";

export async function createUserProfile(user, profileInput) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!user?.uid) {
    throw new Error("User is missing.");
  }

  const name = profileInput?.name?.trim();

  if (!name) {
    throw new Error("Name is required.");
  }

  await setDoc(doc(db, USERS_COLLECTION, user.uid), {
    uid: user.uid,
    name,
    email: user.email || "",
    avatar: profileInput?.avatar || DEFAULT_AVATAR,
    householdId: HOUSEHOLD_ID,
    updatedAt: serverTimestamp(),
  });
}

export function subscribeToUserProfile(uid, onProfile, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!uid) {
    onProfile?.(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, USERS_COLLECTION, uid),
    (snapshot) => {
      onProfile(snapshot.exists() ? snapshot.data() : null);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeToHouseholdProfiles(householdId, onProfiles, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!householdId) {
    onProfiles?.([]);
    return () => {};
  }

  const profilesQuery = query(collection(db, USERS_COLLECTION), where("householdId", "==", householdId));

  return onSnapshot(
    profilesQuery,
    (snapshot) => {
      const profiles = snapshot.docs.map((profileDoc) => ({
        id: profileDoc.id,
        ...profileDoc.data(),
      }));

      onProfiles(profiles);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function updateUserProfile(uid, updates) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!uid) {
    throw new Error("User is missing.");
  }

  const nextUpdates = {
    updatedAt: serverTimestamp(),
  };

  if (typeof updates?.name === "string") {
    const trimmedName = updates.name.trim();

    if (!trimmedName) {
      throw new Error("Name is required.");
    }

    nextUpdates.name = trimmedName;
  }

  if (typeof updates?.avatar === "string") {
    nextUpdates.avatar = updates.avatar || DEFAULT_AVATAR;
  }

  await setDoc(doc(db, USERS_COLLECTION, uid), nextUpdates, { merge: true });
}

export { DEFAULT_AVATAR, HOUSEHOLD_ID };
