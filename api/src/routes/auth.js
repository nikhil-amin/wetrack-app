const express = require('express');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');

const User = require('../models/user');
const Household = require('../models/household');
const serialize = require('../serialize');

const asString = (value) => (typeof value === 'string' ? value : undefined);

function signToken(user, config) {
    return jwt.sign({ sub: user._id.toString() }, config.jwtSecret, {
        algorithm: 'HS256',
        expiresIn: config.jwtExpiresIn,
    });
}

function authRoutes(config) {
    const router = express.Router();

    // Slow down password guessing: by default 20 sign-in or sign-up attempts per 15 minutes per IP.
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: config.authAttemptLimit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: { message: 'Too many attempts. Please try again in a few minutes.' },
    });

    router.post('/signup', limiter, async (req, res) => {
        const user = new User({
            name: asString(req.body.name),
            email: asString(req.body.email),
            password: asString(req.body.password),
        });
        await user.save();
        res.status(201).json({ token: signToken(user, config), user: serialize.profile(user, null) });
    });

    router.post('/login', limiter, async (req, res) => {
        const email = asString(req.body.email);
        const password = asString(req.body.password);
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
        if (!user || !(await user.verifyPassword(password))) {
            return res.status(401).json({ message: 'Wrong email or password.' });
        }

        const household = await Household.findOne({ 'members.user': user._id });
        return res.json({ token: signToken(user, config), user: serialize.profile(user, household) });
    });

    return router;
}

module.exports = authRoutes;
