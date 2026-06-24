import { useEffect, useState } from "react";
import CategoryManager from "../components/CategoryManager";
import HouseholdHeader from "../components/HouseholdHeader";
import HouseholdSetupModal from "../components/HouseholdSetupModal";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseChart from "../components/ExpenseChart";
import ExpenseList from "../components/ExpenseList";
import EditExpenseModal from "../components/EditExpenseModal";
import { useAuth } from "../hooks/useAuth";
import { mergeCategories } from "../constants/categories";
import { createCategory, subscribeToCustomCategories } from "../services/categories";
import { createExpense, subscribeToExpenses, updateExpense, deleteExpense } from "../services/expenses";
import { subscribeToHouseholdMembers, syncHouseholdMember } from "../services/householdMembers";
import { subscribeToUserProfile, subscribeToHouseholdProfiles } from "../services/users";
import { ensureInviteCodeLookup, subscribeToHouseholdDetails } from "../services/households";
import { didCurrentUserPay } from "../utils/expensePerspective";

function getEffectiveDate(expense) {
  let timestamp = expense?.expenseDate || expense?.createdAt;

  const date =
    typeof timestamp?.toDate === "function" ? timestamp.toDate() : timestamp ? new Date(timestamp) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function isCurrentMonth(expense) {
  const date = getEffectiveDate(expense);

  if (!date) {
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

function getTopCategory(expenses) {
  const totals = expenses.reduce((result, expense) => {
    const category = expense.category || "Uncategorized";
    result[category] = (result[category] || 0) + Number(expense.amount || 0);
    return result;
  }, {});

  return Object.entries(totals).reduce(
    (highest, [category, amount]) => {
      if (amount > highest.amount) {
        return { category, amount };
      }

      return highest;
    },
    { category: "", amount: 0 }
  );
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
    key: "partner",
    label: "Partner Paid",
    icon: "◇",
    accent: "border-cyan-500/20 bg-cyan-500/10",
  },
];

function DashboardPage() {
  const { user } = useAuth();
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [household, setHousehold] = useState(null);
  const [isHouseholdLoading, setIsHouseholdLoading] = useState(true);
  const [showHouseholdSetup, setShowHouseholdSetup] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [householdMembers, setHouseholdMembers] = useState([]);
  const [householdProfiles, setHouseholdProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const profilesByUserId = householdProfiles.reduce((result, profile) => {
    if (profile.uid) {
      result[profile.uid] = profile;
    }

    return result;
  }, {});
  const partnerProfile =
    householdProfiles.find(
      (profile) =>
        profile.uid &&
        profile.uid !== user?.uid &&
        (!user?.email || profile.email !== user.email)
    ) || null;
  const partnerMember =
    householdMembers.find(
      (member) =>
        member.uid &&
        member.uid !== user?.uid &&
        (!user?.email || member.email !== user.email)
    ) || null;
  const mergedCategories = mergeCategories(customCategories);

  const currentMonthExpenses = expenses.filter((expense) => isCurrentMonth(expense));
  const totalSpent = currentMonthExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const paidByMe = currentMonthExpenses.reduce(
    (sum, expense) => (didCurrentUserPay(expense, user?.uid) ? sum + Number(expense.amount || 0) : sum),
    0
  );
  const paidBySpouse = currentMonthExpenses.reduce(
    (sum, expense) => (!didCurrentUserPay(expense, user?.uid) ? sum + Number(expense.amount || 0) : sum),
    0
  );
  const equalShare = totalSpent / 2;
  const balanceAmount = Math.abs(paidByMe - equalShare);
  const topCategory = getTopCategory(currentMonthExpenses);
  const contributionLeader = paidByMe === paidBySpouse ? "" : paidByMe > paidBySpouse ? "You" : "Partner";
  const contributionDifference = Math.abs(paidByMe - paidBySpouse);

  let settlementMessage = "All settled";
  let settlementTone = "bg-emerald-500/10 text-emerald-200 border-emerald-500/20";
  let contributionMessage = "You and your partner have contributed equally so far this month.";

  if (paidByMe > equalShare) {
    settlementMessage = `Partner owes you ${formatSettlementCurrency(balanceAmount)}`;
    settlementTone = "bg-brand-500/10 text-brand-100 border-brand-500/20";
  } else if (paidBySpouse > equalShare) {
    settlementMessage = `You owe partner ${formatSettlementCurrency(balanceAmount)}`;
    settlementTone = "bg-amber-500/10 text-amber-100 border-amber-500/20";
  }

  if (contributionLeader) {
    contributionMessage = `${contributionLeader} contributed ${formatCurrency(contributionDifference)} more than ${
      contributionLeader === "You" ? "partner" : "you"
    } this month.`;
  }

  useEffect(() => {
    if (!user?.uid) {
      setCurrentUserProfile(null);
      return;
    }

    console.log("Subscribing to current user profile:", user.uid);
    const unsubscribe = subscribeToUserProfile(
      user.uid,
      (profile) => {
        console.log("Current user profile loaded:", profile);
        setCurrentUserProfile(profile);
        // Show household setup modal if user doesn't have a household
        if (!profile?.householdId) {
          setShowHouseholdSetup(true);
        } else {
          setShowHouseholdSetup(false);
        }
      },
      (error) => {
        console.error("Failed to load user profile:", error);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  useEffect(() => {
    if (!currentUserProfile?.householdId) {
      setHousehold(null);
      setIsHouseholdLoading(false);
      return;
    }

    console.log("Subscribing to household:", currentUserProfile.householdId);
    const unsubscribe = subscribeToHouseholdDetails(
      currentUserProfile.householdId,
      (nextHousehold) => {
        console.log("Household loaded:", nextHousehold);
        setHousehold(nextHousehold);
        setIsHouseholdLoading(false);
      },
      (error) => {
        console.error("Failed to load household details:", error);
        setIsHouseholdLoading(false);
      }
    );

    return unsubscribe;
  }, [currentUserProfile?.householdId]);

  useEffect(() => {
    if (!user?.uid || !currentUserProfile?.householdId || !household?.inviteCode) {
      return;
    }

    ensureInviteCodeLookup(currentUserProfile.householdId, household, user.uid).catch((error) => {
      console.error("Failed to sync invite code lookup:", error);
    });
  }, [currentUserProfile?.householdId, household, user?.uid]);

  useEffect(() => {
    if (!currentUserProfile?.householdId) {
      setExpenses([]);
      setIsLoading(false);
      return;
    }

    const unsubscribe = subscribeToExpenses(
      currentUserProfile.householdId,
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
  }, [currentUserProfile?.householdId]);

  useEffect(() => {
    if (!currentUserProfile?.householdId) {
      setCustomCategories([]);
      return;
    }

    const unsubscribe = subscribeToCustomCategories(
      currentUserProfile.householdId,
      (nextCategories) => {
        setCustomCategories(nextCategories);
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load categories right now.");
      }
    );

    return unsubscribe;
  }, [currentUserProfile?.householdId]);

  useEffect(() => {
    if (!currentUserProfile?.householdId) {
      setHouseholdMembers([]);
      return;
    }

    const unsubscribe = subscribeToHouseholdMembers(
      currentUserProfile.householdId,
      (members) => {
        setHouseholdMembers(members);
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load household members right now.");
      }
    );

    return unsubscribe;
  }, [currentUserProfile?.householdId]);

  useEffect(() => {
    if (!currentUserProfile?.householdId) {
      setHouseholdProfiles([]);
      return;
    }

    const unsubscribe = subscribeToHouseholdProfiles(
      currentUserProfile.householdId,
      (profiles) => {
        setHouseholdProfiles(profiles);
      },
      (error) => {
        setErrorMessage(error.message || "Unable to load user profiles right now.");
      }
    );

    return unsubscribe;
  }, [currentUserProfile?.householdId]);

  useEffect(() => {
    if (!user || !currentUserProfile?.householdId) {
      return;
    }

    syncHouseholdMember(user, currentUserProfile.householdId).catch((error) => {
      setErrorMessage(error.message || "Unable to sync your household profile right now.");
    });
  }, [user, currentUserProfile?.householdId]);

  useEffect(() => {
    if (!isCategoryManagerOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCategoryManagerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCategoryManagerOpen]);

  const handleAddExpense = async (expenseInput) => {
    if (!user) {
      throw new Error("You need to be signed in to add an expense.");
    }

    if (!currentUserProfile?.householdId) {
      throw new Error("Household is missing.");
    }

    await createExpense({
      ...expenseInput,
      user,
      householdId: currentUserProfile.householdId,
    });
  };

  const handleEditExpense = async (expenseId, updates) => {
    await updateExpense(expenseId, updates);
    setEditingExpense(null);
  };

  const handleDeleteExpense = async (expenseId) => {
    await deleteExpense(expenseId);
  };

  const handleAddCategory = async (categoryName) => {
    if (!user) {
      throw new Error("You need to be signed in to add a category.");
    }

    if (!currentUserProfile?.householdId) {
      throw new Error("Household is missing.");
    }

    await createCategory({
      name: categoryName,
      householdId: currentUserProfile.householdId,
      user,
    });
  };

  const summaryValues = {
    total: formatCurrency(totalSpent),
    me: formatCurrency(paidByMe),
    partner: formatCurrency(paidBySpouse),
  };

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-4 sm:gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:col-span-2 lg:p-10">
        <div className="flex flex-col gap-6 sm:gap-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Dashboard</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-3xl">
                {currentUserProfile?.avatar || "🧑"}
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Welcome back{currentUserProfile?.name ? `, ${currentUserProfile.name}` : user?.email ? `, ${user.email}` : ""}.
                </h1>
                <p className="mt-1 text-sm text-slate-400">{currentUserProfile?.name ? user?.email || "" : ""}</p>
              </div>
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
              Track shared household spending in real time and keep one clean source of truth for the home.
            </p>

            <div className="mt-6 w-full">
              <HouseholdHeader household={household} isLoading={isHouseholdLoading} />
            </div>

            <div className="mt-5 grid w-full gap-3 sm:flex sm:flex-wrap">
              <button
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-4 focus:ring-brand-500/20 sm:w-auto"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isCategoryManagerOpen}
                onClick={() => setIsCategoryManagerOpen(true)}
              >
                Manage Categories
              </button>
            </div>
          </div>

          <div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Summary</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Monthly overview</h2>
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
                      <p className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-[2rem]">
                        {summaryValues[card.key]}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-lg font-bold text-white sm:h-12 sm:w-12 sm:text-xl">
                      {card.icon}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ExpenseChart expenses={currentMonthExpenses} />

      <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:col-span-2">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Insights</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">What stands out</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">A quick read on where the month is leaning.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-white/10 bg-slate-950/55 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Top category</p>
            <p className="mt-3 text-lg font-semibold text-white sm:text-xl">
              {topCategory.category
                ? (
                  <>
                    You spent most on <span className="text-brand-400">{topCategory.category}</span> this month.
                  </>
                )
                : "No category data yet for this month."}
            </p>
            {topCategory.category ? (
              <p className="mt-3 text-sm text-slate-400">
                Total in this category: <span className="font-semibold text-slate-100">{formatCurrency(topCategory.amount)}</span>
              </p>
            ) : null}
          </article>

          <article className="rounded-3xl border border-white/10 bg-slate-950/55 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Contribution compare</p>
            <p className="mt-3 text-lg font-semibold text-white sm:text-xl">{contributionMessage}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1.5 text-brand-100">
                You: <span className="font-semibold">{formatCurrency(paidByMe)}</span>
              </span>
              <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1.5 text-cyan-100">
                Partner: <span className="font-semibold">{formatCurrency(paidBySpouse)}</span>
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:col-span-2">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Settlement</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Who owes whom</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">A simple split of total spending between you and your partner.</p>
        </div>

        <div className={`rounded-3xl border px-5 py-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(2,6,23,0.32)] ${settlementTone}`}>
          <p className="text-sm font-semibold uppercase tracking-[0.18em]">Current balance</p>
          <p className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{settlementMessage}</p>
          <p className="mt-2 text-sm opacity-80">Split target per person: {formatSettlementCurrency(equalShare)}</p>
        </div>
      </section>

      <ExpenseForm
        onSubmit={handleAddExpense}
        onAddCategory={handleAddCategory}
        categories={mergedCategories}
        currentUser={user}
        currentUserProfile={currentUserProfile}
        partnerMember={partnerMember}
        partnerProfile={partnerProfile}
      />
      <ExpenseList
        expenses={expenses}
        isLoading={isLoading}
        errorMessage={errorMessage}
        currentUserId={user?.uid}
        profilesByUserId={profilesByUserId}
        onEditClick={setEditingExpense}
        onDeleteClick={handleDeleteExpense}
      />

      {isCategoryManagerOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm"
          role="presentation"
          onClick={() => setIsCategoryManagerOpen(false)}
        >
          <div
            className="w-full max-w-3xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-categories-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex justify-end">
              <button
                className="rounded-full border border-white/10 bg-slate-900/85 px-4 py-2 text-sm font-semibold text-slate-200 transition duration-200 hover:border-white/20 hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                type="button"
                onClick={() => setIsCategoryManagerOpen(false)}
              >
                Close
              </button>
            </div>
            <div id="manage-categories-title" className="sr-only">
              Manage Categories
            </div>
            <CategoryManager householdId={currentUserProfile?.householdId} />
          </div>
        </div>
      ) : null}

      {editingExpense ? (
        <EditExpenseModal
          expense={editingExpense}
          categories={mergedCategories}
          onSave={handleEditExpense}
          onCancel={() => setEditingExpense(null)}
        />
      ) : null}

      {showHouseholdSetup && user?.uid ? (
        <HouseholdSetupModal
          userId={user.uid}
          onSuccess={() => {
            setShowHouseholdSetup(false);
            // Profile will update automatically via subscription
          }}
          onClose={() => setShowHouseholdSetup(false)}
        />
      ) : null}
    </div>
  );
}

export default DashboardPage;
