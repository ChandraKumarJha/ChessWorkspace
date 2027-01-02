const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const { update } = require('./glicko2.js');

const stats = {
    rating: { type: Number, default: 1500 },
    rd: { type: Number, default: 350 },
    vol: { type: Number, default: 0.06 },
    games: { type: Number, default: 0 },
};

const User = mongoose.model('User', new mongoose.Schema({
    username: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    ratings: { blitz: stats, rapid: stats, classical: stats },
}));

const publicUser = user => ({ username: user.username, ratings: user.ratings });

// call after mongoose has connected
async function setupAccounts(app) {
    if (!process.env.SESSION_SECRET) throw new Error('Set SESSION_SECRET in .env');
    await User.init();
    const production = process.env.NODE_ENV === 'production';
    if (production) app.set('trust proxy', 1);

    const sessions = session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({ client: mongoose.connection.getClient() }),
        cookie: { httpOnly: true, sameSite: 'lax', secure: production, maxAge: 7 * 24 * 60 * 60 * 1000 },
    });
    app.use(express.json(), sessions);

    // slows down password guessing
    const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });

    const logIn = (req, res, user, status) => req.session.regenerate(err => {
        if (err) return res.status(500).json({ error: 'Could not log in' });
        req.session.userId = String(user._id);
        res.status(status).json(publicUser(user));
    });

    const readForm = req => {
        const { username, password } = req.body ?? {};
        const valid = typeof username === 'string' && /^[a-zA-Z0-9_]{3,20}$/.test(username)
            && typeof password === 'string' && password.length >= 8
            && Buffer.byteLength(password) <= 72; // bcrypt ignores anything longer
        return valid ? { username: username.toLowerCase(), password } : null;
    };

    app.post('/api/register', limit, async (req, res) => {
        const form = readForm(req);
        if (!form) return res.status(400).json({ error: 'Username: 3-20 letters, numbers or _. Password: 8-72 characters.' });
        try {
            const user = await User.create({
                username: form.username,
                passwordHash: await bcrypt.hash(form.password, 12),
            });
            logIn(req, res, user, 201);
        } catch (err) {
            if (err.code !== 11000) throw err;
            res.status(409).json({ error: 'Username already taken' });
        }
    });

    app.post('/api/login', limit, async (req, res) => {
        const form = readForm(req);
        const user = form && await User.findOne({ username: form.username });
        if (!user || !await bcrypt.compare(form.password, user.passwordHash)) {
            return res.status(401).json({ error: 'Wrong username or password' });
        }
        logIn(req, res, user, 200);
    });

    app.post('/api/logout', (req, res) => req.session.destroy(() => res.sendStatus(204)));

    app.get('/api/me', async (req, res) => {
        const user = req.session.userId && await User.findById(req.session.userId);
        if (!user) return res.status(401).json({ error: 'Not logged in' });
        res.json(publicUser(user));
    });

    // used by online.js: read the same session cookie for the socket
    const authenticate = socket => new Promise((resolve, reject) => {
        sessions(socket.request, {}, err =>
            err ? reject(err) : resolve(socket.request.session?.userId ?? null));
    });

    const recordMatch = (whiteId, blackId, score, category) =>
        mongoose.connection.transaction(async dbSession => {
            const white = await User.findById(whiteId).session(dbSession).lean();
            const black = await User.findById(blackId).session(dbSession).lean();
            if (!white || !black) return;
            for (const [me, opponent, result] of [[white, black, score], [black, white, 1 - score]]) {
                const old = me.ratings[category];
                await User.updateOne({ _id: me._id }, {
                    [`ratings.${category}`]: { ...update(old, opponent.ratings[category], result), games: old.games + 1 },
                }, { session: dbSession });
            }
        });

    return { authenticate, recordMatch };
}

module.exports = { setupAccounts };