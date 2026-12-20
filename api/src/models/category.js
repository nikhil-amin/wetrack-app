const mongoose = require('mongoose');

// A household's own categories, on top of the built-in ones the app ships with.
const categorySchema = new mongoose.Schema({
    household: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', required: true },
    name: {
        type: String,
        trim: true,
        required: [true, 'Category name is required.'],
        maxlength: [40, 'Category name is too long.'],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

categorySchema.index({ household: 1, createdAt: 1 });

module.exports = mongoose.models.Category || mongoose.model('Category', categorySchema);
