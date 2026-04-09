import { useEffect, useState } from "react";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import { useAuth } from "../hooks/useAuth";
import { createExpense, subscribeToExpenses } from "../services/expenses";

function DashboardPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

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
    <div className="grid w-full gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-panel backdrop-blur sm:p-10 lg:col-span-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Dashboard</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
          Welcome back{user?.email ? `, ${user.email}` : ""}.
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Track shared household spending in real time and keep one clean source of truth for the home.
        </p>
        <p className="mt-6 inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          Household: wetrack-home
        </p>
      </section>

      <ExpenseForm onSubmit={handleAddExpense} />
      <ExpenseList expenses={expenses} isLoading={isLoading} errorMessage={errorMessage} />
    </div>
  );
}

export default DashboardPage;
