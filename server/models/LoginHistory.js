const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema({
    uid: { type: String, required: true },
    email: { type: String, default: '' },
    browser: { type: String, required: true },
    os: { type: String, required: true },
    deviceType: { type: String, required: true },
    ipAddress: { type: String, default: 'Unknown' },
    status: { type: String, required: true },
}, { timestamps: true });

loginHistorySchema.index({ uid: 1, createdAt: -1 });

module.exports = mongoose.model('LoginHistory', loginHistorySchema);
