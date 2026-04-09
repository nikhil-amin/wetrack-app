import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const HOUSEHOLD_ID = "wetrack-home";
const EXPENSES_COLLECTION = "expenses";

export async function createExpense({ amount, category, paidBy, user }) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  return addDoc(collection(db, EXPENSES_COLLECTION), {
    amount: Number(amount),
    category: category.trim(),
    paidBy,
    createdBy: user.uid,
    userEmail: user.email || "",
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
      const expenses = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      onExpenses(expenses);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export { HOUSEHOLD_ID };
