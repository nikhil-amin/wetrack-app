import { useEffect, useState } from "react";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import { useAuth } from "../hooks/useAuth";
import { createExpense, subscribeToExpenses } from "../services/expenses";

function isCurrentMonth(timestamp) {
  const date =
    typeof timestamp?.toDate === "function" ? timestamp.toDate() : timestamp ? new Date(timestamp) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return false;
  }

  const now = new Date();

  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

function formatSettlementCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

const summaryCards = [
  {
    key: "total",
    label: "Total Spent",
    icon: "◌",
    accent: "border-white/10 bg-slate-950/55",
  },
  {
    key: "me",
    label: "You Paid",
    icon: "↑",
    accent: "border-brand-500/20 bg-brand-500/10",
  },
  {
    key: "spouse",
    label: "Spouse Paid",
    icon: "◇",
    accent: "border-cyan-500/20 bg-cyan-500/10",
  },
];

function DashboardPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const currentMonthExpenses = expenses.filter((expense) => isCurrentMonth(expense.createdAt));
  const totalSpent = currentMonthExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const paidByMe = currentMonthExpenses.reduce(
    (sum, expense) => (expense.paidBy === "me" ? sum + Number(expense.amount || 0) : sum),
    0
  );
  const paidBySpouse = currentMonthExpenses.reduce(
    (sum, expense) => (expense.paidBy === "spouse" ? sum + Number(expense.amount || 0) : sum),
    0
  );
  const equalShare = totalSpent / 2;
  const balanceAmount = Math.abs(paidByMe - equalShare);

  let settlementMessage = "All settled";
  let settlementTone = "bg-emerald-500/10 text-emerald-200 border-emerald-500/20";

  if (paidByMe > equalShare) {
    settlementMessage = `Spouse owes you ${formatSettlementCurrency(balanceAmount)}`;
    settlementTone = "bg-brand-500/10 text-brand-100 border-brand-500/20";
  } else if (paidBySpouse > equalShare) {
    settlementMessage = `You owe spouse ${formatSettlementCurrency(balanceAmount)}`;
    settlementTone = "bg-amber-500/10 text-amber-100 border-amber-500/20";
  }

  useEffect(() => {
    const unsubscribe = subscribeToExpenses(
      (nextExpenses) => {
        setExpenses(nextExpenses);
        setIsLoading(false);
        setErrorMessage("");
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load expenses right now.");
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const handleAddExpense = async (expenseInput) => {
    if (!user) {
      throw new Error("You need to be signed in to add an expense.");
    }

    await createExpense({
      ...expenseInput,
      user,
    });
  };

  const summaryValues = {
    total: formatCurrency(totalSpent),
    me: formatCurrency(paidByMe),
    spouse: formatCurrency(paidBySpouse),
  };

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-8 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:p-10 lg:col-span-2">
        <div className="flex flex-col gap-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Dashboard</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Welcome back{user?.email ? `, ${user.email}` : ""}.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
              Track shared household spending in real time and keep one clean source of truth for the home.
            </p>
            <p className="mt-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              Household: wetrack-home
            </p>
          </div>

          <div>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Summary</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">Monthly overview</h2>
              </div>
              <p className="text-sm text-slate-400">Fintech-style snapshot for this month</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {summaryCards.map((card) => (
                <article
                  key={card.key}
                  className={`rounded-[1.75rem] border p-5 shadow-[0_16px_44px_rgba(2,6,23,0.35)] transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_22px_54px_rgba(2,6,23,0.45)] ${card.accent}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">{card.label}</p>
                      <p className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-[2rem]">
                        {summaryValues[card.key]}
                      </p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-xl font-bold text-white">
                      {card.icon}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:p-8 lg:col-span-2">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Settlement</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">Who owes whom</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">A simple split of total spending between you and your spouse.</p>
        </div>

        <div className={`rounded-3xl border px-5 py-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(2,6,23,0.32)] ${settlementTone}`}>
          <p className="text-sm font-semibold uppercase tracking-[0.18em]">Current balance</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{settlementMessage}</p>
          <p className="mt-2 text-sm opacity-80">Split target per person: {formatSettlementCurrency(equalShare)}</p>
        </div>
      </section>

      <ExpenseForm onSubmit={handleAddExpense} />
      <ExpenseList
        expenses={expenses}
        isLoading={isLoading}
        errorMessage={errorMessage}
        currentUserId={user?.uid}
      />
    </div>
  );
}

export default DashboardPage;
