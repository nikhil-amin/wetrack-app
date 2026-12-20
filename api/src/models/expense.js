const mongoose = require('mongoose');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const expenseSchema = new mongoose.Schema({
    household: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', required: true },
    amount: {
        type: Number,
        required: [true, 'Amount is required.'],
        min: [0.01, 'Amount must be more than zero.'],
        max: [100000000, 'Amount is too large.'],
    },
    category: {
        type: String,
        trim: true,
        required: [true, 'Category is required.'],
        maxlength: [40, 'Category is too long.'],
    },
    note: { type: String, trim: true, default: '', maxlength: [200, 'Note is too long.'] },
    // The day the money was spent, as YYYY-MM-DD, so it doesn't shift with time zones.
    expenseDate: {
        type: String,
        required: [true, 'Date is required.'],
        match: [DATE_REGEX, 'Date must look like 2026-12-20.'],
    },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Select who paid for this expense.'] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

expenseSchema.index({ household: 1, createdAt: -1 });

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
