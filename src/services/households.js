import { collection, doc, setDoc, serverTimestamp, query, where, getDocs, onSnapshot, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";

const HOUSEHOLDS_COLLECTION = "households";
const HOUSEHOLD_MEMBERS_COLLECTION = "householdMembers";
const USERS_COLLECTION = "users";
const INVITE_CODE_LENGTH = 6;
const INVITE_CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const MAX_RETRIES = 10;

function generateRandomCode() {
  let code = "";
  for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
    code += INVITE_CODE_CHARS.charAt(Math.floor(Math.random() * INVITE_CODE_CHARS.length));
  }
  return code;
}

async function isInviteCodeExists(code) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  const householdsQuery = query(
    collection(db, HOUSEHOLDS_COLLECTION),
    where("inviteCode", "==", code)
  );

  const snapshot = await getDocs(householdsQuery);
  return !snapshot.empty;
}

async function generateUniqueInviteCode() {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const code = generateRandomCode();
    const exists = await isInviteCodeExists(code);

    if (!exists) {
      return code;
    }
  }

  throw new Error("Failed to generate unique invite code after multiple attempts.");
}

export async function createHousehold(userId, householdName) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!userId) {
    throw new Error("User ID is required.");
  }

  const name = householdName?.trim();
  if (!name) {
    throw new Error("Household name is required.");
  }

  const inviteCode = await generateUniqueInviteCode();
  const householdRef = doc(collection(db, HOUSEHOLDS_COLLECTION));
  const householdId = householdRef.id;

  // Create household document
  await setDoc(householdRef, {
    name,
    ownerId: userId,
    inviteCode,
    createdAt: serverTimestamp(),
  });

  // Create household member entry (owner)
  await setDoc(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId), {
    userId,
    householdId,
    role: "owner",
    relation: "self",
    createdAt: serverTimestamp(),
  });

  // Update user profile with householdId and householdName
  await setDoc(
    doc(db, USERS_COLLECTION, userId),
    {
      householdId,
      householdName: name,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return {
    householdId,
    inviteCode,
  };
}

export async function updateUserWithHouseholdId(userId, householdId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!userId || !householdId) {
    throw new Error("User ID and Household ID are required.");
  }

  const userRef = doc(db, USERS_COLLECTION, userId);
  await setDoc(
    userRef,
    {
      householdId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function subscribeToHouseholdDetails(householdId, onHousehold, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!householdId) {
    onHousehold?.(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, HOUSEHOLDS_COLLECTION, householdId),
    (snapshot) => {
      onHousehold(snapshot.exists() ? snapshot.data() : null);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function joinHouseholdWithInviteCode(userId, inviteCode, relation) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!userId) {
    throw new Error("User ID is required.");
  }

  const code = inviteCode?.trim().toUpperCase();
  if (!code || code.length !== 6) {
    throw new Error("Invalid invite code format.");
  }

  if (!relation?.trim()) {
    throw new Error("Relation is required.");
  }

  // Find household by invite code
  const householdsQuery = query(
    collection(db, HOUSEHOLDS_COLLECTION),
    where("inviteCode", "==", code)
  );

  const snapshot = await getDocs(householdsQuery);

  if (snapshot.empty) {
    throw new Error("Invite code not found. Please check and try again.");
  }

  const householdDoc = snapshot.docs[0];
  const householdId = householdDoc.id;
  const householdData = householdDoc.data();

  // Create household member entry
  await setDoc(
    doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId),
    {
      userId,
      householdId,
      role: "member",
      relation: relation.trim(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );

  // Update user profile with householdId and householdName
  await setDoc(
    doc(db, USERS_COLLECTION, userId),
    {
      householdId,
      householdName: householdData.name,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return {
    householdId,
    householdName: householdData.name,
  };
}

export async function removeMemberFromHousehold(currentUserId, memberUidToRemove, householdId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!currentUserId || !memberUidToRemove || !householdId) {
    throw new Error("Current user ID, member ID, and household ID are required.");
  }

  if (currentUserId === memberUidToRemove) {
    throw new Error("Cannot remove yourself.");
  }

  // Verify current user is owner
  const currentUserMemberDoc = await getDocs(
    query(
      collection(db, HOUSEHOLD_MEMBERS_COLLECTION),
      where("uid", "==", currentUserId),
      where("householdId", "==", householdId)
    )
  );

  if (currentUserMemberDoc.empty) {
    throw new Error("Access denied.");
  }

  const currentUserMember = currentUserMemberDoc.docs[0].data();

  if (currentUserMember.role !== "owner") {
    throw new Error("Only owners can remove members.");
  }

  // Verify target member is not owner
  const targetMemberDoc = await getDocs(
    query(
      collection(db, HOUSEHOLD_MEMBERS_COLLECTION),
      where("uid", "==", memberUidToRemove),
      where("householdId", "==", householdId)
    )
  );

  if (targetMemberDoc.empty) {
    throw new Error("Member not found.");
  }

  const targetMember = targetMemberDoc.docs[0].data();

  if (targetMember.role === "owner") {
    throw new Error("Cannot remove owners from the household.");
  }

  // Delete from householdMembers
  await deleteDoc(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, memberUidToRemove));

  // Remove householdId from user document
  await setDoc(
    doc(db, USERS_COLLECTION, memberUidToRemove),
    {
      householdId: null,
      householdName: null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
