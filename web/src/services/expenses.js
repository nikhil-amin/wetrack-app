import { get, mutate, subscribe } from "./api";

export async function createExpense({ amount, category, note, expenseDate, paidBy, householdId }) {
  if (!householdId) {
    throw new Error("Household ID is missing.");
  }

  if (!paidBy?.uid) {
    throw new Error("Select who paid for this expense.");
  }

  return mutate("/api/household/expenses", {
    method: "POST",
    body: {
      amount: Number(amount),
      category: category.trim(),
      note: note?.trim() || "",
      expenseDate: expenseDate || undefined,
      paidByUserId: paidBy.uid,
    },
  });
}

export function subscribeToExpenses(householdId, onExpenses, onError) {
  if (!householdId) {
    onExpenses?.([]);
    return () => {};
  }

  return subscribe(get("/api/household/expenses"), onExpenses, onError, { whenMissing: [] });
}

export async function updateExpense(expenseId, { amount, category, note, expenseDate }) {
  if (!expenseId) {
    throw new Error("Expense ID is required.");
  }

  return mutate(`/api/household/expenses/${encodeURIComponent(expenseId)}`, {
    method: "PATCH",
    body: {
      amount: Number(amount),
      category: category.trim(),
      note: note?.trim() || "",
      expenseDate: expenseDate || undefined,
    },
  });
}

export async function deleteExpense(expenseId) {
  if (!expenseId) {
    throw new Error("Expense ID is required.");
  }

  await mutate(`/api/household/expenses/${encodeURIComponent(expenseId)}`, { method: "DELETE" });
}
