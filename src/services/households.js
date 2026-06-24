import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc, writeBatch, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";

const HOUSEHOLDS_COLLECTION = "households";
const HOUSEHOLD_MEMBERS_COLLECTION = "householdMembers";
const INVITE_CODES_COLLECTION = "inviteCodes";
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

  const snapshot = await getDoc(doc(db, INVITE_CODES_COLLECTION, code));
  return snapshot.exists();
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
  const batch = writeBatch(db);

  batch.set(householdRef, {
    name,
    ownerId: userId,
    inviteCode,
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId), {
    uid: userId,
    userId,
    householdId,
    inviteCode,
    role: "owner",
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, INVITE_CODES_COLLECTION, inviteCode), {
    code: inviteCode,
    householdId,
    householdName: name,
    ownerId: userId,
    createdAt: serverTimestamp(),
  });

  batch.set(
    doc(db, USERS_COLLECTION, userId),
    {
      householdId,
      householdName: name,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await batch.commit();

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

export async function ensureInviteCodeLookup(householdId, household, currentUserId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!householdId || !household?.inviteCode || household.ownerId !== currentUserId) {
    return;
  }

  const inviteCodeRef = doc(db, INVITE_CODES_COLLECTION, household.inviteCode);
  const inviteCodeSnapshot = await getDoc(inviteCodeRef);

  if (inviteCodeSnapshot.exists()) {
    return;
  }

  await setDoc(inviteCodeRef, {
    code: household.inviteCode,
    householdId,
    householdName: household.name || "",
    ownerId: currentUserId,
    createdAt: serverTimestamp(),
  });
}

export async function joinHouseholdWithInviteCode(userId, inviteCode) {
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

  // No relation required for couple-focused households.

  const inviteCodeSnapshot = await getDoc(doc(db, INVITE_CODES_COLLECTION, code));

  if (!inviteCodeSnapshot.exists()) {
    throw new Error("Invite code not found. Please check and try again.");
  }

  const inviteCodeData = inviteCodeSnapshot.data();
  const householdId = inviteCodeData.householdId;
  const householdName = inviteCodeData.householdName || "";

  if (!householdId) {
    throw new Error("Invite code is not linked to a household.");
  }

  // Enforce maximum household size (2 members)
  const membersQuery = query(
    collection(db, HOUSEHOLD_MEMBERS_COLLECTION),
    where("householdId", "==", householdId)
  );
  const membersSnapshot = await getDocs(membersQuery);
  if (membersSnapshot.size >= 2) {
    throw new Error("This household already has two members.");
  }
  const batch = writeBatch(db);

  batch.set(
    doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId),
    {
      uid: userId,
      userId,
      householdId,
      inviteCode: code,
      role: "member",
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );

  batch.set(
    doc(db, USERS_COLLECTION, userId),
    {
      householdId,
      householdName,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await batch.commit();

  return {
    householdId,
    householdName,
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

  const currentUserMemberDoc = await getDoc(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, currentUserId));

  if (!currentUserMemberDoc.exists()) {
    throw new Error("Access denied.");
  }

  const currentUserMember = currentUserMemberDoc.data();

  if (currentUserMember.householdId !== householdId || currentUserMember.role !== "owner") {
    throw new Error("Only owners can remove members.");
  }

  const targetMemberDoc = await getDoc(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, memberUidToRemove));

  if (!targetMemberDoc.exists()) {
    throw new Error("Member not found.");
  }

  const targetMember = targetMemberDoc.data();

  if (targetMember.householdId !== householdId) {
    throw new Error("Member not found in this household.");
  }

  if (targetMember.role === "owner") {
    throw new Error("Cannot remove owners from the household.");
  }

  const batch = writeBatch(db);
  batch.delete(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, memberUidToRemove));
  batch.set(
    doc(db, USERS_COLLECTION, memberUidToRemove),
    {
      householdId: null,
      householdName: null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await batch.commit();
}

export async function leaveHousehold(userId, householdId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!userId || !householdId) {
    throw new Error("User ID and household ID are required.");
  }

  const userMemberDoc = await getDoc(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId));

  if (!userMemberDoc.exists()) {
    throw new Error("You are not a member of this household.");
  }

  const userMember = userMemberDoc.data();

  if (userMember.householdId !== householdId) {
    throw new Error("Household ID mismatch.");
  }

  if (userMember.role === "owner") {
    throw new Error("Owner cannot leave the household. Please transfer ownership or delete the household.");
  }

  const batch = writeBatch(db);
  batch.delete(doc(db, HOUSEHOLD_MEMBERS_COLLECTION, userId));
  batch.set(
    doc(db, USERS_COLLECTION, userId),
    {
      householdId: null,
      householdName: null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await batch.commit();
}
