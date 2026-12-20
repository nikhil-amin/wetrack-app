import { useEffect, useRef, useState } from "react";
import { deleteCategory, subscribeToCustomCategories, updateCategory } from "../services/categories";

function CategoryManager({ householdId }) {
  const [categories, setCategories] = useState([]);
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [editingName, setEditingName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeActionId, setActiveActionId] = useState("");
  const editInputRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeToCustomCategories(
      householdId,
      (nextCategories) => {
        setCategories(nextCategories);
        setErrorMessage("");
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load categories right now.");
      }
    );

    return unsubscribe;
  }, [householdId]);

  useEffect(() => {
    if (editingCategoryId) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [editingCategoryId]);

  const handleStartEdit = (category) => {
    setEditingCategoryId(category.id);
    setEditingName(category.name || "");
    setErrorMessage("");
  };

  const handleCancelEdit = () => {
    setEditingCategoryId("");
    setEditingName("");
    setErrorMessage("");
  };

  const handleSaveEdit = async (categoryId) => {
    const trimmedName = editingName.trim();

    if (!trimmedName) {
      setErrorMessage("Category name is required.");
      return;
    }

    if (
      categories.some(
        (category) => category.id !== categoryId && category.name?.toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      setErrorMessage("A category with this name already exists.");
      return;
    }

    try {
      setActiveActionId(categoryId);
      setErrorMessage("");
      await updateCategory(categoryId, { name: trimmedName });
      setEditingCategoryId("");
      setEditingName("");
    } catch (error) {
      setErrorMessage(error.message || "Unable to update this category right now.");
    } finally {
      setActiveActionId("");
    }
  };

  const handleDelete = async (category) => {
    const shouldDelete = window.confirm(
      `Delete "${category.name}"?\n\nExisting expenses with this category will keep their saved category name.`
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setActiveActionId(category.id);
      setErrorMessage("");
      await deleteCategory(category.id);

      if (editingCategoryId === category.id) {
        setEditingCategoryId("");
        setEditingName("");
      }
    } catch (error) {
      setErrorMessage(error.message || "Unable to delete this category right now.");
    } finally {
      setActiveActionId("");
    }
  };

  const handleEditInputKeyDown = (event, categoryId) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSaveEdit(categoryId);
    }

    if (event.key === "Escape") {
      handleCancelEdit();
    }
  };

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Manage Categories</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Custom categories</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">Only household-specific custom categories are listed here.</p>
      </div>

      {errorMessage ? (
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMessage}
        </div>
      ) : null}

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-8 text-center text-sm text-slate-400">
          No custom categories yet.
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((category) => {
            const isEditing = editingCategoryId === category.id;
            const isBusy = activeActionId === category.id;

            return (
              <article
                key={category.id}
                className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 transition-all duration-200 ease-out"
              >
                {isEditing ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      ref={isEditing ? editInputRef : null}
                      className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition-all duration-200 ease-out placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
                      type="text"
                      value={editingName}
                      onChange={(event) => setEditingName(event.target.value)}
                      onKeyDown={(event) => handleEditInputKeyDown(event, category.id)}
                    />
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-medium text-white transition-all duration-200 ease-out hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveEdit(category.id)}
                      >
                        {isBusy ? "Saving..." : "Save"}
                      </button>
                      <button
                        className="rounded-2xl border border-white/10 bg-transparent px-4 py-3 font-medium text-slate-300 transition-all duration-200 ease-out hover:bg-white/5 focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                        type="button"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-base font-semibold text-white">{category.name}</p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-all duration-200 ease-out hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStartEdit(category)}
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-100 transition-all duration-200 ease-out hover:bg-rose-500/20 focus:outline-none focus:ring-4 focus:ring-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(category)}
                      >
                        {isBusy ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CategoryManager;
