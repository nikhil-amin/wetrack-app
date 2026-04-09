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
          <span className="mb-2 block text-sm font-medium text-slate-300">Paid by</span>
          <select
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition-all duration-200 ease-out focus:border-brand-500 focus:bg-slate-950 focus:ring-4 focus:ring-brand-500/20"
            value={paidBy}
            onChange={(event) => setPaidBy(event.target.value)}
          >
            <option value="me">Paid by Me</option>
            <option value="spouse">Paid by Spouse</option>
          </select>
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
