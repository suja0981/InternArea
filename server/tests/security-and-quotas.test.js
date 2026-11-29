const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_12345';
process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_key';
process.env.RAZORPAY_SECRET = process.env.RAZORPAY_SECRET || 'test_razorpay_secret';

const firebaseAdmin = require('../firebaseAdmin');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const LoginHistory = require('../models/LoginHistory');
const PaymentOrder = require('../models/PaymentOrder');
const Application = require('../models/Application');
const Settings = require('../models/Settings');
const { generateOTP, getIstMonthKey, verifyRazorpayHmac, verifyUserOtp } = require('../utils/helpers');

const authMiddleware = require('../middleware/authMiddleware');
const authRouter = require('../routes/auth');
const userRouter = require('../routes/user');
const paymentRouter = require('../routes/payment');
const applicationRouter = require('../routes/application');

async function withServer(mountPath, router, fn) {
    const app = express();
    app.use(express.json());
    app.use(mountPath, router);
    const server = await new Promise((resolve) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const { port } = server.address();
    try {
        return await fn(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
}

describe('OTP, IST helpers, and HMAC verification', () => {
    it('computes IST month boundary correctly across UTC midnight', () => {
        // 2026-10-31T18:30:00Z == 2026-11-01T00:00:00 IST
        assert.equal(getIstMonthKey('2026-10-31T18:29:59Z'), '2026-10');
        assert.equal(getIstMonthKey('2026-10-31T18:30:00Z'), '2026-11');
    });

    it('generates 6-digit numeric OTP strings', () => {
        for (let i = 0; i < 20; i++) {
            const otp = generateOTP();
            assert.match(otp, /^[1-9]\d{5}$/);
        }
    });

    it('locks out OTP verification after 5 failed attempts and clears OTP on success', async () => {
        let saves = 0;
        const mockUser = {
            loginOtp: '654321',
            loginOtpExpiry: new Date(Date.now() + 60_000),
            loginOtpAttempts: 0,
            async save() { saves++; },
        };

        for (let i = 1; i <= 4; i++) {
            const r = await verifyUserOtp(mockUser, 'login', '000000');
            assert.equal(r.ok, false);
            assert.equal(r.status, 400);
            assert.equal(mockUser.loginOtpAttempts, i);
        }

        const fifth = await verifyUserOtp(mockUser, 'login', '000000');
        assert.equal(fifth.ok, false);
        assert.equal(fifth.status, 429);
        assert.equal(mockUser.loginOtp, undefined);
        assert.equal(mockUser.loginOtpExpiry, undefined);
        assert.equal(saves, 5);
    });

    it('verifies Razorpay HMAC with constant-time comparison', () => {
        const sig = crypto.createHmac('sha256', 'sec').update('ord_1|pay_1').digest('hex');
        assert.equal(verifyRazorpayHmac('ord_1', 'pay_1', sig, 'sec'), true);
        assert.equal(verifyRazorpayHmac('ord_1', 'pay_1', 'bad', 'sec'), false);
    });
});

describe('Auth fail-closed & forgot-password safety', () => {
    beforeEach(() => {
        firebaseAdmin.isInitialized = false;
    });

    it('authMiddleware fails closed with 503 when Firebase Admin is not initialized', async () => {
        const app = express();
        app.use(express.json());
        app.post('/protected', authMiddleware, (req, res) => res.json({ uid: req.user.uid }));

        const server = await new Promise((resolve) => {
            const s = app.listen(0, '127.0.0.1', () => resolve(s));
        });
        const { port } = server.address();
        try {
            const res = await fetch(`http://127.0.0.1:${port}/protected`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ uid: 'spoofed_victim_uid' }),
            });
            assert.equal(res.status, 503);
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    it('forgot-password enforces 1/day rate limit and never returns a password', async () => {
        let savedRecord = null;
        PasswordReset.findOne = async ({ identifier }) => savedRecord && savedRecord.identifier === identifier ? savedRecord : null;
        PasswordReset.create = async (doc) => {
            savedRecord = { ...doc, async save() {} };
            return savedRecord;
        };

        await withServer('/api/auth', authRouter, async (base) => {
            const r1 = await fetch(`${base}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ identifier: 'student@example.com' }),
            });
            const j1 = await r1.json();
            assert.equal(r1.status, 200);
            assert.equal(j1.newPassword, undefined);

            const r2 = await fetch(`${base}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ identifier: 'student@example.com' }),
            });
            assert.equal(r2.status, 429);
        });
    });
});

