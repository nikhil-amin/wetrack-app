import { useEffect, useRef, useState } from "react";
import { DEFAULT_CATEGORY_NAME } from "../constants/categories";

const ADD_CATEGORY_OPTION = "__add_category__";

function ExpenseForm({
  onSubmit,
  onAddCategory,
  categories,
  currentUser,
  currentUserProfile,
  partnerMember,
  partnerProfile,
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORY_NAME);
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split("T")[0]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [paidByUserId, setPaidByUserId] = useState(currentUser?.uid || "");
  const [errorMessage, setErrorMessage] = useState("");
  const [categoryErrorMessage, setCategoryErrorMessage] = useState("");
  const [isCategoryFormVisible, setIsCategoryFormVisible] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const newCategoryInputRef = useRef(null);

  useEffect(() => {
    setCategory((currentCategory) =>
      categories?.some((option) => option.name === currentCategory) ? currentCategory : DEFAULT_CATEGORY_NAME
    );
  }, [categories]);

  useEffect(() => {
    if (isCategoryFormVisible) {
      newCategoryInputRef.current?.focus();
    }
  }, [isCategoryFormVisible]);

  useEffect(() => {
    setPaidByUserId((currentValue) => {
      if (currentValue && (currentValue === currentUser?.uid || currentValue === partnerMember?.uid)) {
        return currentValue;
      }

      return currentUser?.uid || "";
    });
  }, [currentUser?.uid, partnerMember?.uid]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedAmount = Number(amount);

    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      setErrorMessage("Please enter a valid amount greater than zero.");
      return;
    }

    if (!category.trim()) {
      setErrorMessage("Please enter a category.");
      return;
    }

    const payer =
      paidByUserId === currentUser?.uid
        ? { uid: currentUser?.uid || "", email: currentUser?.email || "" }
        : partnerMember?.uid === paidByUserId
          ? { uid: partnerMember.uid, email: partnerMember.email || "" }
          : null;

    if (!payer) {
      setErrorMessage("Ask your partner to log in once before selecting them as the payer.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      await onSubmit({
        amount: normalizedAmount,
        category: category.trim(),
        note: note.trim(),
        expenseDate,
        paidBy: payer,
      });
      setAmount("");
      setNote("");
      setCategory(DEFAULT_CATEGORY_NAME);
      setExpenseDate(new Date().toISOString().split("T")[0]);
      setPaidByUserId(currentUser?.uid || "");
    } catch (error) {
      setErrorMessage(error.message || "Unable to save this expense right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = async () => {
    const trimmedName = newCategoryName.trim();

    if (!trimmedName) {
      setCategoryErrorMessage("Please enter a category name.");
      return;
    }

    if (categories?.some((option) => option.name.toLowerCase() === trimmedName.toLowerCase())) {
      setCategoryErrorMessage("This category already exists.");
      return;
    }

    try {
      setIsAddingCategory(true);
      setCategoryErrorMessage("");
      await onAddCategory(trimmedName);
      setCategory(trimmedName);
      setNewCategoryName("");
      setIsCategoryFormVisible(false);
    } catch (error) {
      setCategoryErrorMessage(error.message || "Unable to add this category right now.");
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleCategoryChange = (event) => {
    const selectedValue = event.target.value;

    if (selectedValue === ADD_CATEGORY_OPTION) {
      setIsCategoryFormVisible(true);
      setCategoryErrorMessage("");
      return;
    }

    setIsCategoryFormVisible(false);
    setCategoryErrorMessage("");
    setCategory(selectedValue);
  };

  const handleCategoryInputKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddCategory();
    }

    if (event.key === "Escape") {
      setIsCategoryFormVisible(false);
      setNewCategoryName("");
      setCategoryErrorMessage("");
    }
  };

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Add Expense</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Track a new household expense</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">Keep shared spending clear for both of you.</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {errorMessage ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {errorMessage}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">Amount</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            type="number"
            min="0"
            step="0.01"
            placeholder="120.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">Category</span>
          <select
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            value={category}
            onChange={handleCategoryChange}
          >
            {categories.map((option) => (
              <option key={option.name} value={option.name}>
                {option.icon} {option.name}
              </option>
            ))}
            <option value={ADD_CATEGORY_OPTION}>+ Add Category</option>
          </select>
        </label>

        {isCategoryFormVisible ? (
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 transition-all duration-200 ease-out">
            <p className="text-sm font-medium text-slate-300">New category</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                ref={newCategoryInputRef}
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition-all duration-200 ease-out placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
                type="text"
                placeholder="e.g. Pet care"
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                onKeyDown={handleCategoryInputKeyDown}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  className="min-h-[44px] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-medium text-white transition-all duration-200 ease-out hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                  type="button"
                  disabled={isAddingCategory}
                  onClick={handleAddCategory}
                >
                  {isAddingCategory ? "Adding..." : "Save"}
                </button>
                <button
                  className="min-h-[44px] rounded-2xl border border-white/10 bg-transparent px-4 py-3 font-medium text-slate-300 transition-all duration-200 ease-out hover:bg-white/5 focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                  type="button"
                  onClick={() => {
                    setIsCategoryFormVisible(false);
                    setNewCategoryName("");
                    setCategoryErrorMessage("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
            {categoryErrorMessage ? <p className="mt-2 text-sm text-rose-300">{categoryErrorMessage}</p> : null}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">Expense Date</span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            type="date"
            value={expenseDate}
            onChange={(event) => setExpenseDate(event.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">Note <span className="opacity-60">(Optional)</span></span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            type="text"
            placeholder="What was this for?"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">Paid by</span>
          <select
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            value={paidByUserId}
            onChange={(event) => setPaidByUserId(event.target.value)}
          >
            <option value={currentUser?.uid || ""}>
              {currentUserProfile?.name
                ? `You (${currentUserProfile.name})`
                : currentUser?.email
                  ? `You (${currentUser.email})`
                  : "You"}
            </option>
            {partnerMember || partnerProfile ? (
              <option value={partnerProfile?.uid || partnerMember?.uid || ""}>
                {partnerProfile?.name
                  ? `Partner (${partnerProfile.name})`
                  : partnerMember?.email
                    ? `Partner (${partnerMember.email})`
                    : "Partner"}
              </option>
            ) : null}
          </select>
          {!partnerMember ? (
            <p className="mt-2 text-xs text-slate-400">
              Your partner will appear here after they log in once with their own account.
            </p>
          ) : null}
        </label>

        <button
          className="w-full rounded-2xl bg-brand-600 px-4 py-4 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : "Add Expense"}
        </button>
      </form>
    </section>
  );
}

export default ExpenseForm;
