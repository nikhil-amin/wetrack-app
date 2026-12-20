import { get, mutate, subscribe } from "./api";

export async function createCategory({ name, householdId, user }) {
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

  return mutate("/api/household/categories", { method: "POST", body: { name: trimmedName } });
}

export function subscribeToCustomCategories(householdId, onCategories, onError) {
  if (!householdId) {
    onCategories?.([]);
    return () => {};
  }

  return subscribe(get("/api/household/categories"), onCategories, onError, { whenMissing: [] });
}

export async function updateCategory(categoryId, updates) {
  if (!categoryId) {
    throw new Error("Category is missing.");
  }

  const trimmedName = updates?.name?.trim();

  if (!trimmedName) {
    throw new Error("Category name is required.");
  }

  await mutate(`/api/household/categories/${encodeURIComponent(categoryId)}`, {
    method: "PATCH",
    body: { name: trimmedName },
  });
}

export async function deleteCategory(categoryId) {
  if (!categoryId) {
    throw new Error("Category is missing.");
  }

  await mutate(`/api/household/categories/${encodeURIComponent(categoryId)}`, { method: "DELETE" });
}
