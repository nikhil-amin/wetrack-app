const express = require('express');

const User = require('../models/user');
const Household = require('../models/household');
const serialize = require('../serialize');

function meRoutes() {
    const router = express.Router();

    async function load(req, res) {
        const user = await User.findById(req.userId);
        if (!user) {
            res.status(401).json({ message: 'Your account no longer exists. Please sign up again.' });
            return null;
        }
        return user;
    }

    router.get('/', async (req, res) => {
        const user = await load(req, res);
        if (!user) return undefined;
        const household = await Household.findOne({ 'members.user': user._id });
        return res.json(serialize.profile(user, household));
    });

    router.patch('/', async (req, res) => {
        const user = await load(req, res);
        if (!user) return undefined;
        if (typeof req.body.name === 'string') user.name = req.body.name;
        if (typeof req.body.avatar === 'string') user.avatar = req.body.avatar || User.DEFAULT_AVATAR;
        await user.save();
        const household = await Household.findOne({ 'members.user': user._id });
        return res.json(serialize.profile(user, household));
    });

    return router;
}

module.exports = meRoutes;
