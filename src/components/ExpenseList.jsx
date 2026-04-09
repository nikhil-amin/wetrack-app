function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

function formatDate(timestamp) {
  const date =
    typeof timestamp?.toDate === "function" ? timestamp.toDate() : timestamp ? new Date(timestamp) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getPaidByLabel(expense, currentUserId) {
  if (expense.createdBy === currentUserId) {
    return "You";
  }

  return "Spouse";
}

function ExpenseList({ expenses, isLoading, errorMessage, currentUserId }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Live Feed</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">Household expenses</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">Real-time updates for everything added at home.</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
          {expenses.length} item{expenses.length === 1 ? "" : "s"}
        </span>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-8 text-center text-sm text-slate-400">
          Loading expenses...
        </div>
      ) : null}

      {!isLoading && !errorMessage && expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-8 text-center text-sm text-slate-400">
          No expenses yet. Add the first one to start tracking.
        </div>
      ) : null}

      {!isLoading && expenses.length > 0 ? (
        <div className="space-y-4">
          {expenses.map((expense) => (
            <article
              key={expense.id}
              className="rounded-3xl border border-white/10 bg-slate-950/55 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-500/30 hover:bg-slate-950/75"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-2xl font-bold tracking-tight text-white">{formatCurrency(expense.amount)}</p>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-[0.18em] text-brand-400">
                    {expense.category || "Uncategorized"}
                  </p>
                  <p className="mt-3 inline-flex rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                    {expense.paidBy === "spouse" ? "Paid by spouse" : "Paid by me"}
                  </p>
                </div>

                <div className="text-sm text-slate-400 sm:text-right">
                  <p className="font-semibold text-white">{getPaidByLabel(expense, currentUserId)}</p>
                  <p className="mt-1">{expense.userEmail || "Unknown user"}</p>
                  <p className="mt-1">{formatDate(expense.createdAt)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default ExpenseList;
