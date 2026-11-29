const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const User = require('../models/User');
const Resume = require('../models/Resume');
const PaymentOrder = require('../models/PaymentOrder');
const authMiddleware = require('../middleware/authMiddleware');
const { generateOTP, verifyRazorpayHmac, verifyUserOtp } = require('../utils/helpers');

const RESUME_PRICE_PAISE = 50 * 100;

function getRazorpayClient() {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_SECRET;
    if (!key_id || !key_secret) return null;
    return new Razorpay({ key_id, key_secret });
}

// 1. Send OTP
router.post('/send-otp', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const user = await User.findOne({ uid });
        if (!user) return res.status(404).json({ error: 'User not found' });

        if (user.plan === 'Free') {
            return res.status(403).json({ error: 'Resume Builder is only available for Premium plans (Bronze, Silver, Gold).' });
        }

        const otp = generateOTP();
        user.resumeOtp = otp;
        user.resumeOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
        user.resumeOtpAttempts = 0;
        await user.save();

        console.log(`[RESUME] Verification OTP generated for ${user.email || uid}: ${otp}`);
        return res.status(200).json({ message: 'OTP sent successfully to your registered email.' });
    } catch (error) {
        console.error('Send OTP Error:', error);
        return res.status(500).json({ error: 'Failed to send OTP' });
    }
});

// 2. Verify OTP & Create Order
router.post('/verify-and-order', authMiddleware, async (req, res) => {
    try {
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(503).json({ error: 'Payment gateway is not configured.' });
        }

        const uid = req.user.uid;
        const { otp } = req.body;
        const user = await User.findOne({ uid });

        if (!user || user.plan === 'Free') {
            return res.status(403).json({ error: 'Resume Builder requires a Bronze, Silver, or Gold plan.' });
        }

        const check = await verifyUserOtp(user, 'resume', otp);
        if (!check.ok) {
            return res.status(check.status).json({ error: check.error });
        }

        const order = await razorpay.orders.create({
            amount: RESUME_PRICE_PAISE,
            currency: 'INR',
            receipt: `resume_${uid.slice(0, 8)}_${Date.now()}`,
            notes: { uid, purpose: 'resume' },
        });

        await PaymentOrder.create({
            orderId: order.id,
            uid,
            purpose: 'resume',
            amount: RESUME_PRICE_PAISE,
            status: 'created',
        });

        return res.status(200).json({ message: 'OTP verified', order });
    } catch (error) {
        console.error('Verify OTP Error:', error);
        return res.status(500).json({ error: 'Failed to verify OTP' });
    }
});

// 3. Verify Payment & Save Resume
router.post('/verify-payment', authMiddleware, async (req, res) => {
    try {
        const secret = process.env.RAZORPAY_SECRET;
        if (!secret) {
            return res.status(503).json({ error: 'Payment gateway is not configured.' });
        }

        const uid = req.user.uid;
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, resumeData } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ error: 'Missing required payment fields.' });
        }

        if (!verifyRazorpayHmac(razorpay_order_id, razorpay_payment_id, razorpay_signature, secret)) {
            return res.status(400).json({ error: 'Payment signature verification failed.' });
        }

        if (!resumeData || !resumeData.fullName || !resumeData.email || !resumeData.phone) {
            return res.status(400).json({ error: 'Missing required resume fields.' });
        }

        const orderDoc = await PaymentOrder.findOneAndUpdate(
            { orderId: razorpay_order_id, uid, purpose: 'resume', status: 'created' },
            { $set: { status: 'paid', paymentId: razorpay_payment_id } },
            { new: true }
        );
        if (!orderDoc || orderDoc.amount !== RESUME_PRICE_PAISE) {
            return res.status(400).json({ error: 'Order not found or payment already verified.' });
        }

        const user = await User.findOne({ uid });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const savedResume = await Resume.findOneAndUpdate(
            { uid },
            {
                uid,
                fullName: resumeData.fullName,
                email: resumeData.email,
                phone: resumeData.phone,
                qualifications: resumeData.qualifications,
                experience: resumeData.experience,
                personalInfo: resumeData.personalInfo,
                photoUrl: resumeData.photoUrl || '',
            },
            { upsert: true, new: true, runValidators: true }
        );

        user.resumeId = savedResume._id;
        await user.save();

        return res.status(200).json({ message: 'Resume created successfully!', resume: savedResume });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(409).json({ error: 'This payment has already been processed.' });
        }
        console.error('Payment Verification Error:', error);
        return res.status(500).json({ error: 'Failed to create resume after payment' });
    }
});

// 4. Fetch User Resume (owner only)
router.get('/:uid', authMiddleware, async (req, res) => {
    try {
        if (req.user.uid !== req.params.uid) {
            return res.status(403).json({ error: 'Forbidden: You can only view your own resume.' });
        }
        const resume = await Resume.findOne({ uid: req.params.uid });
        if (!resume) return res.status(404).json({ error: 'Resume not found' });
        return res.status(200).json(resume);
    } catch (error) {
        console.error('Fetch Resume Error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
