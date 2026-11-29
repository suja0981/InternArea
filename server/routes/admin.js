const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const adminAuth = require('../middleware/adminAuth');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Internship = require('../models/Internship');
const User = require('../models/User');
const Settings = require('../models/Settings');

const adminuser = process.env.ADMIN_USERNAME;
const adminpassword = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error('FATAL: JWT_SECRET environment variable is not set.');
    process.exit(1);
}

router.post('/adminlogin', (req, res) => {
    const { username, password } = req.body;
    if (username === adminuser && password === adminpassword) {
        const token = jwt.sign({ isAdmin: true, username }, JWT_SECRET, { expiresIn: '8h' });
        return res.status(200).json({ message: 'Login successful', token });
    }
    return res.status(401).json({ message: 'Invalid credentials' });
});

router.get('/verify', adminAuth, (req, res) => {
    return res.status(200).json({ valid: true, username: req.admin.username });
});

router.get('/stats', adminAuth, async (req, res) => {
    try {
        const [statusGroups, totalJobs, totalInternships, totalUsers] = await Promise.all([
            Application.aggregate([
                { $group: { _id: { $ifNull: ['$status', 'pending'] }, count: { $sum: 1 } } },
            ]),
            Job.countDocuments(),
            Internship.countDocuments(),
            User.countDocuments(),
        ]);

        let approvedApplications = 0;
        let rejectedApplications = 0;
        let pendingApplications = 0;
        for (const row of statusGroups) {
            if (row._id === 'approved') approvedApplications += row.count;
            else if (row._id === 'rejected') rejectedApplications += row.count;
            else pendingApplications += row.count;
        }

        return res.status(200).json({
            totalUsers,
            totalJobs,
            totalInternships,
            totalApplications: approvedApplications + rejectedApplications + pendingApplications,
            approvedApplications,
            pendingApplications,
            rejectedApplications,
        });
    } catch (error) {
        console.error('Admin Stats Error:', error);
        return res.status(500).json({ error: 'Failed to load admin stats' });
    }
});

router.get('/settings', adminAuth, async (req, res) => {
    try {
        let settings = await Settings.findOne({ key: 'global' }).lean();
        if (!settings) {
            settings = (await Settings.create({ key: 'global' })).toObject();
        }
        return res.status(200).json(settings);
    } catch (error) {
        console.error('Fetch Settings Error:', error);
        return res.status(500).json({ error: 'Failed to load settings' });
    }
});

router.put('/settings', adminAuth, async (req, res) => {
    try {
        const { brandName, supportEmail, freeLimit, bronzeLimit, silverLimit, notifyApplications, notifyUpgrades } = req.body;
        const limits = [Number(freeLimit), Number(bronzeLimit), Number(silverLimit)];
        if (limits.some((n) => !Number.isFinite(n) || n < 1)) {
            return res.status(400).json({ error: 'Plan limits must be at least 1.' });
        }

        const updated = await Settings.findOneAndUpdate(
            { key: 'global' },
            {
                $set: {
                    brandName: String(brandName || 'InternArea').trim(),
                    supportEmail: String(supportEmail || 'support@internarea.com').trim(),
                    freeLimit: Math.floor(Number(freeLimit)),
                    bronzeLimit: Math.floor(Number(bronzeLimit)),
                    silverLimit: Math.floor(Number(silverLimit)),
                    notifyApplications: Boolean(notifyApplications),
                    notifyUpgrades: Boolean(notifyUpgrades),
                },
            },
            { upsert: true, new: true }
        );
        return res.status(200).json(updated);
    } catch (error) {
        console.error('Update Settings Error:', error);
        return res.status(500).json({ error: 'Failed to save settings' });
    }
});

module.exports = router;
