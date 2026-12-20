const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const { createApp } = require('../src/app');

// Needs a MongoDB to talk to. Start one with: docker run -d -p 27017:27017 mongo:8
const MONGO_URL = process.env.MONGO_TEST_URL || 'mongodb://127.0.0.1:27017/wetrack-test';

const config = {
    jwtSecret: 'test-secret-that-is-long-enough-for-the-check',
    jwtExpiresIn: '1h',
    corsOrigins: ['http://localhost:5173'],
    authAttemptLimit: 1000,
};
const app = createApp(config);

before(async () => {
    await mongoose.connect(MONGO_URL);
});

beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).syncIndexes()));
});

after(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
});

const PASSWORD = 'password123';

async function signUp(email, name = 'Tester') {
    const res = await request(app).post('/api/auth/signup').send({ name, email, password: PASSWORD }).expect(201);
    return { token: res.body.token, uid: res.body.user.uid };
}

const as = (who) => ({ Authorization: `Bearer ${who.token}` });

// Two partners in one household, and a stranger in a household of their own.
async function couple() {
    const asha = await signUp('asha@example.com', 'Asha');
    const ravi = await signUp('ravi@example.com', 'Ravi');
    const made = await request(app).post('/api/households').set(as(asha)).send({ name: 'Home' }).expect(201);
    await request(app).post('/api/households/join').set(as(ravi)).send({ inviteCode: made.body.inviteCode }).expect(200);
    return { asha, ravi, inviteCode: made.body.inviteCode, householdId: made.body.householdId };
}

test('sign up, sign in and read your profile', async () => {
    const res = await request(app)
        .post('/api/auth/signup')
        .send({ name: 'Asha', email: 'Asha@Example.com', password: PASSWORD })
        .expect(201);
    assert.equal(res.body.user.email, 'asha@example.com');
    assert.equal(res.body.user.password, undefined);
    assert.equal(res.body.user.householdId, null);

    const login = await request(app).post('/api/auth/login').send({ email: 'asha@example.com', password: PASSWORD }).expect(200);
    const me = await request(app).get('/api/me').set('Authorization', `Bearer ${login.body.token}`).expect(200);
    assert.equal(me.body.name, 'Asha');
    assert.equal(me.body.avatar, '🧑');
});

test('sign-in fails with a wrong password and a duplicate email is refused', async () => {
    await signUp('asha@example.com');
    await request(app).post('/api/auth/login').send({ email: 'asha@example.com', password: 'wrong-password' }).expect(401);
    await request(app).post('/api/auth/signup').send({ name: 'A', email: 'asha@example.com', password: PASSWORD }).expect(409);
    await request(app).post('/api/auth/signup').send({ name: 'A', email: 'b@example.com', password: 'short' }).expect(422);
});

test('query operators in sign-in are not treated as queries', async () => {
    await signUp('asha@example.com');
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(400);
});

test('everything but sign-in needs a token', async () => {
    await request(app).get('/api/me').expect(401);
    await request(app).get('/api/household').expect(401);
    await request(app).get('/api/household/expenses').expect(401);
    await request(app).get('/api/me').set('Authorization', 'Bearer not-a-token').expect(401);
});

test('profile updates change name and avatar only', async () => {
    const asha = await signUp('asha@example.com', 'Asha');
    const res = await request(app).patch('/api/me').set(as(asha)).send({ name: '  Asha A ', avatar: '🦊', email: 'x@example.com' }).expect(200);
    assert.equal(res.body.name, 'Asha A');
    assert.equal(res.body.avatar, '🦊');
    assert.equal(res.body.email, 'asha@example.com');
    await request(app).patch('/api/me').set(as(asha)).send({ name: '   ' }).expect(422);
});

test('make a household and join it with the invite code', async () => {
    const { asha, ravi, inviteCode, householdId } = await couple();
    assert.match(inviteCode, /^[A-Z2-9]{6}$/);

    const household = await request(app).get('/api/household').set(as(ravi)).expect(200);
    assert.equal(household.body.id, householdId);
    assert.equal(household.body.ownerId, asha.uid);

    const members = await request(app).get('/api/household/members').set(as(asha)).expect(200);
    assert.deepEqual(members.body.map((m) => [m.uid, m.role]).sort(), [[asha.uid, 'owner'], [ravi.uid, 'member']].sort());

    const me = await request(app).get('/api/me').set(as(ravi)).expect(200);
    assert.equal(me.body.householdId, householdId);
    assert.equal(me.body.householdName, 'Home');
});

test('a household takes two people at most', async () => {
    const { inviteCode } = await couple();
    const third = await signUp('third@example.com');
    const res = await request(app).post('/api/households/join').set(as(third)).send({ inviteCode }).expect(409);
    assert.match(res.body.message, /two members/);
});

test('a wrong invite code and a second household are refused', async () => {
    const { asha } = await couple();
    const solo = await signUp('solo@example.com');
    await request(app).post('/api/households/join').set(as(solo)).send({ inviteCode: 'ZZZZZZ' }).expect(404);
    await request(app).post('/api/households/join').set(as(solo)).send({ inviteCode: 'abc' }).expect(400);
    await request(app).post('/api/households').set(as(asha)).send({ name: 'Second' }).expect(409);
});

