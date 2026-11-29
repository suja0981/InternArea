const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    uid: { type: String, required: true, unique: true },
    displayName: { type: String, default: 'Anonymous User' },
    email: { type: String },
    photoURL: { type: String },
    friends: [{ type: String }],
    postCountToday: { type: Number, default: 0 },
    lastPostDate: { type: Date, default: Date.now },
    plan: { type: String, enum: ['Free', 'Bronze', 'Silver', 'Gold'], default: 'Free' },
    applicationsThisMonth: { type: Number, default: 0 },
    planStartDate: { type: Date, default: Date.now },
    lastApplicationDate: { type: Date },
    lastApplicationMonth: { type: String },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    loginOtp: { type: String },
    loginOtpExpiry: { type: Date },
    loginOtpAttempts: { type: Number, default: 0 },
    resumeOtp: { type: String },
    resumeOtpExpiry: { type: Date },
    resumeOtpAttempts: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
