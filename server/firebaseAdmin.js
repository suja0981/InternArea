const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

let isInitialized = false;

try {
    const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
    let serviceAccount = null;

    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } else if (fs.existsSync(serviceAccountPath)) {
        serviceAccount = require(serviceAccountPath);
    }

    if (serviceAccount) {
        if (!admin.apps.length) {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
        }
        isInitialized = true;
        console.log('Firebase Admin Initialized Successfully.');
    } else {
        console.warn('[WARNING] Firebase Admin SDK is NOT initialized (missing serviceAccountKey.json / FIREBASE_SERVICE_ACCOUNT).');
    }
} catch (error) {
    console.error('Firebase Admin Initialization Error:', error);
}

module.exports = { admin, isInitialized };
