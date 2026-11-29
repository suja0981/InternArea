const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    key: { type: String, default: 'global', unique: true },
    brandName: { type: String, default: 'InternArea' },
    supportEmail: { type: String, default: 'support@internarea.com' },
    freeLimit: { type: Number, default: 1, min: 1 },
    bronzeLimit: { type: Number, default: 3, min: 1 },
    silverLimit: { type: Number, default: 5, min: 1 },
    notifyApplications: { type: Boolean, default: true },
    notifyUpgrades: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
