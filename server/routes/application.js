const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Application = require('../models/Application');
const User = require('../models/User');
const Settings = require('../models/Settings');
const adminAuth = require('../middleware/adminAuth');
const authMiddleware = require('../middleware/authMiddleware');
const { getIstMonthKey } = require('../utils/helpers');

const DEFAULT_LIMITS = { Free: 1, Bronze: 3, Silver: 5, Gold: Infinity };

async function getPlanLimits() {
    const settings = await Settings.findOne({ key: 'global' }).lean();
    if (!settings) return DEFAULT_LIMITS;
    return {
        Free: settings.freeLimit || 1,
        Bronze: settings.bronzeLimit || 3,
        Silver: settings.silverLimit || 5,
        Gold: Infinity,
    };
}

router.post('/', authMiddleware, async (req, res) => {
    const uid = req.user.uid;
    let reserved = false;

    try {
        if (!req.body.Application || !req.body.coverLetter) {
            return res.status(400).json({
                error: 'Missing Required Fields: Cover letter and Resume (Application) are mandatory.',
            });
        }

        const [userDoc, planLimits] = await Promise.all([User.findOne({ uid }), getPlanLimits()]);
        if (!userDoc) {
            return res.status(404).json({ message: 'User profile not found. Please sync your account.' });
        }

        const userLimit = planLimits[userDoc.plan] || 1;
        const today = new Date();
        const currentMonth = getIstMonthKey(today);
        const docMonth = userDoc.lastApplicationMonth || (userDoc.lastApplicationDate ? getIstMonthKey(userDoc.lastApplicationDate) : null);

        // Atomically roll over the monthly counter once per IST month.
        if (docMonth !== currentMonth) {
            await User.updateOne(
                { uid, lastApplicationMonth: userDoc.lastApplicationMonth ?? null },
                { $set: { applicationsThisMonth: 0, lastApplicationMonth: currentMonth } }
            );
        }

        const limitFilter = userLimit === Infinity ? {} : { applicationsThisMonth: { $lt: userLimit } };
        const updatedUser = await User.findOneAndUpdate(
            { uid, ...limitFilter },
            { $inc: { applicationsThisMonth: 1 }, $set: { lastApplicationDate: today, lastApplicationMonth: currentMonth } },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(403).json({
                error: 'Limit_Exceeded',
                message: `You have reached your ${userDoc.plan} plan limit of ${userLimit} applications this month. Please upgrade your plan.`,
            });
        }
        reserved = true;

        const safeUser = {
            ...(typeof req.body.user === 'object' && req.body.user ? req.body.user : {}),
            uid,
            name: req.body.user?.name || userDoc.displayName,
            email: req.body.user?.email || req.user.email || userDoc.email,
        };

        const data = await Application.create({
            company: req.body.company,
            category: req.body.category,
            coverLetter: req.body.coverLetter,
            availability: req.body.availability,
            user: safeUser,
            Application: req.body.Application,
        });

        return res.status(201).json(data);
    } catch (error) {
        if (reserved) {
            await User.updateOne({ uid, applicationsThisMonth: { $gt: 0 } }, { $inc: { applicationsThisMonth: -1 } }).catch(() => {});
        }
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

// Candidate's own applications
router.get('/mine', authMiddleware, async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
        const data = await Application.find({ 'user.uid': req.user.uid }).sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

// Admin-only full list (bounded)
router.get('/', adminAuth, async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 500);
        const data = await Application.find().sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

// Single application: valid admin OR owning candidate
router.get('/:id', async (req, res, next) => {
    const adminToken = req.headers['x-admin-token'];
    if (adminToken) {
        try {
            const decoded = jwt.verify(adminToken, process.env.JWT_SECRET);
            if (decoded.isAdmin) {
                req.isAdminViewer = true;
                return next();
            }
        } catch {
            return res.status(401).json({ error: 'Unauthorized: Invalid admin token.' });
        }
    }
    return authMiddleware(req, res, next);
}, async (req, res) => {
    try {
        const data = await Application.findById(req.params.id);
        if (!data) {
            return res.status(404).json({ message: 'Application not found' });
        }
        if (!req.isAdminViewer && data.user?.uid !== req.user?.uid) {
            return res.status(403).json({ error: 'Forbidden: You can only view your own applications.' });
        }
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

router.put('/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    const { action } = req.body;
    if (action !== 'approved' && action !== 'rejected') {
        return res.status(400).json({ message: 'Invalid action' });
    }
    try {
        const updatedApplication = await Application.findByIdAndUpdate(
            id,
            { $set: { status: action } },
            { new: true }
        );
        if (!updatedApplication) {
            return res.status(404).json({ message: 'Application not found' });
        }
        return res.status(200).json({
            success: true,
            message: `application ${action} successfully`,
            data: updatedApplication,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
