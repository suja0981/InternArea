const { admin, isInitialized } = require('../firebaseAdmin');

const authMiddleware = async (req, res, next) => {
    if (!isInitialized) {
        return res.status(503).json({ error: 'Authentication service unavailable.' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided.' });
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
        return res.status(401).json({ error: 'Unauthorized: Empty token.' });
    }

    try {
        req.user = await admin.auth().verifyIdToken(idToken);
        next();
    } catch (error) {
        console.error('Token verification failed:', error.message);
        return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }
};

module.exports = authMiddleware;
