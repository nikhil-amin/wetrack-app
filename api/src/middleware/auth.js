const jwt = require('jsonwebtoken');

const Household = require('../models/household');

// Checks the "Authorization: Bearer <token>" header and puts the user id on req.userId.
function requireAuth(jwtSecret) {
    return (req, res, next) => {
        const header = req.get('authorization') || '';
        const [scheme, token] = header.split(' ');
        if (scheme !== 'Bearer' || !token) {
            return res.status(401).json({ message: 'Please sign in.' });
        }
        try {
            const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
            req.userId = payload.sub;
            return next();
        } catch {
            return res.status(401).json({ message: 'Your sign-in has expired. Please sign in again.' });
        }
    };
}

// Finds the household the signed-in user belongs to and puts it on req.household.
// Every household route goes through this, so nobody can see or change another household's
// data: the household always comes from the server's own records, never from the request.
async function requireHousehold(req, res, next) {
    const household = await Household.findOne({ 'members.user': req.userId });
    if (!household) {
        return res.status(404).json({ message: 'You are not part of a household yet.' });
    }
    req.household = household;
    req.memberRole = household.members.find((m) => m.user.toString() === req.userId).role;
    return next();
}

module.exports = { requireAuth, requireHousehold };
