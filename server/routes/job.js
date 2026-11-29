const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const adminAuth = require('../middleware/adminAuth');

router.post('/', adminAuth, async (req, res) => {
    try {
        const jobdata = new Job({
            title: req.body.title,
            company: req.body.company,
            location: req.body.location,
            Experience: req.body.Experience,
            category: req.body.category,
            aboutCompany: req.body.aboutCompany,
            aboutJob: req.body.aboutJob,
            whoCanApply: req.body.whoCanApply,
            perks: req.body.perks,
            numberOfOpening: req.body.numberOfOpening,
            AdditionalInfo: req.body.AdditionalInfo,
            CTC: req.body.CTC,
            StartDate: req.body.StartDate,
        });
        const data = await jobdata.save();
        return res.status(201).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/', async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
        const data = await Job.find().sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await Job.findById(req.params.id);
        if (!data) {
            return res.status(404).json({ message: 'Job not found' });
        }
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
