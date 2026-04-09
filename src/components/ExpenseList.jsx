function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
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
    <section className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-panel backdrop-blur sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Live Feed</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Household expenses</h2>
          <p className="mt-2 text-sm text-slate-500">📋 Real-time updates for everything added at home.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          {expenses.length} item{expenses.length === 1 ? "" : "s"}
        </span>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          Loading expenses...
        </div>
      ) : null}

      {!isLoading && !errorMessage && expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          No expenses yet. Add the first one to start tracking.
        </div>
      ) : null}

      {!isLoading && expenses.length > 0 ? (
        <div className="space-y-4">
          {expenses.map((expense) => (
            <article
              key={expense.id}
              className="rounded-3xl border border-slate-200 bg-slate-50/80 p-5 transition hover:border-brand-200 hover:bg-white"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-slate-950">
                    {formatCurrency(expense.amount)}
                  </p>
                  <p className="mt-1 text-sm font-medium uppercase tracking-[0.18em] text-brand-700">
                    {expense.category || "Uncategorized"}
                  </p>
                  <p className="mt-3 inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                    {expense.paidBy === "spouse" ? "💳 Paid by spouse" : "💳 Paid by me"}
                  </p>
                </div>

                <div className="text-sm text-slate-500 sm:text-right">
                  <p className="font-medium text-slate-700">{getPaidByLabel(expense, currentUserId)}</p>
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
