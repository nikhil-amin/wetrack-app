import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const EXPENSES_COLLECTION = "expenses";

export async function createExpense({ amount, category, note, expenseDate, paidBy, user, householdId }) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!householdId) {
    throw new Error("Household ID is missing.");
  }

  if (!paidBy?.uid) {
    throw new Error("Select who paid for this expense.");
  }

  return addDoc(collection(db, EXPENSES_COLLECTION), {
    amount: Number(amount),
    category: category.trim(),
    note: note?.trim() || "",
    expenseDate: expenseDate || new Date().toISOString().split("T")[0],
    paidByUserId: paidBy.uid,
    paidByUserEmail: paidBy.email || "",
    createdBy: user.uid,
    createdByEmail: user.email || "",
    householdId,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToExpenses(householdId, onExpenses, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  if (!householdId) {
    onExpenses?.([]);
    return () => {};
  }

  const expensesQuery = query(
    collection(db, EXPENSES_COLLECTION),
    where("householdId", "==", householdId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    expensesQuery,
    (snapshot) => {
      const expenses = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      onExpenses(expenses);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function updateExpense(expenseId, { amount, category, note, expenseDate }) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!expenseId) {
    throw new Error("Expense ID is required.");
  }

  const docRef = doc(db, EXPENSES_COLLECTION, expenseId);
  return updateDoc(docRef, {
    amount: Number(amount),
    category: category.trim(),
    note: note?.trim() || "",
    expenseDate: expenseDate || new Date().toISOString().split("T")[0],
  });
}

export async function deleteExpense(expenseId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  if (!expenseId) {
    throw new Error("Expense ID is required.");
  }

  const docRef = doc(db, EXPENSES_COLLECTION, expenseId);
  return deleteDoc(docRef);
}
