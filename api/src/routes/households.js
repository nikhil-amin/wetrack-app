const crypto = require('node:crypto');
const mongoose = require('mongoose');
const express = require('express');
const { rateLimit } = require('express-rate-limit');

const Household = require('../models/household');
const User = require('../models/user');
const { requireHousehold } = require('../middleware/auth');
const serialize = require('../serialize');

const INVITE_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I mix-ups
const INVITE_CODE_LENGTH = 6;

function newInviteCode() {
    let code = '';
    for (let i = 0; i < INVITE_CODE_LENGTH; i += 1) {
        code += INVITE_CODE_CHARS[crypto.randomInt(INVITE_CODE_CHARS.length)];
    }
    return code;
}

const isDuplicate = (err, field) => err?.code === 11000 && err.keyPattern?.[field];

function householdRoutes(config) {
    const router = express.Router();

    // Guessing invite codes is slow: by default 20 tries per 15 minutes per IP.
    const joinLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: config.authAttemptLimit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: { message: 'Too many attempts. Please try again in a few minutes.' },
    });

    // Make a household, with the signed-in user as its owner.
    router.post('/households', async (req, res) => {
        if (await Household.exists({ 'members.user': req.userId })) {
            return res.status(409).json({ message: 'You are already part of a household.' });
        }
        const name = typeof req.body.name === 'string' ? req.body.name : undefined;
        for (let attempt = 0; attempt < 5; attempt += 1) {
            try {
                const household = await Household.create({
                    name,
                    owner: req.userId,
                    inviteCode: newInviteCode(),
                    members: [{ user: req.userId, role: 'owner' }],
                });
                return res.status(201).json({
                    householdId: household._id.toString(),
                    inviteCode: household.inviteCode,
                });
            } catch (err) {
                if (!isDuplicate(err, 'inviteCode')) throw err;
            }
        }
        throw new Error('Could not make a unique invite code.');
    });

    // Join a household with its invite code.
    router.post('/households/join', joinLimiter, async (req, res) => {
        const code = typeof req.body.inviteCode === 'string' ? req.body.inviteCode.trim().toUpperCase() : '';
        if (code.length !== INVITE_CODE_LENGTH) {
            return res.status(400).json({ message: 'Invalid invite code format.' });
        }
        const existing = await Household.findOne({ 'members.user': req.userId });
        if (existing) {
            if (existing.inviteCode === code) {
                return res.json({ householdId: existing._id.toString(), householdName: existing.name });
            }
            return res.status(409).json({ message: 'You are already part of a household. Leave it first.' });
        }
        const target = await Household.findOne({ inviteCode: code });
        if (!target) {
            return res.status(404).json({ message: 'Invite code not found. Please check and try again.' });
        }
        // One atomic update, so two people joining at the same moment can't both get in.
        const joined = await Household.findOneAndUpdate(
            { _id: target._id, [`members.${Household.MAX_MEMBERS - 1}`]: mongoose.trusted({ $exists: false }) },
            { $push: { members: { user: req.userId, role: 'member', joinedAt: new Date() } } },
            { new: true },
        );
        if (!joined) {
            return res.status(409).json({ message: 'This household already has two members.' });
        }
        return res.json({ householdId: joined._id.toString(), householdName: joined.name });
    });

    // Everything below works only on the signed-in user's own household.
    router.use('/household', requireHousehold);

    router.get('/household', (req, res) => {
        res.json(serialize.household(req.household));
    });

    router.get('/household/members', async (req, res) => {
        const ids = req.household.members.map((m) => m.user);
        const users = await User.find({ _id: mongoose.trusted({ $in: ids }) });
        const byId = new Map(users.map((u) => [u._id.toString(), u]));
        res.json(req.household.members.map((m) => serialize.member(m, byId.get(m.user.toString()), req.household._id)));
    });

    router.get('/household/profiles', async (req, res) => {
        const ids = req.household.members.map((m) => m.user);
        const users = await User.find({ _id: mongoose.trusted({ $in: ids }) });
        res.json(users.map((u) => ({ id: u._id.toString(), ...serialize.profile(u, req.household) })));
    });

    router.delete('/household/members/:userId', async (req, res) => {
        if (req.memberRole !== 'owner') {
            return res.status(403).json({ message: 'Only owners can remove members.' });
        }
        const target = req.household.members.find((m) => m.user.toString() === req.params.userId);
        if (!target) {
            return res.status(404).json({ message: 'Member not found in this household.' });
        }
        if (target.role === 'owner') {
            return res.status(400).json({ message: 'Cannot remove owners from the household.' });
        }
        await Household.updateOne({ _id: req.household._id }, { $pull: { members: { user: target.user } } });
        return res.status(204).end();
    });

    router.post('/household/leave', async (req, res) => {
        if (req.memberRole === 'owner') {
            return res.status(400).json({
                message: 'The owner can\'t leave the household.',
            });
        }
        await Household.updateOne({ _id: req.household._id }, { $pull: { members: { user: req.userId } } });
        return res.status(204).end();
    });

    return router;
}

module.exports = householdRoutes;
