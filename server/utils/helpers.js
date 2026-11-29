const crypto = require('crypto');

const MAX_OTP_ATTEMPTS = 5;

const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

const formatIstParts = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date(date));
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return map;
};

const getIstMonthKey = (date = new Date()) => {
    const { year, month } = formatIstParts(date);
    return `${year}-${month}`;
};

const isSameIstDay = (d1, d2) => {
    const a = formatIstParts(d1);
    const b = formatIstParts(d2);
    return a.year === b.year && a.month === b.month && a.day === b.day;
};

const verifyRazorpayHmac = (orderId, paymentId, signature, secret) => {
    if (!orderId || !paymentId || !signature || !secret) return false;
    const expected = crypto
        .createHmac('sha256', secret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(String(signature), 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// Shared OTP check for Chrome login (`login`) and Resume (`resume`) flows.
const verifyUserOtp = async (user, prefix, submittedOtp) => {
    const otpField = `${prefix}Otp`;
    const expiryField = `${prefix}OtpExpiry`;
    const attemptsField = `${prefix}OtpAttempts`;

    if (!user || !user[otpField]) {
        return { ok: false, status: 400, error: 'Invalid OTP or expired session.' };
    }

    if (!user[expiryField] || new Date() > user[expiryField]) {
        user[otpField] = undefined;
        user[expiryField] = undefined;
        user[attemptsField] = 0;
        await user.save();
        return { ok: false, status: 400, error: 'OTP has expired. Please request a new one.' };
    }

    if (user[otpField] !== String(submittedOtp || '').trim()) {
        const nextAttempts = (user[attemptsField] || 0) + 1;
        if (nextAttempts >= MAX_OTP_ATTEMPTS) {
            user[otpField] = undefined;
            user[expiryField] = undefined;
            user[attemptsField] = 0;
            await user.save();
            return { ok: false, status: 429, error: 'Too many invalid attempts. Please request a new OTP.' };
        }
        user[attemptsField] = nextAttempts;
        await user.save();
        return { ok: false, status: 400, error: 'Invalid OTP.' };
    }

    user[otpField] = undefined;
    user[expiryField] = undefined;
    user[attemptsField] = 0;
    await user.save();
    return { ok: true };
};

module.exports = {
    generateOTP,
    getIstMonthKey,
    isSameIstDay,
    verifyRazorpayHmac,
    verifyUserOtp,
};
