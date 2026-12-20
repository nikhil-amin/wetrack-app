const mongoose = require('mongoose');
const express = require('express');

const Expense = require('../models/expense');
const User = require('../models/user');
const { requireHousehold } = require('../middleware/auth');
const serialize = require('../serialize');

const today = () => new Date().toISOString().slice(0, 10);
const asString = (value) => (typeof value === 'string' ? value : undefined);
const isMember = (household, userId) => household.members.some((m) => m.user.toString() === userId);

// The amount as a number, or null when it isn't one ("lots", "", an object...).
function parseAmount(value) {
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    const amount = Number(value);
    return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : null;
}
const BAD_AMOUNT = ['Enter the amount as a number, like 250 or 99.50.'];

async function emailsFor(expenses) {
    const ids = new Set();
    for (const e of expenses) {
        ids.add(e.paidBy.toString());
        ids.add(e.createdBy.toString());
    }
    const users = await User.find({ _id: mongoose.trusted({ $in: [...ids] }) }, 'email');
    return new Map(users.map((u) => [u._id.toString(), u.email]));
}

function expenseRoutes() {
    const router = express.Router();
    router.use(requireHousehold);

    router.get('/', async (req, res) => {
        const expenses = await Expense.find({ household: req.household._id }).sort({ createdAt: -1 }).limit(5000);
        const emails = await emailsFor(expenses);
        res.json(expenses.map((e) => serialize.expense(e, emails)));
    });

    router.post('/', async (req, res) => {
        const paidBy = asString(req.body.paidByUserId);
        if (!paidBy || !isMember(req.household, paidBy)) {
            return res.status(422).json(['Select who paid for this expense.']);
        }
        const amount = parseAmount(req.body.amount);
        if (amount === null) return res.status(422).json(BAD_AMOUNT);
        const expense = await Expense.create({
            household: req.household._id,
            amount,
            category: asString(req.body.category),
            note: asString(req.body.note) ?? '',
            expenseDate: asString(req.body.expenseDate) || today(),
            paidBy,
            createdBy: req.userId,
        });
        const emails = await emailsFor([expense]);
        return res.status(201).json(serialize.expense(expense, emails));
    });

    router.patch('/:id', async (req, res) => {
        const expense = await Expense.findOne({ _id: req.params.id, household: req.household._id });
        if (!expense) return res.status(404).json({ message: 'Expense not found.' });
        if (req.body.amount !== undefined) {
            const amount = parseAmount(req.body.amount);
            if (amount === null) return res.status(422).json(BAD_AMOUNT);
            expense.amount = amount;
        }
        if (req.body.category !== undefined) expense.category = asString(req.body.category);
        if (req.body.note !== undefined) expense.note = asString(req.body.note) ?? '';
        if (req.body.expenseDate !== undefined) expense.expenseDate = asString(req.body.expenseDate) || today();
        if (req.body.paidByUserId !== undefined) {
            const paidBy = asString(req.body.paidByUserId);
            if (!paidBy || !isMember(req.household, paidBy)) {
                return res.status(422).json(['Select who paid for this expense.']);
            }
            expense.paidBy = paidBy;
        }
        await expense.save();
        const emails = await emailsFor([expense]);
        return res.json(serialize.expense(expense, emails));
    });

    router.delete('/:id', async (req, res) => {
        const result = await Expense.deleteOne({ _id: req.params.id, household: req.household._id });
        if (!result.deletedCount) return res.status(404).json({ message: 'Expense not found.' });
        return res.status(204).end();
    });

    return router;
}

module.exports = expenseRoutes;
