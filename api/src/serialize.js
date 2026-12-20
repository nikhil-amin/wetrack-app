// Shapes the API's answers the way the web app's screens already expect them.

const id = (value) => (value ? value.toString() : null);
const iso = (value) => (value ? new Date(value).toISOString() : null);

function profile(user, household) {
    return {
        uid: id(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        householdId: household ? id(household._id) : null,
        householdName: household ? household.name : null,
    };
}

function household(doc) {
    return {
        id: id(doc._id),
        name: doc.name,
        ownerId: id(doc.owner),
        inviteCode: doc.inviteCode,
        createdAt: iso(doc.createdAt),
    };
}

function member(m, user, householdId) {
    return {
        id: id(m.user),
        uid: id(m.user),
        userId: id(m.user),
        householdId: id(householdId),
        role: m.role,
        email: user?.email || '',
        name: user?.name || '',
        avatar: user?.avatar || '',
        joinedAt: iso(m.joinedAt),
    };
}

function expense(doc, emails = new Map()) {
    return {
        id: id(doc._id),
        amount: doc.amount,
        category: doc.category,
        note: doc.note,
        expenseDate: doc.expenseDate,
        paidByUserId: id(doc.paidBy),
        paidByUserEmail: emails.get(id(doc.paidBy)) || '',
        createdBy: id(doc.createdBy),
        createdByEmail: emails.get(id(doc.createdBy)) || '',
        householdId: id(doc.household),
        createdAt: iso(doc.createdAt),
        updatedAt: iso(doc.updatedAt),
    };
}

function category(doc) {
    return {
        id: id(doc._id),
        name: doc.name,
        type: 'custom',
        householdId: id(doc.household),
        createdBy: id(doc.createdBy),
        createdAt: iso(doc.createdAt),
    };
}

module.exports = { profile, household, member, expense, category };
