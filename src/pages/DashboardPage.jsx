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

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-8 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:p-10 lg:col-span-2">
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
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-slate-900/75 p-6 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:p-8 lg:col-span-2">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Monthly Summary</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">This month at a glance</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">A simple split of total spending between you and your spouse.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-3xl border border-white/10 bg-slate-950/55 p-5">
            <p className="text-sm font-medium text-slate-400">Total spent</p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-white">{formatCurrency(totalSpent)}</p>
          </article>
          <article className="rounded-3xl border border-brand-500/20 bg-brand-500/10 p-5">
            <p className="text-sm font-medium text-brand-300">Paid by me</p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-white">{formatCurrency(paidByMe)}</p>
          </article>
          <article className="rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-5">
            <p className="text-sm font-medium text-cyan-300">Paid by spouse</p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-white">{formatCurrency(paidBySpouse)}</p>
          </article>
        </div>

        <div className={`mt-6 rounded-3xl border px-5 py-4 ${settlementTone}`}>
          <p className="text-sm font-semibold uppercase tracking-[0.18em]">Who owes whom</p>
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
