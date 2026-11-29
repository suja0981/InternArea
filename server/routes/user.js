const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const adminAuth = require('../middleware/adminAuth');

const SAFE_USER_SELECT = '-loginOtp -loginOtpExpiry -loginOtpAttempts -resumeOtp -resumeOtpExpiry -resumeOtpAttempts';

function sanitizeUser(userDoc) {
    if (!userDoc) return null;
    const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
    delete obj.loginOtp;
    delete obj.loginOtpExpiry;
    delete obj.loginOtpAttempts;
    delete obj.resumeOtp;
    delete obj.resumeOtpExpiry;
    delete obj.resumeOtpAttempts;
    return obj;
}

// Sync user on login
router.post('/sync', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const { displayName, email, photoURL } = req.body;
        if (!uid) return res.status(400).json({ error: 'UID is required' });

        let user = await User.findOne({ uid });
        if (!user) {
            user = new User({ uid, displayName, email: req.user.email || email, photoURL });
            await user.save();
        } else {
            const nextDisplay = displayName || user.displayName;
            const nextPhoto = photoURL || user.photoURL;
            if (nextDisplay !== user.displayName || nextPhoto !== user.photoURL) {
                user.displayName = nextDisplay;
                user.photoURL = nextPhoto;
                await user.save();
            }
        }

        // Only pending Chrome login OTP blocks session sync; Resume OTP never signs the user out.
        if (user.loginOtp && (!user.loginOtpExpiry || new Date() < user.loginOtpExpiry)) {
            return res.status(403).json({ error: 'Security Verification Required: Pending Chrome OTP.' });
        }

        return res.status(200).json(sanitizeUser(user));
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Add a connection
router.post('/add-friend', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const friendUid = String(req.body.friendUid || '').trim();
        if (!uid || !friendUid) return res.status(400).json({ error: 'UIDs are required' });
        if (uid === friendUid) return res.status(400).json({ error: 'Cannot friend yourself' });

        const user = await User.findOneAndUpdate(
            { uid },
            { $addToSet: { friends: friendUid } },
            { new: true }
        ).select(SAFE_USER_SELECT);

        if (!user) return res.status(404).json({ error: 'User not found' });

        return res.status(200).json({ message: 'Connection added.', user });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Get own user profile (never expose OTP fields)
router.get('/:uid', authMiddleware, async (req, res) => {
    try {
        if (req.user.uid !== req.params.uid) {
            return res.status(403).json({ error: 'Forbidden: You can only view your own profile.' });
        }
        const user = await User.findOne({ uid: req.params.uid }).select(SAFE_USER_SELECT);
        if (!user) return res.status(404).json({ error: 'User not found' });
        return res.status(200).json(user);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Get users list (Admin only, bounded)
router.get('/', adminAuth, async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 500);
        const users = await User.find().select(SAFE_USER_SELECT).sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(users);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
