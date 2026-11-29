const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const User = require('../models/User');
const PaymentOrder = require('../models/PaymentOrder');
const authMiddleware = require('../middleware/authMiddleware');
const { verifyRazorpayHmac } = require('../utils/helpers');

const planPrices = { Bronze: 100, Silver: 300, Gold: 1000 };
const planRank = { Free: 0, Bronze: 1, Silver: 2, Gold: 3 };

function getRazorpayClient() {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_SECRET;
    if (!key_id || !key_secret) return null;
    return new Razorpay({ key_id, key_secret });
}

// 1. Create Order
router.post('/create-order', authMiddleware, async (req, res) => {
    try {
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(503).json({ error: 'Payment gateway is not configured.' });
        }

        const uid = req.user.uid;
        const { plan } = req.body;
        if (!plan || !planPrices[plan]) {
            return res.status(400).json({ error: 'Invalid plan selected. Choose Bronze, Silver, or Gold.' });
        }

        const user = await User.findOne({ uid });
        if (!user) return res.status(404).json({ error: 'User not found. Please sync your account.' });

        if (planRank[plan] <= planRank[user.plan]) {
            return res.status(400).json({
                error: `You are already on the ${user.plan} plan. You can only upgrade to a higher plan.`
            });
        }

        const amountPaise = planPrices[plan] * 100;
        const order = await razorpay.orders.create({
            amount: amountPaise,
            currency: 'INR',
            receipt: `rcpt_${uid.slice(0, 8)}_${Date.now()}`,
            notes: { uid, plan, purpose: 'plan' },
        });

        await PaymentOrder.create({
            orderId: order.id,
            uid,
            purpose: 'plan',
            plan,
            amount: amountPaise,
            status: 'created',
        });

        return res.status(200).json({ order, plan, uid });
    } catch (error) {
        console.error('Order Creation Error:', error);
        return res.status(500).json({ error: 'Failed to create payment order. Please try again.' });
    }
});

// 2. Verify Payment & Upgrade Plan
router.post('/verify', authMiddleware, async (req, res) => {
    try {
        const secret = process.env.RAZORPAY_SECRET;
        if (!secret) {
            return res.status(503).json({ error: 'Payment gateway is not configured.' });
        }

        const uid = req.user.uid;
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ error: 'Missing required payment fields.' });
        }

        if (!verifyRazorpayHmac(razorpay_order_id, razorpay_payment_id, razorpay_signature, secret)) {
            return res.status(400).json({ error: 'Payment signature verification failed.' });
        }

        // Bind upgrade strictly to the server-recorded order (prevents plan tampering and replay).
        const orderDoc = await PaymentOrder.findOneAndUpdate(
            { orderId: razorpay_order_id, uid, purpose: 'plan', status: 'created' },
            { $set: { status: 'paid', paymentId: razorpay_payment_id } },
            { new: true }
        );
        if (!orderDoc) {
            return res.status(400).json({ error: 'Order not found or payment already verified.' });
        }

        const purchasedPlan = orderDoc.plan;
        if (!planPrices[purchasedPlan] || orderDoc.amount !== planPrices[purchasedPlan] * 100) {
            return res.status(400).json({ error: 'Invalid order plan or amount.' });
        }

        const user = await User.findOne({ uid });
        if (!user) return res.status(404).json({ error: 'User not found.' });

        if (planRank[purchasedPlan] <= planRank[user.plan]) {
            return res.status(400).json({ error: 'Plan downgrade is not allowed.' });
        }

        user.plan = purchasedPlan;
        user.applicationsThisMonth = 0;
        user.planStartDate = new Date();
        await user.save();

        const invoiceRef = `INV-${Date.now()}`;
        return res.status(200).json({
            message: `Payment verified! Your account has been upgraded to the ${purchasedPlan} Plan.`,
            invoiceRef,
            plan: purchasedPlan,
            transactionId: razorpay_payment_id,
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(409).json({ error: 'This payment has already been processed.' });
        }
        console.error('Verification Error:', error);
        return res.status(500).json({ error: 'Payment verification failed. Contact support with your payment ID.' });
    }
});

module.exports = router;