describe('OTP isolation, payment integrity, and atomic quota routes', () => {
    beforeEach(() => {
        // Re-require authMiddleware sees live firebaseAdmin property mutation only if exported/read dynamically;
        // stub admin.auth().verifyIdToken directly when isInitialized is restored in routes using mocked token.
        firebaseAdmin.isInitialized = true;
        firebaseAdmin.admin.auth = () => ({
            verifyIdToken: async (tok) => {
                if (tok === 'valid_u1') return { uid: 'u1', email: 'u1@example.com' };
                throw new Error('bad token');
            },
        });
        // Note: authMiddleware destructured isInitialized at load time; verify via PaymentOrder/User directly if needed.
    });

    it('isolates resumeOtp from Chrome loginOtp during sync and omits OTP secrets from response', async () => {
        const mockUser = {
            uid: 'u1',
            displayName: 'Alice',
            photoURL: '',
            plan: 'Silver',
            resumeOtp: '999999',
            resumeOtpExpiry: new Date(Date.now() + 60_000),
            loginOtp: undefined,
            toObject() { return { ...this }; },
            async save() {},
        };
        User.findOne = async ({ uid }) => (uid === 'u1' ? mockUser : null);

        const syncLayer = userRouter.stack.find((l) => l.route?.path === '/sync');
        const syncHandler = syncLayer.route.stack[syncLayer.route.stack.length - 1].handle;
        const runSync = async () => {
            let statusCode = 200;
            let payload = null;
            await syncHandler(
                { user: { uid: 'u1', email: 'u1@example.com' }, body: { displayName: 'Alice' } },
                { status(s) { statusCode = s; return this; }, json(p) { payload = p; return this; } }
            );
            return { statusCode, payload };
        };

        // Pending resumeOtp must NOT lock out Chrome refresh/sync and must be stripped
        const okSync = await runSync();
        assert.equal(okSync.statusCode, 200);
        assert.equal(okSync.payload.resumeOtp, undefined);
        assert.equal(okSync.payload.loginOtp, undefined);

        // Pending Chrome loginOtp MUST block sync with 403
        mockUser.loginOtp = '123456';
        mockUser.loginOtpExpiry = new Date(Date.now() + 60_000);
        const blockedSync = await runSync();
        assert.equal(blockedSync.statusCode, 403);
    });

    it('rejects payment verification when order is missing or tampered', async () => {
        const sig = crypto
            .createHmac('sha256', process.env.RAZORPAY_SECRET)
            .update('order_123|pay_123')
            .digest('hex');

        let orderUsed = false;
        const mockUser = { uid: 'u1', plan: 'Free', applicationsThisMonth: 1, async save() {} };
        User.findOne = async () => mockUser;
        PaymentOrder.findOneAndUpdate = async (query) => {
            if (query.orderId === 'order_123' && !orderUsed) {
                orderUsed = true;
                return { orderId: 'order_123', uid: 'u1', purpose: 'plan', plan: 'Bronze', amount: 10000 };
            }
            return null;
        };

        // Call verify handler logic cleanly with req/res harness using Express middleware bypass of Firebase call
        const verifyLayer = paymentRouter.stack.find((l) => l.route?.path === '/verify');
        const handler = verifyLayer.route.stack[verifyLayer.route.stack.length - 1].handle;

        const runVerify = async (body) => {
            let statusCode = 200;
            let payload = null;
            const req = { user: { uid: 'u1' }, body };
            const res = {
                status(s) { statusCode = s; return this; },
                json(p) { payload = p; return this; },
            };
            await handler(req, res);
            return { statusCode, payload };
        };

        // 1. Bad signature fails
        const badSig = await runVerify({
            razorpay_order_id: 'order_123',
            razorpay_payment_id: 'pay_123',
            razorpay_signature: 'tampered',
            plan: 'Gold',
        });
        assert.equal(badSig.statusCode, 400);

        // 2. Valid signature upgrades ONLY to Bronze (stored on orderDoc), ignoring client plan="Gold"
        const okRes = await runVerify({
            razorpay_order_id: 'order_123',
            razorpay_payment_id: 'pay_123',
            razorpay_signature: sig,
            plan: 'Gold',
        });
        assert.equal(okRes.statusCode, 200);
        assert.equal(okRes.payload.plan, 'Bronze');
        assert.equal(mockUser.plan, 'Bronze');

        // 3. Replaying same payment/order is rejected
        const replay = await runVerify({
            razorpay_order_id: 'order_123',
            razorpay_payment_id: 'pay_123',
            razorpay_signature: sig,
            plan: 'Bronze',
        });
        assert.equal(replay.statusCode, 400);
    });

    it('requires adminAuth on GET /api/application and enforces atomic Free limit', async () => {
        await withServer('/api/application', applicationRouter, async (base) => {
            const unauthList = await fetch(`${base}/api/application`);
            assert.equal(unauthList.status, 401);

            const adminToken = jwt.sign({ isAdmin: true, username: 'admin' }, process.env.JWT_SECRET);
            Application.find = () => ({ sort: () => ({ limit: async () => [{ _id: 'a1' }] }) });
            const authList = await fetch(`${base}/api/application`, {
                headers: { 'x-admin-token': adminToken },
            });
            assert.equal(authList.status, 200);
        });

        // Verify atomic quota reservation rejects 2nd application on Free plan (limit 1)
        const applyLayer = applicationRouter.stack.find((l) => l.route?.path === '/' && l.route.methods.post);
        const applyHandler = applyLayer.route.stack[applyLayer.route.stack.length - 1].handle;

        let count = 0;
        const currentMonth = getIstMonthKey();
        Settings.findOne = () => ({ lean: async () => null });
        User.findOne = async () => ({ uid: 'u1', plan: 'Free', lastApplicationMonth: currentMonth, applicationsThisMonth: count });
        User.findOneAndUpdate = async (query) => {
            const lt = query.applicationsThisMonth?.$lt;
            if (lt !== undefined && count >= lt) return null;
            count += 1;
            return { uid: 'u1', applicationsThisMonth: count };
        };
        Application.create = async (doc) => ({ _id: 'app1', ...doc });

        const submitApp = async () => {
            let statusCode = 200;
            let payload = null;
            await applyHandler(
                {
                    user: { uid: 'u1', email: 'u1@example.com' },
                    body: { company: 'Acme', category: 'Eng', coverLetter: 'Hi', Application: 'job1', availability: 'Now' },
                },
                { status(s) { statusCode = s; return this; }, json(p) { payload = p; return this; } }
            );
            return { statusCode, payload };
        };

        const first = await submitApp();
        const second = await submitApp();
        assert.equal(first.statusCode, 201);
        assert.equal(second.statusCode, 403);
        assert.equal(second.payload.error, 'Limit_Exceeded');
    });
});