test('partners share expenses, and the payer must be in the household', async () => {
    const { asha, ravi } = await couple();
    const created = await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: '250.5', category: 'Food', note: 'Dinner', expenseDate: '2026-12-20', paidByUserId: ravi.uid })
        .expect(201);
    assert.equal(created.body.amount, 250.5);
    assert.equal(created.body.paidByUserId, ravi.uid);
    assert.equal(created.body.paidByUserEmail, 'ravi@example.com');
    assert.equal(created.body.createdBy, asha.uid);

    const list = await request(app).get('/api/household/expenses').set(as(ravi)).expect(200);
    assert.equal(list.body.length, 1);

    const stranger = await signUp('stranger@example.com');
    await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: 10, category: 'Food', paidByUserId: stranger.uid })
        .expect(422);
    await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: 'lots', category: 'Food', paidByUserId: asha.uid })
        .expect(422);
    await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: -5, category: 'Food', paidByUserId: asha.uid })
        .expect(422);
});

test('edit and delete an expense', async () => {
    const { asha, ravi } = await couple();
    const { body } = await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: 100, category: 'Food', paidByUserId: asha.uid })
        .expect(201);
    assert.match(body.expenseDate, /^\d{4}-\d{2}-\d{2}$/);

    const edited = await request(app)
        .patch(`/api/household/expenses/${body.id}`)
        .set(as(ravi))
        .send({ amount: 120, note: 'Groceries', expenseDate: '2026-12-01' })
        .expect(200);
    assert.equal(edited.body.amount, 120);
    assert.equal(edited.body.note, 'Groceries');
    assert.equal(edited.body.expenseDate, '2026-12-01');

    await request(app).delete(`/api/household/expenses/${body.id}`).set(as(ravi)).expect(204);
    await request(app).delete(`/api/household/expenses/${body.id}`).set(as(ravi)).expect(404);
    await request(app).delete('/api/household/expenses/not-an-id').set(as(ravi)).expect(404);
});

test("one household can't see or change another household's data", async () => {
    const { asha } = await couple();
    const { body: expense } = await request(app)
        .post('/api/household/expenses')
        .set(as(asha))
        .send({ amount: 100, category: 'Rent', paidByUserId: asha.uid })
        .expect(201);
    const { body: category } = await request(app)
        .post('/api/household/categories')
        .set(as(asha))
        .send({ name: 'Pets' })
        .expect(201);

    const other = await signUp('other@example.com');
    await request(app).post('/api/households').set(as(other)).send({ name: 'Other home' }).expect(201);

    const list = await request(app).get('/api/household/expenses').set(as(other)).expect(200);
    assert.deepEqual(list.body, []);
    const cats = await request(app).get('/api/household/categories').set(as(other)).expect(200);
    assert.deepEqual(cats.body, []);
    await request(app).patch(`/api/household/expenses/${expense.id}`).set(as(other)).send({ amount: 1 }).expect(404);
    await request(app).delete(`/api/household/expenses/${expense.id}`).set(as(other)).expect(404);
    await request(app).patch(`/api/household/categories/${category.id}`).set(as(other)).send({ name: 'X' }).expect(404);
    await request(app).delete(`/api/household/categories/${category.id}`).set(as(other)).expect(404);

    // And someone with no household sees nothing at all.
    const loner = await signUp('loner@example.com');
    await request(app).get('/api/household/expenses').set(as(loner)).expect(404);
    await request(app).get('/api/household').set(as(loner)).expect(404);
});

test('custom categories can be added, renamed and deleted', async () => {
    const { asha, ravi } = await couple();
    const { body } = await request(app).post('/api/household/categories').set(as(asha)).send({ name: ' Pets ' }).expect(201);
    assert.equal(body.name, 'Pets');
    assert.equal(body.type, 'custom');
    await request(app).patch(`/api/household/categories/${body.id}`).set(as(ravi)).send({ name: 'Pet care' }).expect(200);
    const list = await request(app).get('/api/household/categories').set(as(ravi)).expect(200);
    assert.deepEqual(list.body.map((c) => c.name), ['Pet care']);
    await request(app).delete(`/api/household/categories/${body.id}`).set(as(asha)).expect(204);
    await request(app).post('/api/household/categories').set(as(asha)).send({ name: '' }).expect(422);
});

test('only the owner removes a member, and the owner cannot leave', async () => {
    const { asha, ravi } = await couple();
    await request(app).delete(`/api/household/members/${asha.uid}`).set(as(ravi)).expect(403);
    await request(app).post('/api/household/leave').set(as(asha)).expect(400);
    await request(app).delete(`/api/household/members/${ravi.uid}`).set(as(asha)).expect(204);
    await request(app).get('/api/household').set(as(ravi)).expect(404);
    const members = await request(app).get('/api/household/members').set(as(asha)).expect(200);
    assert.equal(members.body.length, 1);
});

test('a member can leave, and then join again with the code', async () => {
    const { ravi, inviteCode } = await couple();
    await request(app).post('/api/household/leave').set(as(ravi)).expect(204);
    const me = await request(app).get('/api/me').set(as(ravi)).expect(200);
    assert.equal(me.body.householdId, null);
    await request(app).post('/api/households/join').set(as(ravi)).send({ inviteCode }).expect(200);
});

test('unknown API paths answer 404 and bad JSON answers 400', async () => {
    const asha = await signUp('asha@example.com');
    await request(app).get('/api/nothing-here').set(as(asha)).expect(404);
    await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad').expect(400);
});
