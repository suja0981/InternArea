const express = require('express');
const router = express.Router();
const PasswordReset = require('../models/PasswordReset');
const LoginHistory = require('../models/LoginHistory');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { generateOTP, isSameIstDay, verifyUserOtp } = require('../utils/helpers');

// Daily rate-limit check for password reset; actual reset email is sent by Firebase client SDK.
router.post('/forgot-password', async (req, res) => {
    try {
        const raw = req.body.identifier;
        if (!raw || !String(raw).trim()) {
            return res.status(400).json({ error: 'Email or phone number is required.' });
        }

        const identifier = String(raw).trim().toLowerCase();
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
        const isPhone = /^[0-9]{7,15}$/.test(identifier);
        if (!isEmail && !isPhone) {
            return res.status(400).json({ error: 'Please enter a valid email address or phone number.' });
        }

        let resetRecord = await PasswordReset.findOne({ identifier });
        const today = new Date();

        if (resetRecord) {
            if (isSameIstDay(resetRecord.lastResetDate, today)) {
                return res.status(429).json({ error: 'You can use this option only once per day.' });
            }
            resetRecord.lastResetDate = today;
            await resetRecord.save();
        } else {
            await PasswordReset.create({ identifier, lastResetDate: today });
        }

        return res.status(200).json({
            ok: true,
            channel: isEmail ? 'email' : 'phone',
            message: isEmail
                ? 'If an account matches this email, a password reset link will be sent.'
                : 'Phone accounts sign in via Google or verification code; please use your email to reset a password.',
        });
    } catch (error) {
        console.error('Forgot Password Error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Track login attempt for authenticated Firebase user
router.post('/track-login', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const email = req.user.email || req.body.email || '';
        const { browser = 'Other', os = 'Other', deviceType = 'Desktop' } = req.body;
        const ipAddress = req.ip || 'Unknown';

        let status = 'Success';
        let otpRequired = false;

        if (browser === 'Chrome') {
            status = 'Pending OTP';
            otpRequired = true;

            const otp = generateOTP();
            let user = await User.findOne({ uid });
            if (!user) {
                user = new User({ uid, email });
            }
            user.loginOtp = otp;
            user.loginOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
            user.loginOtpAttempts = 0;
            await user.save();

            // Simulated email delivery in development logs only; OTP never returned in HTTP response.
            console.log(`[AUTH] Chrome verification OTP generated for ${email || uid}: ${otp}`);
        }

        const historyRecord = await LoginHistory.create({
            uid,
            email,
            browser,
            os,
            deviceType,
            ipAddress,
            status,
        });

        if (otpRequired) {
            return res.status(202).json({ message: 'OTP Required', recordId: historyRecord._id });
        }

        return res.status(200).json({ message: 'Login tracked successfully' });
    } catch (error) {
        console.error('Track Login Error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Verify Chrome login OTP
router.post('/verify-login-otp', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const { otp, recordId } = req.body;
        const user = await User.findOne({ uid });

        const check = await verifyUserOtp(user, 'login', otp);
        if (!check.ok) {
            return res.status(check.status).json({ error: check.error });
        }

        if (recordId) {
            await LoginHistory.findOneAndUpdate({ _id: recordId, uid }, { status: 'OTP Verified' });
        }

        return res.status(200).json({ message: 'Login Verified' });
    } catch (error) {
        console.error('Verify Login OTP Error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Fetch own login history
router.get('/history/:uid', authMiddleware, async (req, res) => {
    try {
        if (req.user.uid !== req.params.uid) {
            return res.status(403).json({ error: 'Forbidden: You can only view your own login history.' });
        }
        const history = await LoginHistory.find({ uid: req.params.uid }).sort({ createdAt: -1 }).limit(10);
        return res.status(200).json(history);
    } catch (error) {
        console.error('Fetch Login History Error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
