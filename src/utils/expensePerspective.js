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

  if (expense.paidBy === "spouse") {
    return expense.createdBy !== currentUserId;
  }

  return expense.createdBy === currentUserId;
}

export function getPaidByLabel(expense, currentUserId) {
  return didCurrentUserPay(expense, currentUserId) ? "You" : "Spouse";
}

export function getPaidByDetails(expense, currentUserId) {
  return {
    label: getPaidByLabel(expense, currentUserId),
    email: expense.paidByUserEmail || expense.createdByEmail || expense.userEmail || "",
  };
}
