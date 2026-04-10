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

const HOUSEHOLD_ID = "wetrack-home";
const EXPENSES_COLLECTION = "expenses";

export async function createExpense({ amount, category, note, expenseDate, paidBy, user }) {
  if (!db) {
    throw new Error("Firestore is not configured.");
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
    householdId: HOUSEHOLD_ID,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToExpenses(onExpenses, onError) {
  if (!db) {
    onError?.(new Error("Firestore is not configured."));
    return () => {};
  }

  const expensesQuery = query(
    collection(db, EXPENSES_COLLECTION),
    where("householdId", "==", HOUSEHOLD_ID),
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

  const docRef = doc(db, EXPENSES_COLLECTION, expenseId);
  return deleteDoc(docRef);
}

export { HOUSEHOLD_ID };
