import { useEffect, useRef, useState } from "react";

function EditExpenseModal({ expense, categories, onSave, onCancel }) {
  const [amount, setAmount] = useState(expense?.amount || "");
  const [note, setNote] = useState(expense?.note || "");
  const [category, setCategory] = useState(expense?.category || "Food");
  const [expenseDate, setExpenseDate] = useState(
    expense?.expenseDate
      ? typeof expense.expenseDate === "string"
        ? expense.expenseDate
        : expense.expenseDate.toISOString?.().split("T")[0] || new Date().toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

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

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      await onSave(expense.id, {
        amount: normalizedAmount,
        category: category.trim(),
        note: note.trim(),
        expenseDate,
      });
    } catch (error) {
      setErrorMessage(error.message || "Unable to update this expense right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden bg-slate-950/70 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onClick={onCancel}
    >
      <div
        ref={containerRef}
        className="w-full max-w-lg rounded-[1.75rem] border border-white/10 bg-slate-900 shadow-[0_30px_80px_rgba(2,6,23,0.45)] sm:rounded-[2rem]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-expense-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5 sm:px-8 sm:py-6">
          <h2 id="edit-expense-title" className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Edit expense
          </h2>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-slate-400 transition-all duration-200 hover:bg-white/10 hover:text-white"
            onClick={onCancel}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-8">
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
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((option) => (
                  <option key={option.name} value={option.name}>
                    {option.icon} {option.name}
                  </option>
                ))}
              </select>
            </label>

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
              <span className="mb-2 block text-sm font-medium text-slate-300">
                Note <span className="opacity-60">(Optional)</span>
              </span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out placeholder:text-slate-500 focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
                type="text"
                placeholder="What was this for?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>

            <div className="pt-2">
              <button
                className="w-full rounded-2xl bg-brand-600 px-4 py-4 font-semibold text-white shadow-[0_18px_40px_rgba(20,184,122,0.3)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-brand-500 hover:shadow-[0_22px_44px_rgba(20,184,122,0.35)] focus:outline-none focus:ring-4 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-brand-900 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:scale-100"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditExpenseModal;
