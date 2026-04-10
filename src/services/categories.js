import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const CATEGORIES_COLLECTION = "categories";

export async function createCategory({ name, householdId, user }) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!user?.uid) {
    throw new Error("You need to be signed in to add a category.");
  }

  if (!householdId) {
    throw new Error("Household is missing.");
  }

  const trimmedName = name?.trim();

  if (!trimmedName) {
    throw new Error("Category name is required.");
  }

  return addDoc(collection(db, CATEGORIES_COLLECTION), {
    name: trimmedName,
    type: "custom",
    householdId,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToCustomCategories(householdId, onCategories, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!householdId) {
    onCategories?.([]);
    return () => {};
  }

  const categoriesQuery = query(
    collection(db, CATEGORIES_COLLECTION),
    where("householdId", "==", householdId)
  );

  return onSnapshot(
    categoriesQuery,
    (snapshot) => {
      const categories = snapshot.docs
        .map((categoryDoc) => ({
          id: categoryDoc.id,
          ...categoryDoc.data(),
        }))
        .filter((category) => category.type === "custom")
        .sort((firstCategory, secondCategory) => {
          const firstTime =
            typeof firstCategory.createdAt?.toMillis === "function" ? firstCategory.createdAt.toMillis() : 0;
          const secondTime =
            typeof secondCategory.createdAt?.toMillis === "function" ? secondCategory.createdAt.toMillis() : 0;

          return firstTime - secondTime;
        });

      onCategories(categories);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function updateCategory(categoryId, updates) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!categoryId) {
    throw new Error("Category is missing.");
  }

  const trimmedName = updates?.name?.trim();

  if (!trimmedName) {
    throw new Error("Category name is required.");
  }

  await setDoc(
    doc(db, CATEGORIES_COLLECTION, categoryId),
    {
      name: trimmedName,
    },
    { merge: true }
  );
}

export async function deleteCategory(categoryId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!categoryId) {
    throw new Error("Category is missing.");
  }

  await deleteDoc(doc(db, CATEGORIES_COLLECTION, categoryId));
}
