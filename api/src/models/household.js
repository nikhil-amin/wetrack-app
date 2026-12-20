const mongoose = require('mongoose');

// A household is two people at most: the owner who made it and the partner who joined
// with its invite code.
const MAX_MEMBERS = 2;

const memberSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'member'], required: true },
    joinedAt: { type: Date, default: Date.now },
}, { _id: false });

const householdSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Household name is required.'],
        maxlength: [60, 'Household name is too long.'],
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    inviteCode: { type: String, required: true, unique: true },
    members: { type: [memberSchema], default: [] },
}, { timestamps: true });

householdSchema.index({ 'members.user': 1 });

module.exports = mongoose.models.Household || mongoose.model('Household', householdSchema);
module.exports.MAX_MEMBERS = MAX_MEMBERS;
