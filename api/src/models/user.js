const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_AVATAR = '🧑';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Name is required.'],
        maxlength: [80, 'Name is too long.'],
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, 'Email is required.'],
        unique: true,
        match: [EMAIL_REGEX, 'Enter a valid email address.'],
        maxlength: [254, 'Email is too long.'],
    },
    password: {
        type: String,
        required: [true, 'Password is required.'],
        minlength: [8, 'Password must be at least 8 characters long.'],
        maxlength: [72, 'Password must be at most 72 characters long.'],
        select: false,
    },
    avatar: {
        type: String,
        default: DEFAULT_AVATAR,
        maxlength: [16, 'Avatar is too long.'],
    },
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.verifyPassword = function verifyPassword(password) {
    return bcrypt.compare(password, this.password);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
module.exports.DEFAULT_AVATAR = DEFAULT_AVATAR;
