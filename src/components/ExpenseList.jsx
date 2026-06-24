import { getExpenseCreatorDetails, getPaidByDetails } from "../utils/expensePerspective";
import { DEFAULT_AVATAR } from "../services/users";
import { getCategoryIcon as getSharedCategoryIcon } from "../constants/categories";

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

function getEffectiveDate(expense) {
  return expense?.expenseDate || expense?.createdAt;
}

function getCategoryIcon(category) {
  switch (category) {
    case "Food":
      return "🍔";
    case "Travel":
      return "✈️";
    case "Shopping":
      return "🛒";
    case "Rent":
      return "🏠";
    default:
      return "💸";
  }
}

function ExpenseList({ expenses, isLoading, errorMessage, currentUserId, profilesByUserId, onEditClick, onDeleteClick }) {
  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Live Feed</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Household expenses</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">Real-time updates for everything added at home.</p>
        </div>
        <span className="inline-flex w-fit rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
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
          {expenses
            .sort((a, b) => {
              const dateA = getEffectiveDate(a);
              const dateB = getEffectiveDate(b);

              const timeA = typeof dateA?.toDate === "function" ? dateA.toDate().getTime() : new Date(dateA).getTime();
              const timeB = typeof dateB?.toDate === "function" ? dateB.toDate().getTime() : new Date(dateB).getTime();

              return timeB - timeA;
            })
            .map((expense) => {
              const payer = getPaidByDetails(expense, currentUserId, profilesByUserId?.[expense.paidByUserId]);
              const creator = getExpenseCreatorDetails(expense, profilesByUserId?.[expense.createdBy]);

              return (
                <article
                  key={expense.id}
                  className="group rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5 shadow-[0_20px_50px_rgba(2,6,23,0.28)] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-brand-500/30 hover:bg-slate-950/80 hover:shadow-[0_26px_60px_rgba(2,6,23,0.38)]"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-xl shadow-inner shadow-black/10 sm:h-14 sm:w-14 sm:text-2xl">
                      {getSharedCategoryIcon(expense.category)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold tracking-tight text-white sm:text-lg">{expense.category || "Uncategorized"}</p>
                      {expense.note && (
                        <p className="mt-1 text-xs text-slate-500">{expense.note}</p>
                      )}
                      <p className="mt-1 text-sm text-slate-400">Paid by {payer.label}</p>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        <span className="text-base leading-none">{creator.avatar || DEFAULT_AVATAR}</span>
                        <span>{creator.name || creator.email || "Unknown user"}</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right min-w-[120px] sm:min-w-[140px]">
                      <p className="text-base font-bold tracking-tight text-white sm:text-xl">{formatCurrency(expense.amount)}</p>
                      <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                        {formatDate(getEffectiveDate(expense))}
                      </p>
                      {(onEditClick || onDeleteClick) ? (
                        <div className="mt-3 flex flex-col items-end justify-end gap-3 text-sm sm:flex-row sm:gap-2 sm:text-xs font-semibold">
                          {onEditClick ? (
                            <button
                              type="button"
                              onClick={() => onEditClick(expense)}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-brand-500/0 bg-brand-500/10 px-4 py-3 text-brand-500 transition-all hover:border-brand-500/20 hover:bg-brand-500/15 hover:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                            >
                              <span>✏️</span> Edit
                            </button>
                          ) : null}
                          {onDeleteClick ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm("Are you sure you want to delete this expense?")) {
                                  onDeleteClick(expense.id);
                                }
                              }}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-rose-500/0 bg-rose-500/10 px-4 py-3 text-rose-300 transition-all hover:border-rose-500/20 hover:bg-rose-500/15 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                            >
                              <span>🗑️</span> Delete
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
        </div>
      ) : null}
    </section>
  );
}

export default ExpenseList;
