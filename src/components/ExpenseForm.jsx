import { useState } from "react";

const categoryOptions = ["Food", "Travel", "Rent", "Shopping"];

function ExpenseForm({ onSubmit }) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categoryOptions[0]);
  const [paidBy, setPaidBy] = useState("me");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      await onSubmit({
        amount: normalizedAmount,
        category: category.trim(),
        paidBy,
      });
      setAmount("");
      setCategory(categoryOptions[0]);
      setPaidBy("me");
    } catch (error) {
      setErrorMessage(error.message || "Unable to save this expense right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-panel backdrop-blur sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Add Expense</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Track a new household expense</h2>
        <p className="mt-2 text-sm text-slate-500">🧾 Keep shared spending clear for both of you.</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {errorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Amount</span>
          <input
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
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
          <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
          <select
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Paid by</span>
          <select
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
            value={paidBy}
            onChange={(event) => setPaidBy(event.target.value)}
          >
            <option value="me">Paid by Me</option>
            <option value="spouse">Paid by Spouse</option>
          </select>
        </label>

        <button
          className="w-full rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-brand-300"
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
