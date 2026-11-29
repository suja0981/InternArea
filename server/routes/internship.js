const express = require('express');
const router = express.Router();
const Internship = require('../models/Internship');
const adminAuth = require('../middleware/adminAuth');

router.post('/', adminAuth, async (req, res) => {
    try {
        const Internshipdata = new Internship({
            title: req.body.title,
            company: req.body.company,
            location: req.body.location,
            category: req.body.category,
            aboutCompany: req.body.aboutCompany,
            aboutInternship: req.body.aboutInternship,
            whoCanApply: req.body.whoCanApply,
            perks: req.body.perks,
            numberOfOpening: req.body.numberOfOpening,
            stipend: req.body.stipend,
            startDate: req.body.startDate,
            additionalInfo: req.body.additionalInfo,
        });
        const data = await Internshipdata.save();
        return res.status(201).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/', async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
        const data = await Internship.find().sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await Internship.findById(req.params.id);
        if (!data) {
            return res.status(404).json({ message: 'Internship not found' });
        }
        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
