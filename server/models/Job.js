const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    title: String,
    company: String,
    location: String,
    category: String,
    aboutCompany: String,
    aboutJob: String,
    whoCanApply: String,
    perks: Array,
    numberOfOpening: String,
    Experience: String,
    AdditionalInfo: String,
    CTC: String,
    StartDate: String,
    createdAt: {
        type: Date,
        default: Date.now
    },
});

JobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Job', JobSchema);
