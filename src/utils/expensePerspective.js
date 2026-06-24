export function didCurrentUserPay(expense, currentUserId) {
  if (!expense || !currentUserId) {
    return false;
  }

  if (expense.paidByUserId) {
    return expense.paidByUserId === currentUserId;
  }

  if (expense.paidBy === "me") {
    return expense.createdBy === currentUserId;
  }

  if (expense.paidBy === "member") {
    return expense.createdBy !== currentUserId;
  }

  return expense.createdBy === currentUserId;
}

export function getPaidByLabel(expense, currentUserId) {
  return didCurrentUserPay(expense, currentUserId) ? "You" : "Partner";
}

export function getPaidByDetails(expense, currentUserId, payerProfile) {
  return {
    label: getPaidByLabel(expense, currentUserId),
    avatar: payerProfile?.avatar || "",
    name: payerProfile?.name || "",
    email: expense.paidByUserEmail || expense.createdByEmail || expense.userEmail || "",
  };
}

export function getExpenseCreatorDetails(expense, creatorProfile) {
  return {
    avatar: creatorProfile?.avatar || "",
    name: creatorProfile?.name || "",
    email: creatorProfile?.email || expense.createdByEmail || expense.userEmail || "",
  };
}
