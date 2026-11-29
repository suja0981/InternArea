const mongoose = require('mongoose');

const paymentOrderSchema = new mongoose.Schema({
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, unique: true, sparse: true },
    uid: { type: String, required: true, index: true },
    purpose: { type: String, enum: ['plan', 'resume'], required: true },
    plan: { type: String },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['created', 'paid'], default: 'created' },
}, { timestamps: true });

module.exports = mongoose.model('PaymentOrder', paymentOrderSchema);
